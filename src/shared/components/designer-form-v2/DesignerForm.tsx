import React, { useState, useEffect, useCallback } from "react";
import "../AddAndEditFieldsForm/DynamicForm.css";
import "./DesignerForm.css";
import ReactDOM from "react-dom";
import {
  FormField,
  FormSection,
  FormSchema,
  Step,
  LayoutOption
} from "../../utilities/model/form.model";
import { FormProvider, useForm } from "../../../store/FormContext";
import { DynamicField } from "../Fields/DynamicField/DynamicField";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import Stepper from "../Stepper/Stepper";
import Input from "../Inputs/Input/Input";
import TextAreaArea from "../Inputs/TextArea/TextArea";
import Tooltip from "../Tooltip/Tooltip.tsx";
import {
  AddSquare,
  Delete,
  InfoCircle,
  Pencil,
} from "../../utilities/assets/shared.assets.ts";
import Button from "../Buttons/Button.tsx";
import AddDynamicField from "../AddAndEditFieldsForm/AddDynamicField.tsx";
import EditFormEdit from "../AddAndEditFieldsForm/EditFormField.tsx";
import { useFormAccess } from "../../../store/FormAccessContext.tsx";
import { OTPProvider } from "../../../store/OTPVerificationContext.tsx";
import Overlay from "../Overlay/Overlay.tsx";
import { SaveDynamicFormSuccessPopup, ViewSelectionPopup } from "../Popups/Popups.ts";
import SelectInput from "../Inputs/SelectInput/SelectInput.tsx";
import { STRINGS } from "../../../core/utilities/constants/strings.tsx";
import { FieldTypes, LayoutType } from "../../../core/utilities/enums/core.enum.ts";

// Define types for our schema and form data
interface FormSchema {
  formTitle: string;
  formDescription?: string;
  submitButtonText?: string;
  layout: {
    layoutOptions?: Array<{
      type: string;
      steps?: Array<{
        id: string;
        title: string;
        description?: string;
        order: string | number;
        sectionId?: string[];
      }>;
    }>;
  };
  sections: Array<{
    id: string;
    title: string;
    description?: string;
    order: string | number;
    layout?: {
      columnCount?: string | number;
      cssClass?: string;
      collapsible?: string;
      defaultCollapsed?: string;
    };
    fields: FormField[];
  }>;
}

// Define a type for repeatable sections
interface RepeatableSection {
  id: string;
  type?: string;
  description?: string;
  removeButtonText?: string;
  minItems?: number;
  maxItems?: number;
  defaultItems?: number;
  itemLabelTemplate?: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  containerStyles?: Record<string, string>;
  fields: FormField[];
  parentSectionId: string;
}

interface DesignerFormProps {
  schema: FormSchema;
  onUpdateSchema: (schema: FormSchema) => void;
  screenName: string
}

const FIELD_TYPE = "field";

export const DesignerForm: React.FC<DesignerFormProps> = ({
                                                            schema,
                                                            onUpdateSchema,
                                                            screenName,
                                                          }) => {
  const [mutableSchema, setMutableSchema] = useState<FormSchema>(schema);

  const handleUpdateSchema = (newSchema: FormSchema) => {
    setMutableSchema(newSchema);
    onUpdateSchema(newSchema);
  };

  useEffect(() => {
    if (schema) {
      setMutableSchema(schema);
    }
  }, [schema]);

  return (
      <DndProvider backend={HTML5Backend}>
        <OTPProvider>
          <FormProvider schema={mutableSchema} onSubmit={() => { }}>
            <DesignerFormContent onUpdateSchema={handleUpdateSchema} screenName={screenName} />
          </FormProvider>
        </OTPProvider>
      </DndProvider>
  );
};

interface DraggableFieldProps {
  schemaFields: FormSection;
  field: FormField;
  sectionId: string;
  index: number;
  moveField: (sectionId: string, dragIndex: number, hoverIndex: number) => void;
  onEditField: (field: FormField) => void;
  onDeleteField: (fieldId: string, sectionId: string) => void;
}

interface FormSection {
  id: string;
  title: string;
  icon: string;
  description?: string;
  order: string | number;
  layout?: {
    columnCount?: string | number;
    cssClass?: string;
    collapsible?: string;
    defaultCollapsed?: string;
  };
  fields: FormField[];
}

const DraggableField: React.FC<DraggableFieldProps> = ({
                                                         field,
                                                         sectionId,
                                                         index,
                                                         moveField,
                                                         onEditField,
                                                         onDeleteField,
                                                       }) => {
  const ref = React.useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag] = useDrag({
    type: FIELD_TYPE,
    item: { sectionId, index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: FIELD_TYPE,
    hover: (item: { sectionId: string; index: number }, monitor) => {
      if (!ref.current) {
        return;
      }

      if (item.sectionId !== sectionId) {
        return;
      }

      const dragIndex = item.index;
      const hoverIndex = index;

      if (dragIndex === hoverIndex) {
        return;
      }

      const hoverBoundingRect = ref.current.getBoundingClientRect();
      const hoverMiddleY =
          (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
      const clientOffset = monitor.getClientOffset();
      const hoverClientY = clientOffset!.y - hoverBoundingRect.top;

      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
        return;
      }

      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
        return;
      }

      moveField(sectionId, dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
  });

  drag(drop(ref));
  return (
      <div
          ref={ref}
          className={`draggable-field ${isDragging ? "dragging" : ""}`}
          style={{
            opacity: isDragging ? 0.5 : 1,
            height: "100%",
            cursor: "move",
            marginBottom: "8px",
            padding: "8px",
            borderRadius: "4px",
            border: "1px solid #ccc",
            borderStyle: "dashed",
            boxShadow: isDragging ? "0 5px 15px rgba(0,0,0,0.2)" : "none",
            transition: "all 0.25s ease",
            position: "relative",
          }}
      >
        <label htmlFor={field.id} className="field-label edit-label">
          {(<span className="settings-icon" onClick={() => onEditField(field)}>
          ⚙️
        </span>)}
          {(<img
              src={Delete}
              alt="delete"
              className="delete-icon"
              style={{
                cursor: "pointer",
                width: "18px",
                height: "18px",
                marginLeft: "8px",
                marginBottom: "3px",
              }}
              onClick={() => onDeleteField(field.id, sectionId)}
          />)}
        </label>

        <DynamicField field={field} />
      </div>
  );
};

interface StepDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAddStep: (stepData: { title: string; description?: string; icon?: string }) => void;
}

const StepDialog: React.FC<StepDialogProps> = ({
                                                 isOpen,
                                                 onClose,
                                                 onAddStep,
                                               }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddStep({
      title,
      description: description || undefined,
      icon: icon || undefined,
    });
    setTitle("");
    setDescription("");
    setIcon("");
    onClose();
  };

  if (!isOpen) return null;

  return (
      <div className="step-dialog-overlay">
        <div className="step-dialog">
          <h3>Add New Step</h3>
          <form onSubmit={handleSubmit}>
            <label htmlFor="step-title">Step Title</label>
            <Input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus={true}
            />
            <div className="form-group">
              <label htmlFor="step-description">
                Step Description (Optional)
              </label>
              <TextAreaArea
                  onChange={(e) => setDescription(e.target.value)}
                  className={`textarea-field ${""}`}
                  value={description || ""}
              />
            </div>
            <div className="form-group">
              <SelectInput
                  label="Select Icon (Optional)"
                  value={icon}
                  onChange={(e) => setIcon(e)}
                  options={[
                    { value: STRINGS.COMPANY, label: STRINGS.COMPANY },
                    { value: STRINGS.CONTACT, label: STRINGS.CONTACT },
                    { value: STRINGS.ADDRESS, label: STRINGS.ADDRESS },
                    { value: STRINGS.BANK, label: STRINGS.BANK },
                    { value: STRINGS.STATUTORY, label: STRINGS.STATUTORY },
                    { value: STRINGS.CREDIT_COMMISSION_AND_PRICE, label: STRINGS.CREDIT_COMMISSION_AND_PRICE },
                  ]}
                  placeholder="Select an icon"
              />
            </div>
            <div className="dialog-buttons">
              <button type="button" onClick={onClose}>
                Cancel
              </button>
              <button type="submit">Add Step</button>
            </div>
          </form>
        </div>
      </div>
  );
};

interface SectionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAddSection: (data: { title: string; stepId: string; stepIcon: string }) => void;
  editingSection?: FormSection | null;
  steps: Array<{
    id: string;
    title: string;
    description?: string;
    order: string | number;
    sectionId?: string[];
  }>;
}

const SectionDialog: React.FC<SectionDialogProps> = ({
                                                       isOpen,
                                                       onClose,
                                                       onAddSection,
                                                       editingSection,
                                                       steps,
                                                     }) => {
  const [title, setTitle] = useState("");
  const [stepId, setStepId] = useState("");
  const [stepIcon, setStepIcon] = useState("");

  useEffect(() => {
    if (editingSection) {
      setTitle(editingSection.title);
      setStepIcon(editingSection.icon || "");
      // Try to find which step this section belongs to
      const parentStep = steps.find(s => s.sectionId?.includes(editingSection.id));
      setStepId(parentStep?.id || "");
    } else {
      setTitle("");
      setStepId("");
      setStepIcon("");
    }
  }, [editingSection, steps]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddSection({ title, stepId, stepIcon });
    setTitle("");
    onClose();
  };

  return ReactDOM.createPortal(
      <Overlay isActive={isOpen} dismissible={onClose}>
        <div className="section-dialog-container" onClick={(e) => e.stopPropagation()}>
          <h2 className="section-dialog-title">{STRINGS.ADD_NEW_SECTION}</h2>
          <form onSubmit={handleSubmit}>
            <div className="section-dialog-form-group">
              <Input
                  label="Section Title"
                  required={true}
                  type="text"
                  value={title}
                  placeholder="Enter section title"
                  onChange={(e) => setTitle(e.target.value)}
                  autoFocus={true}
              />
            </div>
            <div className="section-dialog-form-group">
              <SelectInput
                  label="Select Icon"
                  value={stepIcon}
                  onChange={(e) => {
                    console.log(e);
                    setStepIcon(e);
                  }}
                  options={[
                    { value: STRINGS.COMPANY, label: STRINGS.COMPANY },
                    { value: STRINGS.CONTACT, label: STRINGS.CONTACT },
                    { value: STRINGS.ADDRESS, label: STRINGS.ADDRESS },
                    { value: STRINGS.BANK, label: STRINGS.BANK },
                    { value: STRINGS.STATUTORY, label: STRINGS.STATUTORY },
                    { value: STRINGS.CREDIT_COMMISSION_AND_PRICE, label: STRINGS.CREDIT_COMMISSION_AND_PRICE },
                  ]}
                  placeholder="Select a icon"
              />
            </div>
            <div className="section-dialog-form-group">
              <SelectInput
                  label="Select Step"
                  value={stepId}
                  onChange={(e) => setStepId(e)}
                  options={steps.map((step) => ({
                    label: step.title,
                    value: step.id,
                  }))}
                  placeholder="Select a step"
              />
            </div>
            <div className="section-dialog-actions">
              <Button
                  variant="secondary"
                  type="button"
                  onClick={onClose}
              >
                Cancel
              </Button>
              <Button type="submit">
                {editingSection ? 'Update Section' : 'Add Section'}
              </Button>
            </div>
          </form>
        </div>
      </Overlay>,
      document.body
  );
};

interface DesignerFormContentProps {
  onUpdateSchema: (schema: FormSchema) => void;
  screenName: string
}

interface LayoutOption {
  type: string;
  steps?: Step[];
}

interface Step {
  id: string;
  title: string;
  description?: string;
  order: string | number;
  sectionId?: string[];
  icon?: string;
}

// Utility functions for field and section operations
const createFieldUtils = (
    schema: FormSchema,
    repeatableSections: Record<string, RepeatableSection[]>,
    setRepeatableSections: React.Dispatch<React.SetStateAction<Record<string, RepeatableSection[]>>>
) => {
  const findField = (fieldId: string): { field: FormField | null; sectionId: string | null; isRepeatable: boolean } => {
    for (const section of schema.sections) {
      const field = section.fields.find(f => f.id === fieldId);
      if (field) {
        return { field, sectionId: section.id, isRepeatable: false };
      }

      for (const f of section.fields) {
        if (f.type === FieldTypes.REPEATING_SECTION && Array.isArray(f.fields)) {
          const nestedField = f.fields.find(nf => nf.id === fieldId);
          if (nestedField) {
            return { field: nestedField, sectionId: section.id, isRepeatable: true };
          }
        }
      }
    }

    for (const [parentSectionId, sections] of Object.entries(repeatableSections)) {
      for (const section of sections) {
        const field = section.fields.find(f => f.id === fieldId);
        if (field) {
          return { field, sectionId: section.id, isRepeatable: true };
        }
      }
    }

    return { field: null, sectionId: null, isRepeatable: false };
  };

  const findSection = (sectionId: string): {
    section: FormSection | RepeatableSection | null;
    parentSectionId: string | null;
    isRepeatable: boolean;
  } => {
    const mainSection = schema.sections.find(s => s.id === sectionId);
    if (mainSection) {
      return { section: mainSection, parentSectionId: null, isRepeatable: false };
    }

    for (const [parentId, sections] of Object.entries(repeatableSections)) {
      const section = sections.find(s => s.id === sectionId);
      if (section) {
        return { section, parentSectionId: parentId, isRepeatable: true };
      }
    }

    // Check if sectionId is actually a repeatable section field ID
    for (const section of schema.sections) {
      const repeatableField = section.fields.find(f => f.id === sectionId && f.type === "REPEATING_SECTION");
      if (repeatableField) {
        // Treat the repeatable field as a section
        return {
          section: {
            id: repeatableField.id,
            title: repeatableField.label,
            fields: repeatableField.fields || [],
            order: 0
          } as FormSection,
          parentSectionId: section.id,
          isRepeatable: true
        };
      }
    }

    console.warn(`Section with ID ${sectionId} not found in schema or repeatable sections`);
    return { section: null, parentSectionId: null, isRepeatable: false };
  };

  const updateField = (field: FormField): boolean => {
    let fieldUpdated = false;
    const updatedRepeatableSections = { ...repeatableSections };
    let repeatableUpdated = false;

    // Note: We don't actually update the schema here because that's handled in handleSaveField
    // We just check if the field exists in schema.sections to return true/false

    // Check in regular sections
    for (const section of schema.sections) {
      // Check direct fields in the section
      if (section.fields.some(f => f.id === field.id)) {
        fieldUpdated = true;
        break;
      }

      // Check fields in repeatable sections within this section
      for (const f of section.fields) {
        if (f.type === FieldTypes.REPEATING_SECTION && Array.isArray(f.fields)) {
          if (f.fields.some(nf => nf.id === field.id)) {
            fieldUpdated = true;
            break;
          }
        }
      }

      if (fieldUpdated) break;
    }

    // Check in repeatable sections
    Object.keys(repeatableSections).forEach(sectionKey => {
      updatedRepeatableSections[sectionKey] = repeatableSections[sectionKey].map(section => {
        if (section.fields.some(f => f.id === field.id)) {
          fieldUpdated = true;
          repeatableUpdated = true;
          return {
            ...section,
            fields: section.fields.map(f => f.id === field.id ? field : f)
          };
        }
        return section;
      });
    });

    if (repeatableUpdated) {
      setRepeatableSections(updatedRepeatableSections);
    }

    return fieldUpdated;
  };

  const createField = (field: Partial<FormField>, sectionId: string, isRepeatable: boolean = false, index: number = 0): FormField => {
    if (!field.id) {
      field.id = `field_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    }

    if (!field.type) {
      throw new Error("Field type is required");
    }

    if (!field.label) {
      field.label = `New ${field.type} Field`;
    }

    const newField: FormField = {
      id: field.id!,
      name: field.name || field.label || '',
      type: field.type!,
      label: field.label!,
      placeholder: field.placeholder || "",
      required: field.required || false,
      disabled: field.disabled || false,
      hidden: typeof field.hidden === 'boolean' ? field.hidden : false,
      value: field.value || "",
      options: field.options || [],
      validation: field.validation || null,
      dependsOn: field.dependsOn || [],
      layout: field.layout || { columnCount: 1, labelPosition: "top" },
      description: field.description || "",
      formula: field.formula || '',
      ...field
    };

    if (isRepeatable && index > 0) {
      newField.id = `${newField.id}_additional_${index}`;
      if (newField.formula) {
        console.log("Formula needs to be updated for repeatable field");
      }
      if (newField.dependsOn && newField.dependsOn.length > 0) {
        newField.dependsOn = newField.dependsOn.map(
            dep => `${dep}_additional_${index}`
        );
      }
    }

    return newField;
  };

  const addFieldToSection = (field: FormField, sectionId: string): boolean => {
    try {
      const { section, parentSectionId, isRepeatable } = findSection(sectionId);

      if (!section) {
        throw new Error(`Section with ID ${sectionId} not found`);
      }

      if (isRepeatable && parentSectionId) {
        setRepeatableSections(prev => {
          const updated = { ...prev };
          if (updated[parentSectionId]) {
            updated[parentSectionId] = updated[parentSectionId].map(s => {
              if (s.id === sectionId) {
                return {
                  ...s,
                  fields: [...s.fields, field]
                };
              }
              return s;
            });
          }
          return updated;
        });
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error("Error adding field to section:", error);
      return false;
    }
  };

  return {
    findField,
    findSection,
    updateField,
    createField,
    addFieldToSection
  };
};

interface RenderVerticalFormProps {
  viewType: LayoutType.HORIZONTAL | LayoutType.VERTICAL | null;
  schema: FormSchema | any;
  getSteps: (viewType: string) => Step[];
  currentStep: Step | undefined;
  submitForm: () => void;
  handleOpenAddFieldDialog: (sectionId: string) => void;
  handleAddRepeatableSection: (sectionId: string) => void;
  handleOpenAddFieldToRepeatableSection: (repeatableSectionId: string, sectionId: string) => void;
  handleDeleteRepeatableSection: (repeatableSectionId: string, sectionId: string) => void;
  handleDeleteField: (fieldId: string, sectionId: string) => void;
  moveField: (sectionId: string, dragIndex: number, hoverIndex: number) => void;
  handleOpenFieldDialog: (field?: FormField) => void;
}

const RenderVerticalForm: React.FC<RenderVerticalFormProps> = ({
                                                                 viewType,
                                                                 schema,
                                                                 getSteps,
                                                                 currentStep,
                                                                 submitForm,
                                                                 handleOpenAddFieldDialog,
                                                                 handleAddRepeatableSection,
                                                                 handleOpenAddFieldToRepeatableSection,
                                                                 handleDeleteRepeatableSection,
                                                                 handleDeleteField,
                                                                 moveField,
                                                                 handleOpenFieldDialog,
                                                               }) => {
  const { goToStep } = useForm();

  const useSidebarState = (steps: { id: string }[]) => {
    const scrollToSection = (stepId: string) => {
      goToStep(stepId);
      const element = document.getElementById(`step-${stepId}`);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    return {
      currentStep,
      scrollToSection,
    };
  };

  const { scrollToSection, currentStep: sidebarCurrentStep } = useSidebarState(getSteps("vertical"));

  if (viewType !== "vertical") return null;

  const allSteps = getSteps("vertical");

  return (
      <div className="vertical-form-container">
        <div className="vertical-sidebar">
          {allSteps.map((step) => (
              <React.Fragment key={step.id}>
                <div
                    className={`vertical-sidebar-item ${step.id === sidebarCurrentStep?.id ? "active" : ""
                    }`}
                    onClick={() => scrollToSection(step.id)}
                >
                  {step.title}
                </div>
                <span className="vertical-form-divider"></span>
              </React.Fragment>
          ))}
        </div>

        <div className="vertical-form-content">
          <form
              onSubmit={(e) => {
                e.preventDefault();
                submitForm();
              }}
          >
            {allSteps.map((step) => {
              const stepSections = schema.sections
                  .filter(
                      (section) =>
                          step.sectionId && step.sectionId.includes(section.id)
                  )
                  .sort((a, b) => Number(a.order) - Number(b.order));

              return (
                  <div
                      key={step.id}
                      id={`step-${step.id}`}
                      className="vertical-section-anchor"
                  >
                    {stepSections.map((section) => {
                      const totalColumns = section.layout?.columnCount || 1;

                      const buildRows = (
                          fields: FormField[],
                          isRepeatingSection = false
                      ) => {
                        const rows: FormField[][] = [];
                        let currentRow: FormField[] = [];
                        let currentSpan = 0;

                        fields.forEach((field) => {
                          if (
                              field.type === FieldTypes.REPEATING_SECTION &&
                              !isRepeatingSection
                          ) {
                            if (field.fields) {
                              field.fields.forEach((innerField) => {
                                const span = Number(
                                    innerField.layout?.columnCount || 1
                                );
                                if (currentSpan + span > totalColumns) {
                                  rows.push(currentRow);
                                  currentRow = [innerField];
                                  currentSpan = span;
                                } else {
                                  currentRow.push(innerField);
                                  currentSpan += span;
                                }
                              });
                            }
                          } else {
                            const span = Number(field.layout?.columnCount || 1);
                            if (currentSpan + span > totalColumns) {
                              rows.push(currentRow);
                              currentRow = [field];
                              currentSpan = span;
                            } else {
                              currentRow.push(field);
                              currentSpan += span;
                            }
                          }
                        });

                        if (currentRow.length > 0) {
                          rows.push(currentRow);
                        }

                        return rows;
                      };

                      const rows = buildRows(section.fields);

                      return (
                          <div key={section.id} className="dynamic-form-section">
                            <div className="section-header">
                              <h3>{section.title}</h3>
                              <div className="section-buttons">
                                <button
                                    className="add-step-button"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      handleOpenAddFieldDialog(section.id);
                                    }}
                                    title="Add New Field"
                                >
                                  <img src={AddSquare} alt="Add" />
                                </button>
                              </div>
                            </div>
                            {section.description && <p>{section.description}</p>}

                            <div
                                className={`fields-container ${section.layout?.cssClass || ""
                                }`}
                                style={{
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: "16px",
                                }}
                            >
                              {rows.map((row, rowIndex) => (
                                  <div
                                      key={rowIndex}
                                      style={{
                                        display: "grid",
                                        gridTemplateColumns: `repeat(${totalColumns}, 1fr)`,
                                        gap: "16px",
                                        alignItems: "stretch",
                                      }}
                                  >
                                    {row.map((field) => {
                                      const span = field.layout?.columnCount || 1;
                                      const actualIndex = section.fields.findIndex(
                                          (f) => f.id === field.id
                                      );

                                      if (field.type === FieldTypes.REPEATING_SECTION) {
                                        return (
                                            <div
                                                key={field.id}
                                                style={{
                                                  gridColumn: `span 4`,
                                                  height: "100%",
                                                  display: "flex",
                                                  flexDirection: "column",
                                                  padding: "12px",
                                                  marginBottom: "16px",
                                                }}
                                            >

                                              {field.fields && field.fields.length > 0 ? (
                                                  <div className="repeating-section-template-fields">
                                                    <div
                                                        style={{
                                                          display: "grid",
                                                          gridTemplateColumns: `repeat(${field.layout?.columnCount || 4}, 1fr)`,
                                                          gap: "16px",
                                                          alignItems: "stretch",
                                                        }}
                                                    >
                                                      {field.fields.map((nestedField, nestedIndex) => {
                                                        const nestedSpan = nestedField.layout?.columnCount || 1;
                                                        return (
                                                            <div
                                                                key={nestedField.id}
                                                                style={{
                                                                  gridColumn: `span ${nestedSpan}`,
                                                                  height: "100%",
                                                                  display: "flex",
                                                                  flexDirection: "column",
                                                                }}
                                                            >
                                                              <DraggableField
                                                                  field={nestedField}
                                                                  sectionId={field.id}
                                                                  index={nestedIndex}
                                                                  moveField={moveField}
                                                                  schemaFields={section}
                                                                  onEditField={handleOpenFieldDialog}
                                                                  onDeleteField={handleDeleteField}
                                                              />
                                                            </div>
                                                        );
                                                      })}
                                                    </div>
                                                  </div>
                                              ) : (
                                                  <div className="empty-repeating-section">
                                                    <p>{STRINGS.NO_FIELDS_ADDED_YET}</p>
                                                  </div>
                                              )}
                                            </div>
                                        );
                                      }

                                      return (
                                          <div
                                              key={field.id}
                                              style={{
                                                gridColumn: `span ${span}`,
                                                height: "100%",
                                                display: "flex",
                                                flexDirection: "column",
                                              }}
                                          >
                                            <DraggableField
                                                field={field}
                                                sectionId={section.id}
                                                index={actualIndex}
                                                moveField={moveField}
                                                schemaFields={section}
                                                onEditField={handleOpenFieldDialog}
                                                onDeleteField={handleDeleteField}
                                            />
                                          </div>
                                      );
                                    })}
                                  </div>
                              ))}
                            </div>
                          </div>
                      );
                    })}
                  </div>
              );
            })}
          </form>
        </div>
      </div>
  );
};

const DesignerFormContent: React.FC<DesignerFormContentProps> = ({ onUpdateSchema, screenName }) => {
  const {
    schema,
    state,
    goToStep,
    submitForm
  } = useForm();

  const [viewType, setViewType] = useState<LayoutType.HORIZONTAL | LayoutType.VERTICAL | null>(null);
  const [isViewSelectionOpen, setIsViewSelectionOpen] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);

  const [openEditDialog, setEditDialog] = useState<boolean>(false);
  const [openAddFieldDialog, setOpenAddFieldDialog] = useState<boolean>(false);
  const [editingField, setEditingField] = useState<FormField | null>(null);
  const [currentSectionId, setCurrentSectionId] = useState<string | null>(null);
  const [currentRepeatableSectionId, setCurrentRepeatableSectionId] = useState<string | null>(null);
  const [isStepDialogOpen, setIsStepDialogOpen] = useState(false);
  const [isSectionDialogOpen, setIsSectionDialogOpen] = useState(false);
  // NEW: For editing sections
  const [editingSection, setEditingSection] = useState<any>(null);
  const [, setLastDropped] = useState<{
    sectionId: string;
    index: number;
  } | null>(null);

  const [repeatableSections, setRepeatableSections] = useState<Record<string, RepeatableSection[]>>({});

  const fieldUtils = createFieldUtils(schema, repeatableSections, setRepeatableSections);

  const getSteps = useCallback(
      (): Step[] => {
        const layoutOptions = schema.layout?.layoutOptions;

        if (!layoutOptions || layoutOptions.length === 0) return [];

        // 1. Get both layout types
        const horizontal = layoutOptions.find(
            (opt: any) => opt.type === LayoutType.DEFAULT_LAYOUT_STEPPER
        );

        const vertical = layoutOptions.find(
            (opt: any) => opt.type === LayoutType.DEFAULT_LAYOUT_LIST
        );

        // 2. Combine both steps
        const combinedSteps = [
          ...(horizontal?.steps ?? []),
          ...(vertical?.steps ?? []),
        ];

        // 3. Deduplicate steps by id
        const uniqueStepsMap = new Map();
        combinedSteps.forEach((step) => {
          uniqueStepsMap.set(step.id, step);
        });

        const uniqueSteps = Array.from(uniqueStepsMap.values());

        // 4. Sort by order
        return uniqueSteps.sort((a, b) => Number(a.order) - Number(b.order));
      },
      [schema.layout.layoutOptions]
  );


  const steps: Step[] = getSteps();

  const currentStep = steps.find((step) => step.id === state.currentStep);
  const currentStepIndex = steps.findIndex(
      (step) => step.id === state.currentStep
  );

  const allSections: FormSection[] = schema.sections.sort((a, b) => Number(a.order) - Number(b.order));

  const currentStepSections: FormSection[] = allSections;

  const handleOpenViewSelection = () => {
    setIsViewSelectionOpen(true);
    setViewType(LayoutType.HORIZONTAL);
  };

  const handleViewSelectionConfirm = useCallback(
      (
          selectedView: LayoutType.HORIZONTAL | LayoutType.VERTICAL,
          selectedSections?: Record<string, string[]>
      ) => {
        setViewType(selectedView);

        setIsViewSelectionOpen(false);
        if (selectedSections) {
          const updatedSchema = JSON.parse(JSON.stringify(schema));
          console.log("updatedSchema",updatedSchema)

          updatedSchema.layout.layoutOptions =
              (updatedSchema.layout.layoutOptions as LayoutOption[])?.map((option) => {
                if (
                    (selectedView === LayoutType.HORIZONTAL && option.type === LayoutType.DEFAULT_LAYOUT_STEPPER) ||
                    (selectedView === LayoutType.VERTICAL && option.type === LayoutType.DEFAULT_LAYOUT_LIST)
                ) {
                  return {
                    ...option,
                    steps: option.steps.map((step) => ({
                      ...step,
                      sectionId: selectedSections[step.id] || [],
                    })),
                  };
                }
                return option;
              }) || [];

          if (selectedView === "horizontal") {
            updatedSchema.sections = schema.sections.map((section) => {
              const stepId =
                  Object.entries(selectedSections).find(([, sectionIds]) =>
                      sectionIds.includes(section.id)
                  )?.[0] || "";
              return { ...section, stepId: stepId };
            });
          }
          console.log("final schema",updatedSchema)
          onUpdateSchema(updatedSchema);

          if (selectedView === LayoutType.HORIZONTAL) {
            const horizontalSteps = getSteps(LayoutType.HORIZONTAL);
            if (horizontalSteps.length > 0) {
              requestAnimationFrame(() => {
                goToStep(horizontalSteps[0].id);
              });
            }
          }
        }
      },
      [schema, onUpdateSchema, getSteps, goToStep]
  );

  const handleUpdateSteps = useCallback(
      (updatedSteps: Step[]) => {
        const updatedSchema = {
          ...schema,
          layout: {
            ...schema.layout,
            layoutOptions:
                (schema.layout.layoutOptions as LayoutOption[])?.map((option: LayoutOption) => {
                  if (
                      (viewType === LayoutType.HORIZONTAL && option.type === LayoutType.DEFAULT_LAYOUT_STEPPER) ||
                      (viewType === LayoutType.VERTICAL && option.type === LayoutType.DEFAULT_LAYOUT_LIST)
                  ) {
                    return {
                      ...option,
                      steps: updatedSteps,
                    };
                  }
                  return option;
                }) || [],
          },
        };

        onUpdateSchema(updatedSchema);
      },
      [schema, onUpdateSchema, viewType]
  );

  const handleAddStep = (stepData: { title: string; description?: string; icon?: string }) => {
    const newStepId = `step_${Date.now()}`;
    const layoutType = viewType === LayoutType.HORIZONTAL ? LayoutType.DEFAULT_LAYOUT_STEPPER : LayoutType.DEFAULT_LAYOUT_LIST;
    const currentSteps =
        (schema.layout.layoutOptions as LayoutOption[])?.find((option) => option.type === layoutType)
            ?.steps || [];
    const nextOrder =
        currentSteps.length > 0
            ? Math.max(...currentSteps.map((step) => step.order)) + 1
            : 0;

    const newStep = {
      id: newStepId,
      title: stepData.title,
      description: stepData.description,
      order: nextOrder,
      icon: stepData.icon,
    };

    const updatedLayoutOptions =
        (schema.layout.layoutOptions as LayoutOption[])?.map((option) => {
          if (option.type === layoutType) {
            return {
              ...option,
              steps: [...(option.steps || []), newStep],
            };
          }
          return option;
        }) || [];

    const updatedSchema = {
      ...schema,
      layout: {
        ...schema.layout,
        layoutOptions: updatedLayoutOptions,
      },
    };

    const newSection = {
      id: `section_${Date.now()}`,
      title: "Default Section",
      stepId: newStepId,
      order: 0,
      fields: [],
    };

    updatedSchema.sections = [...updatedSchema.sections, newSection];
    onUpdateSchema(updatedSchema);
  };
  // NEW: Track only user-created section IDs during this session

  const handleAddSection = ({
                              title,
                              stepId,
                              stepIcon,
                            }: {
    title: string;
    stepId: string;
    stepIcon: string;
  }) => {
    // Normalize selected stepId
    const selectedStepId = String(stepId).trim();

    // Generate or reuse section ID
    const sectionId = editingSection
        ? editingSection.id
        : `section_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Deep clone schema
    const updatedSchema: FormSchema = JSON.parse(JSON.stringify(schema));

    // ---------------------------------------------------
    // 1) UPDATE OR CREATE SECTION
    // ---------------------------------------------------
    if (editingSection) {
      updatedSchema.sections = updatedSchema.sections.map(s =>
          s.id === editingSection.id
              ? {
                ...s,
                title,
                icon: stepIcon || undefined,
                layout: {
                  ...(s.layout || {}),
                  cssClass: s.layout?.cssClass || "dynamic-form-section",
                },
              }
              : s
      );
    } else {
      const newSection: FormSection = {
        id: sectionId,
        title,
        order: String(updatedSchema.sections.length + 1),
        icon: stepIcon || undefined,
        layout: {
          columnCount: "4",
          cssClass: "",
          collapsible: "true",
          defaultCollapsed: "false",
        },
        fields: [],
        description: "",
      };
      updatedSchema.sections.push(newSection);
    }

    // ---------------------------------------------------
    // 2) DETERMINE WHICH STEPS SHOULD GET THIS SECTION
    // ---------------------------------------------------
    const targetStepIds = new Set<string>();

    if (editingSection) {
      // editing: find steps already containing this section
      updatedSchema.layout.layoutOptions?.forEach(option => {
        option.steps?.forEach((step: any) => {
          const ids = Array.isArray(step.sectionId)
              ? step.sectionId
              : step.sectionId
                  ? [step.sectionId]
                  : [];

          if (ids.includes(sectionId)) {
            targetStepIds.add(String(step.id).trim());
          }
        });
      });
    } else {
      // new: only add to the selected step
      if (selectedStepId) {
        targetStepIds.add(selectedStepId);
      }
    }

    // ---------------------------------------------------
    // 3) UPDATE LAYOUT OPTIONS (STEPPER + LIST)
    // ---------------------------------------------------
    updatedSchema.layout.layoutOptions =
        updatedSchema.layout.layoutOptions?.map(option => {
          if (
              option.type === LayoutType.DEFAULT_LAYOUT_STEPPER ||
              option.type === LayoutType.DEFAULT_LAYOUT_LIST
          ) {
            return {
              ...option,

              steps: option.steps?.map((step: any) => {
                const currentStepId = String(step.id).trim();

                if (targetStepIds.has(currentStepId)) {
                  const existingIds = Array.isArray(step.sectionId)
                      ? step.sectionId
                      : step.sectionId ? [step.sectionId] : [];

                  return {
                    ...step,
                    icon: !editingSection
                        ? stepIcon || step.icon
                        : stepIcon?.trim() ? stepIcon.trim() : stepIcon,
                    sectionId: !editingSection
                        ? [...existingIds, sectionId]
                        : existingIds,
                  };
                }
                return step;
              }) ?? [],
            };
          }
          return option;
        }) || [];

    // ---------------------------------------------------
    // DEBUG LOGS
    // ---------------------------------------------------
    console.log("SECTIONS AFTER UPDATE:", updatedSchema.sections);
    console.log("LAYOUT OPTIONS AFTER UPDATE:", updatedSchema.layout.layoutOptions);

    // ---------------------------------------------------
    // FINALIZE
    // ---------------------------------------------------
    onUpdateSchema(updatedSchema);
    setEditingSection(null);
    setIsSectionDialogOpen(false);
  };



  // Helper
  const isUserCreatedSection = (id: string) => id.startsWith("section_");

  const handleOpenFieldDialog = (field?: FormField) => {
    if (field) {
      setEditingField(field);
    } else {
      setEditingField(null);
    }
    setEditDialog(true);
  };

  const handleOpenAddFieldDialog = (sectionId: string) => {
    setCurrentSectionId(sectionId);
    setCurrentRepeatableSectionId(null);
    setOpenAddFieldDialog(true);
  };

  const handleOpenAddFieldToRepeatableSection = (repeatableSectionId: string, sectionId: string) => {
    setCurrentSectionId(sectionId);
    setCurrentRepeatableSectionId(repeatableSectionId);
    setOpenAddFieldDialog(true);
  };

  const handleCloseFieldDialog = () => {
    setEditDialog(false);
    setEditingField(null);
  };

  const handleCloseAddFieldDialog = () => {
    setOpenAddFieldDialog(false);
  };

  const handleAddRepeatableSection = (sectionId: string) => {
    const sectionIndex = schema.sections.findIndex(
        (section) => section.id === sectionId
    );

    if (sectionIndex === -1) {
      console.error(`Section ${sectionId} not found in schema`);
      return;
    }

    const section = schema.sections[sectionIndex];
    const existingRepeatableField = section.fields.find(
        (field) => field.type === FieldTypes.REPEATING_SECTION
    );

    if (existingRepeatableField) {
      console.warn(`Section ${sectionId} already has a repeating section`);
      return;
    }

    const newRepeatableField: FormField = {
      id: `repeatable${section.title.replace(/\s+/g, '')}Section`,
      type: FieldTypes.REPEATING_SECTION,
      label: `${section.title} Information`,
      description: `Repeatable ${section.title.toLowerCase()} information`,
      required: false,
      disabled: false,
      hidden: false,
      value: "",
      minItems: 1,
      maxItems: 10,
      defaultItems: 1,
      itemLabelTemplate: `${section.title} #{index}`,
      fields: [],
      layout: { columnCount: 4 }
    };

    const updatedSchema = {
      ...schema,
      sections: schema.sections.map((s) => {
        if (s.id === sectionId) {
          return {
            ...s,
            fields: [...s.fields, newRepeatableField]
          };
        }
        return s;
      })
    };

    onUpdateSchema(updatedSchema);
  };

  const handleSaveField = (field: FormField, targetSectionId?: string) => {
    try {
      if (editingField) {
        // Update existing field using the utility function
        const fieldUpdated = fieldUtils.updateField(field);

        if (fieldUpdated) {
          onUpdateSchema({
            ...schema,
            sections: schema.sections.map(section => {
              if (section.fields.some(f => f.id === field.id)) {
                return {
                  ...section,
                  fields: section.fields.map(f => f.id === field.id ? field : f)
                };
              }

              const hasRepeatableWithField = section.fields.some(f =>
                  f.type === FieldTypes.REPEATING_SECTION &&
                  Array.isArray(f.fields) &&
                  f.fields.some(rf => rf.id === field.id)
              );

              if (hasRepeatableWithField) {
                return {
                  ...section,
                  fields: section.fields.map(f => {
                    if (f.type === FieldTypes.REPEATING_SECTION && Array.isArray(f.fields)) {
                      return {
                        ...f,
                        fields: f.fields.map(rf => rf.id === field.id ? field : rf)
                      };
                    }
                    return f;
                  })
                };
              }

              return section;
            })
          });
        } else {
          console.error("Field not found in schema.sections or repeatableSections.");
        }
      } else {
        const sectionId = targetSectionId || currentSectionId;

        if (!sectionId) {
          throw new Error("No valid section found to add the field to");
        }

        if (currentRepeatableSectionId) {
          const section = schema.sections.find(s => s.id === sectionId);
          if (!section) {
            throw new Error(`Section with ID ${sectionId} not found`);
          }

          const repeatableField = section.fields.find(f => f.id === currentRepeatableSectionId);
          if (!repeatableField || repeatableField.type !== FieldTypes.REPEATING_SECTION) {
            throw new Error(`Repeatable section with ID ${currentRepeatableSectionId} not found`);
          }

          const newField = fieldUtils.createField(field, sectionId, false);

          const updatedSchema = {
            ...schema,
            sections: schema.sections.map(s => {
              if (s.id === sectionId) {
                return {
                  ...s,
                  fields: s.fields.map(f => {
                    if (f.id === currentRepeatableSectionId) {
                      return {
                        ...f,
                        fields: [...(f.fields || []), newField]
                      };
                    }
                    return f;
                  })
                };
              }
              return s;
            })
          };

          onUpdateSchema(updatedSchema);
        } else {
          const { section, parentSectionId, isRepeatable } = fieldUtils.findSection(sectionId);

          if (!section) {
            throw new Error(`Section with ID ${sectionId} not found`);
          }

          const newField = fieldUtils.createField(field, sectionId, isRepeatable);

          if (isRepeatable && parentSectionId) {
            const added = fieldUtils.addFieldToSection(newField, sectionId);

            if (!added) {
              throw new Error(`Failed to add field to repeatable section ${sectionId}`);
            }
          } else {
            const updatedSections = schema.sections.map(section => {
              if (section.id === sectionId) {
                return {
                  ...section,
                  fields: [...section.fields, newField]
                };
              }
              return section;
            });

            onUpdateSchema({
              ...schema,
              sections: updatedSections
            });
          }
        }
      }
    } catch (error) {
      console.error("Error saving field:", error);
    } finally {
      handleCloseFieldDialog();
      handleCloseAddFieldDialog();
    }
  };

  const moveField = (
      sectionId: string,
      dragIndex: number,
      hoverIndex: number
  ) => {
    try {
      let isRepeatableSectionField = false;
      let parentSection = null;
      let repeatableSectionField = null;

      for (const section of schema.sections) {
        const foundField = section.fields.find(f => f.id === sectionId && f.type === FieldTypes.REPEATING_SECTION);
        if (foundField) {
          isRepeatableSectionField = true;
          parentSection = section;
          repeatableSectionField = foundField;
          break;
        }
      }

      if (isRepeatableSectionField && parentSection && repeatableSectionField) {
        const updatedSections = [...schema.sections];
        const sectionIndex = updatedSections.findIndex(s => s.id === parentSection.id);

        if (sectionIndex === -1) {
          throw new Error(`Parent section with ID ${parentSection.id} not found in schema sections`);
        }

        const fieldIndex = updatedSections[sectionIndex].fields.findIndex(f => f.id === sectionId);

        if (fieldIndex === -1) {
          throw new Error(`Repeatable section field with ID ${sectionId} not found in parent section ${parentSection.id}`);
        }

        const updatedFields = [...updatedSections[sectionIndex].fields[fieldIndex].fields];

        if (dragIndex < 0 || dragIndex >= updatedFields.length ||
            hoverIndex < 0 || hoverIndex >= updatedFields.length) {
          throw new Error(`Invalid drag or hover index: drag=${dragIndex}, hover=${hoverIndex}, fields length=${updatedFields.length}`);
        }

        const draggedField = updatedFields[dragIndex];
        const hoverField = updatedFields[hoverIndex];

        updatedFields[dragIndex] = hoverField;
        updatedFields[hoverIndex] = draggedField;

        updatedSections[sectionIndex].fields[fieldIndex].fields = updatedFields;

        onUpdateSchema({
          ...schema,
          sections: updatedSections
        });
      } else {
        const { section, parentSectionId, isRepeatable } = fieldUtils.findSection(sectionId);

        if (!section) {
          throw new Error(`Section with ID ${sectionId} not found`);
        }

        if (isRepeatable && parentSectionId) {
          setRepeatableSections(prev => {
            const updated = { ...prev };
            if (!updated[parentSectionId]) {
              throw new Error(`Parent section with ID ${parentSectionId} not found in repeatable sections`);
            }

            const sectionIndex = updated[parentSectionId].findIndex(s => s.id === sectionId);
            if (sectionIndex === -1) {
              throw new Error(`Section with ID ${sectionId} not found in parent section ${parentSectionId}`);
            }

            const updatedFields = [...updated[parentSectionId][sectionIndex].fields];

            if (dragIndex < 0 || dragIndex >= updatedFields.length ||
                hoverIndex < 0 || hoverIndex >= updatedFields.length) {
              throw new Error(`Invalid drag or hover index: drag=${dragIndex}, hover=${hoverIndex}, fields length=${updatedFields.length}`);
            }

            const draggedField = updatedFields[dragIndex];
            const hoverField = updatedFields[hoverIndex];

            updatedFields[dragIndex] = hoverField;
            updatedFields[hoverIndex] = draggedField;

            updated[parentSectionId][sectionIndex] = {
              ...updated[parentSectionId][sectionIndex],
              fields: updatedFields
            };

            return updated;
          });
        } else {
          const updatedSections = [...schema.sections];
          const sectionIndex = updatedSections.findIndex(s => s.id === sectionId);

          if (sectionIndex === -1) {
            throw new Error(`Section with ID ${sectionId} not found in schema sections`);
          }

          const updatedFields = [...updatedSections[sectionIndex].fields];

          if (dragIndex < 0 || dragIndex >= updatedFields.length ||
              hoverIndex < 0 || hoverIndex >= updatedFields.length) {
            throw new Error(`Invalid drag or hover index: drag=${dragIndex}, hover=${hoverIndex}, fields length=${updatedFields.length}`);
          }

          const draggedField = updatedFields[dragIndex];
          const hoverField = updatedFields[hoverIndex];

          updatedFields[dragIndex] = hoverField;
          updatedFields[hoverIndex] = draggedField;

          updatedSections[sectionIndex] = {
            ...updatedSections[sectionIndex],
            fields: updatedFields
          };

          onUpdateSchema({
            ...schema,
            sections: updatedSections
          });
        }
      }

      setLastDropped({ sectionId, index: hoverIndex });
    } catch (error) {
      console.error("Error moving field:", error);
    }
  };

  const handleDeleteRepeatableSection = (repeatableSectionId: string, sectionId: string) => {
    try {
      const sectionIndex = schema.sections.findIndex(
          (section) => section.id === sectionId
      );

      if (sectionIndex === -1) {
        throw new Error(`Section ${sectionId} not found in schema`);
        return;
      }

      const updatedSchema = {
        ...schema,
        sections: schema.sections.map((section) => {
          if (section.id === sectionId) {
            return {
              ...section,
              fields: section.fields.filter(
                  (field) => field.id !== repeatableSectionId
              ),
            };
          }
          return section;
        }),
      };

      onUpdateSchema(updatedSchema);
    } catch (error) {
      console.error("Error deleting repeatable section:", error);
    }
  };

  const handleDeleteField = (fieldId: string, sectionId: string) => {
    try {
      const { section, parentSectionId, isRepeatable } = fieldUtils.findSection(sectionId);
      const { field } = fieldUtils.findField(fieldId);

      if (!section) {
        throw new Error(`Section with ID ${sectionId} not found`);
      }

      if (!field) {
        throw new Error(`Field with ID ${fieldId} not found`);
      }

      if (isRepeatable && parentSectionId) {
        setRepeatableSections(prev => {
          const updated = { ...prev };
          if (updated[parentSectionId]) {
            updated[parentSectionId] = updated[parentSectionId].map(section => {
              if (section.id === sectionId) {
                return {
                  ...section,
                  fields: section.fields.filter(f => f.id !== fieldId)
                };
              }
              return section;
            });
          }
          return updated;
        });

        const updatedSchema = {
          ...schema,
          sections: schema.sections.map(section => {
            if (section.id === parentSectionId) {
              return {
                ...section,
                fields: section.fields.map(field => {
                  if (field.type === FieldTypes.REPEATING_SECTION) {
                    return {
                      ...field,
                      fields: field.fields.filter(f => f.id !== fieldId)
                    };
                  }
                  return field;
                })
              };
            }
            return section;
          })
        };

        onUpdateSchema(updatedSchema);
      } else {
        const sectionInSchema = schema.sections.find(s => s.id === sectionId);

        if (!sectionInSchema) {
          throw new Error(`Section with ID ${sectionId} not found in schema`);
        }

        const hasRepeatableFields = sectionInSchema.fields.some(
            f => f.type === FieldTypes.REPEATING_SECTION
        );

        const updatedSchema = {
          ...schema,
          sections: schema.sections.map(section => {
            if (section.id === sectionId) {
              if (hasRepeatableFields) {
                return {
                  ...section,
                  fields: section.fields.map(field => {
                    if (field.type === FieldTypes.REPEATING_SECTION) {
                      const fieldInRepeatable = field.fields.some(f => f.id === fieldId);
                      if (fieldInRepeatable) {
                        return {
                          ...field,
                          fields: field.fields.filter(f => f.id !== fieldId)
                        };
                      }
                    }
                    return field;
                  }).filter(f => f.id !== fieldId)
                };
              } else {
                return {
                  ...section,
                  fields: section.fields.filter(f => f.id !== fieldId)
                };
              }
            }
            return section;
          })
        };

        onUpdateSchema(updatedSchema);

        if (repeatableSections[sectionId]) {
          setRepeatableSections(prev => {
            const updated = { ...prev };
            if (updated[sectionId]) {
              updated[sectionId] = updated[sectionId].map(section => ({
                ...section,
                fields: section.fields.filter(f => f.id !== fieldId)
              }));
            }
            return updated;
          });
        }
      }
    } catch (error) {
      console.error("Error deleting field:", error);
    }
  };

  const handleUpdateSections = (updatedSections: FormSection[]) => {
    onUpdateSchema({
      ...schema,
      sections: updatedSections,
    });
  };

  // NEW: Handle Edit Section
  const handleEditSection = (section: FormSection) => {
    setEditingSection(section);
    setIsSectionDialogOpen(true);
  };


  // NEW: Handle Delete Section
  const handleDeleteSection = (sectionId: string) => {
    // if (!window.confirm(`Are you sure you want to delete the section "${schema.sections.find(s => s.id === sectionId)?.title}"?`)) {
    //   return;
    // }

    const updatedSchema = {
      ...schema,
      sections: schema.sections.filter(s => s.id !== sectionId),
      layout: {
        ...schema.layout,
        layoutOptions: (schema.layout.layoutOptions || []).map(option => ({
          ...option,
          steps: option.steps?.map((step: any) => ({
            ...step,
            sectionId: step.sectionId?.filter((id: string) => id !== sectionId) || []
          })) || []
        }))
      }
    };

    onUpdateSchema(updatedSchema);
  };

  return (
      <div className="designer-dynamic-form">
        <div
            style={{ display: "flex", justifyContent: "end" }}
        >
          <Button
              type="button"
              onClick={handleOpenViewSelection}
              variant="primary"
          >
            {STRINGS.EDIT_DESIGN}
          </Button>
        </div>
        {viewType === LayoutType.VERTICAL && !isViewSelectionOpen ? (
            <RenderVerticalForm
                viewType={viewType}
                schema={schema}
                getSteps={getSteps}
                currentStep={currentStep}
                submitForm={submitForm}
                handleOpenAddFieldDialog={handleOpenAddFieldDialog}
                handleAddRepeatableSection={handleAddRepeatableSection}
                handleOpenAddFieldToRepeatableSection={handleOpenAddFieldToRepeatableSection}
                handleDeleteRepeatableSection={handleDeleteRepeatableSection}
                handleDeleteField={handleDeleteField}
                moveField={moveField}
                handleOpenFieldDialog={handleOpenFieldDialog}
            />
        ) : (
            <>
              <StepDialog
                  isOpen={isStepDialogOpen}
                  onClose={() => setIsStepDialogOpen(false)}
                  onAddStep={handleAddStep}
              />

              <AddDynamicField
                  open={openAddFieldDialog}
                  onClose={handleCloseAddFieldDialog}
                  field={null}
                  onSave={handleSaveField}
                  sectionId={currentSectionId || ""}
                  schema={schema}
              />

              <EditFormEdit
                  open={openEditDialog}
                  onClose={handleCloseFieldDialog}
                  field={editingField as FormField | null}
                  onSave={handleSaveField}
              />

              <div className="step-content">
                <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "normal",
                    }}
                >
                  <div>
                    <div className="add-section-header">
                      <h2>{STRINGS.CREATE_SECTION}</h2>
                      <button
                          className="add-step-button"
                          onClick={() => setIsSectionDialogOpen(true)}
                          title={STRINGS.ADD_NEW_SECTION}
                      >
                        <img src={AddSquare} alt="Add" />
                      </button>
                    </div>
                    <SectionDialog
                        isOpen={isSectionDialogOpen}
                        onClose={() => {
                          setEditingSection(null);
                          setIsSectionDialogOpen(false);
                        }}
                        onAddSection={handleAddSection}
                        editingSection={editingSection}
                        steps={steps}
                    />
                    {currentStep?.description && <p>{currentStep.description}</p>}
                  </div>
                </div>

                <div className="form-content">
                  {currentStepSections.map((section) => {
                    const totalColumns = section.layout?.columnCount || 1;
                    const buildRows = (fields: FormField[]) => {
                      const rows: FormField[][] = [];
                      let currentRow: FormField[] = [];
                      let currentSpan = 0;

                      fields.forEach((field) => {
                        const span = Number(field.layout?.columnCount || 1);
                        if (currentSpan + span > totalColumns) {
                          rows.push(currentRow);
                          currentRow = [field];
                          currentSpan = span;
                        } else {
                          currentRow.push(field);
                          currentSpan += span;
                        }
                      });

                      if (currentRow.length > 0) {
                        rows.push(currentRow);
                      }

                      return rows;
                    };

                    const rows = buildRows(section.fields);

                    return (
                        <div key={section.id} className="dynamic-form-section">
                          <div className="section-header">
                            <div className="section-buttons">
                              <h3>{section.title}</h3>


                              <button
                                  className="add-step-button"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleOpenAddFieldDialog(section.id);
                                  }}
                                  title={STRINGS.ADD_NEW_FIELD}
                              >
                                <img src={AddSquare} alt="Add" />
                              </button>
                            </div>
                            {isUserCreatedSection(section.id) && <div className="section-action-wrapper">
                              {/* Edit Section */}
                              <button
                                  className="icon-btn"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleEditSection(section);
                                  }}
                                  title="Edit Section"
                              >
                                <img src={Pencil} alt="Delete" style={{ width: 18, height: 18 }} />
                              </button>
                              {/* Delete Section */}
                              <button
                                  className="icon-btn delete"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleDeleteSection(section.id);
                                  }}
                                  title="Delete Section"
                              >
                                <img src={Delete} alt="Delete" style={{ width: 18, height: 18 }} />
                              </button>
                            </div>
                            }
                          </div>
                          {section.description && <p>{section.description}</p>}

                          <div
                              className={`fields-container ${section.layout?.cssClass || ""
                              }`}
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "16px",
                              }}
                          >
                            {rows.map((row, rowIndex) => (
                                <div
                                    key={rowIndex}
                                    style={{
                                      display: "grid",
                                      gridTemplateColumns: `repeat(${totalColumns}, 1fr)`,
                                      gap: "16px",
                                      alignItems: "stretch",
                                    }}
                                >
                                  {row.map((field) => {
                                    const span = field.layout?.columnCount || 1;
                                    const actualIndex = section.fields.findIndex(
                                        (f) => f.id === field.id
                                    );

                                    if (field.type === FieldTypes.REPEATING_SECTION) {

                                      return (
                                          <div
                                              key={field.id}
                                              style={{
                                                gridColumn: `span ${span}`,
                                                height: "100%",
                                                display: "flex",
                                                flexDirection: "column",
                                                border: "1px solid #e0e0e0",
                                                borderRadius: "4px",
                                                padding: "12px",
                                                marginBottom: "16px",
                                              }}
                                          >
                                            <div className="repeating-section-header">
                                              <h4>{field.label || "Repeating Section"}</h4>
                                              <div className="repeating-section-actions">
                                                {/* Button to add fields to the REPEATING_SECTION template */}
                                                <button
                                                    className="add-field-button"
                                                    onClick={(e) => {
                                                      e.preventDefault();
                                                      handleOpenAddFieldToRepeatableSection(field.id, section.id);
                                                    }}
                                                    title="Add Field to Repeating Section"
                                                >
                                                  <img src={AddSquare} alt="Add" /> Add Field
                                                </button>
                                                {/* Button to edit the repeating section */}
                                                <button
                                                    className="edit-section-button"
                                                    onClick={(e) => {
                                                      e.preventDefault();
                                                      handleOpenFieldDialog(field);
                                                    }}
                                                    title="Edit Repeating Section"
                                                >
                                                  <span className="settings-icon">⚙️</span> Edit Section
                                                </button>
                                                {/* Button to delete the entire repeating section */}
                                                <button
                                                    className="delete-section-button"
                                                    onClick={(e) => {
                                                      e.preventDefault();
                                                      handleDeleteRepeatableSection(field.id, section.id);
                                                    }}
                                                    title="Delete Repeating Section"
                                                >
                                                  <img src={Delete} alt="Delete" /> Delete Section
                                                </button>
                                              </div>
                                            </div>
                                            {/* Show the template fields with proper layout */}
                                            {field.fields && field.fields.length > 0 ? (
                                                <div className="repeating-section-template-fields">
                                                  <div
                                                      style={{
                                                        display: "grid",
                                                        gridTemplateColumns: `repeat(${field.layout?.columnCount || 1}, 1fr)`,
                                                        gap: "16px",
                                                        alignItems: "stretch",
                                                      }}
                                                  >
                                                    {field.fields.map((nestedField, nestedIndex) => {
                                                      const nestedSpan = nestedField.layout?.columnCount || 1;

                                                      return (
                                                          <div
                                                              key={nestedField.id}
                                                              style={{
                                                                gridColumn: `span ${nestedSpan}`,
                                                                height: "100%",
                                                                display: "flex",
                                                                flexDirection: "column",
                                                              }}
                                                          >
                                                            <DraggableField
                                                                field={nestedField}
                                                                sectionId={field.id}
                                                                index={nestedIndex}
                                                                moveField={moveField}
                                                                schemaFields={section}
                                                                onEditField={handleOpenFieldDialog}
                                                                onDeleteField={handleDeleteField}
                                                            />
                                                          </div>
                                                      );
                                                    })}
                                                  </div>
                                                </div>
                                            ) : (
                                                <div className="empty-repeating-section">
                                                  <p>{STRINGS.NO_FIELDS_ADDED_YET}</p>
                                                </div>
                                            )}
                                          </div>
                                      );
                                    }

                                    return (
                                        <div
                                            key={field.id}
                                            style={{
                                              gridColumn: `span ${span}`,
                                              height: "100%",
                                              display: "flex",
                                              flexDirection: "column",
                                            }}
                                        >
                                          <DraggableField
                                              field={field}
                                              sectionId={section.id}
                                              index={actualIndex}
                                              moveField={moveField}
                                              schemaFields={section}
                                              onEditField={handleOpenFieldDialog}
                                              onDeleteField={handleDeleteField}
                                          />
                                        </div>
                                    );
                                  })}
                                </div>
                            ))}
                          </div>
                        </div>
                    );
                  })}
                </div>

                <ViewSelectionPopup
                    isOpen={isViewSelectionOpen}
                    onClose={() => {
                      setIsViewSelectionOpen(false);
                      setViewType(null);
                    }}
                    stepperSteps={getSteps(LayoutType.HORIZONTAL)}
                    listSteps={getSteps(LayoutType.VERTICAL)}
                    sections={schema.sections}
                    onConfirm={handleViewSelectionConfirm}
                    onUpdateSteps={handleUpdateSteps}
                    setViewType={setViewType}
                    onUpdateSections={handleUpdateSections}
                    schema={schema}
                    screenName={screenName}
                    setIsViewSelectionOpen={setIsViewSelectionOpen}
                    setShowSuccessPopup={setShowSuccessPopup}
                />
              </div>
              <SaveDynamicFormSuccessPopup
                  isActive={showSuccessPopup}
                  onClose={() => {
                    setShowSuccessPopup(false);
                    window.location.reload();
                  }}
                  title={STRINGS.DYNAMIC_FORM_SAVED}
                  desc='Your Form Structure has been saved successfully'
              />
            </>
        )}
      </div>
  );
};

export default DesignerForm;