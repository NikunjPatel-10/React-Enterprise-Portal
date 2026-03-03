import React, {useState, useEffect, useCallback, useRef, useLayoutEffect} from "react";
import './QuickAddCustomerFormRenderer.css'
import {FormField, FormState} from "../../../utilities/model/form.model";
import {useForm} from "../../../../store/FormContext";
import {DynamicField} from "../../Fields/DynamicField/DynamicField";
import {
    AddCircular,
    BuildingImage,
    CallActiveImg, CardsActiveImg,
    Delete, DocumentActiveImg,
    NotesActiveImg, ReceiptActiveImg,
} from "../../../utilities/assets/shared.assets.ts";
import {EntityType, FieldTypes, LayoutType, ValidationRule} from "../../../../core/utilities/enums/core.enum.ts";
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";
import { useIsTabletView } from "../../../utilities/hooks/useIsTabletView.ts";
import { useShortcutActions } from "../../../utilities/functions/useShortcutAction.ts";
import { useUnsavedChanges } from "../../../utilities/hooks/useUnsavedChanges.tsx";
import { deepEqual } from "../../../utilities/functions/deepEqual.ts";


// Define types for our schema and form data
interface FormSchema {
    formTitle: string;
    formDescription?: string;
    submitButtonText?: string;
    layout: {
        defaultLayout?: string;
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

interface FormRendererProps {
    schema: FormSchema;
    onSubmit: (formData: Record<string, unknown>) => void;
    quickFormFields:any;
    onPrevious: (formData: Record<string, unknown>) => void;
    entityType?: EntityType.EMPLOYEE_ENTITY_TYPE | EntityType.CUSTOMER_ENTITY_TYPE | EntityType.VENDOR_ENTITY_TYPE | EntityType.BRANCH_ENTITY_TYPE;
    handleOpenAddFieldDialog?: (sectionId: string) => void;
    handleAddRepeatableSection?: (sectionId: string) => void;
    handleOpenAddFieldToRepeatableSection?: (repeatableSectionId: string, sectionId: string) => void;
    handleDeleteRepeatableSection?: (repeatableSectionId: string, sectionId: string) => void;
    handleDeleteField?: (fieldId: string, sectionId: string) => void;
    moveField?: (sectionId: string, dragIndex: number, hoverIndex: number) => void;
    handleOpenFieldDialog?: (field?: FormField) => void;
    handleConfirmVertical?: () => void;
    defineViewType?: string;
    formView?: boolean;
    isFromReview?: boolean;
    isFromReviewShowSubmitBtn?: boolean;
    isEditing?: boolean
    showSubmitBUtton?: boolean
    initialData?: any
}

interface Step {
    id: string;
    title: string;
    description?: string;
    order: string | number;
    sectionId?: string[];
    icon?: string;
}

// Wrapper component to handle useForm within FormProvider
const FormRendererWrapper: React.FC<FormRendererProps & {
    viewType: LayoutType.HORIZONTAL | LayoutType.VERTICAL;
    getSteps: (viewType: string) => Step[]
}> = ({
          schema,
          quickFormFields,
          viewType,
          getSteps,                              
      }) => {
    const {state} = useForm();
    const currentStep = getSteps(viewType).find((step) => step.id === state.currentStep);

    return (
      <RenderVerticalForm schema={schema} viewType={viewType} getSteps={getSteps} quickFormFields={quickFormFields}/>
    )
};

export const QuickFormRenderer: React.FC<FormRendererProps> = ({
                                                              schema,
                                                              onSubmit,
                                                              quickFormFields,
                                                              onPrevious,
                                                              entityType,
                                                              handleOpenAddFieldDialog,
                                                              handleAddRepeatableSection,
                                                              handleOpenAddFieldToRepeatableSection,
                                                              handleDeleteRepeatableSection,
                                                              handleDeleteField,
                                                              moveField,
                                                              handleOpenFieldDialog,
                                                              handleConfirmVertical,
                                                              initialData,
                                                              defineViewType,
                                                              formView,
                                                              isFromReview,
                                                              isFromReviewShowSubmitBtn,
                                                              showSubmitBUtton,

                                                          }) => {
    const [mutableSchema, setMutableSchema] = useState<FormSchema>(schema);
    const [viewType, setViewType] = useState<LayoutType.HORIZONTAL | LayoutType.VERTICAL>();

    useEffect(() => {
        if (schema) {
            setMutableSchema(schema);
            if (defineViewType) {
                setViewType(defineViewType === LayoutType.DEFAULT_LAYOUT_LIST ? LayoutType.VERTICAL : LayoutType.HORIZONTAL);
            } else {
                setViewType(schema.layout.defaultLayout === LayoutType.DEFAULT_LAYOUT_LIST ? LayoutType.VERTICAL : LayoutType.HORIZONTAL);
            }
        }
    }, [schema]);

    // Get steps based on view type
    const getSteps = useCallback(
        (viewType: string) => {
            if (
                !schema.layout.layoutOptions ||
                schema.layout.layoutOptions.length === 0
            ) {
                return [];
            }

            const layoutOption = schema.layout.layoutOptions.find(
                (option) =>
                    (viewType === LayoutType.HORIZONTAL && option.type === LayoutType.DEFAULT_LAYOUT_STEPPER) ||
                    (viewType === LayoutType.VERTICAL && option.type === LayoutType.DEFAULT_LAYOUT_LIST)
            );

            return layoutOption?.steps?.sort((a, b) => Number(a.order) - Number(b.order)) || [];
        },
        [schema.layout.layoutOptions]
    );


    return (
        <FormRendererWrapper
            schema={mutableSchema}
            onSubmit={onSubmit}
            quickFormFields={quickFormFields}
            onPrevious={onPrevious}
            entityType={entityType}
            viewType={viewType}
            getSteps={getSteps}
            handleOpenAddFieldDialog={handleOpenAddFieldDialog}
            handleAddRepeatableSection={handleAddRepeatableSection}
            handleOpenAddFieldToRepeatableSection={handleOpenAddFieldToRepeatableSection}
            handleDeleteRepeatableSection={handleDeleteRepeatableSection}
            handleDeleteField={handleDeleteField}
            moveField={moveField}
            handleOpenFieldDialog={handleOpenFieldDialog}
            handleConfirmVertical={handleConfirmVertical}
            formView={formView}
            isFromReview={isFromReview}
            isFromReviewShowSubmitBtn={isFromReviewShowSubmitBtn}
            initialData={initialData}
            showSubmitBUtton={showSubmitBUtton}

        />
    );
};


// RepeatingSection component
interface RepeatingSectionProps {
    field: FormField;
    schema: FormSchema;
    formView?: boolean;
    layout: string;

}

const RepeatingSection: React.FC<RepeatingSectionProps> = ({field, schema, formView, layout}) => {
    const {state, updateField, validateField, evaluateVisibility} = useForm();
    const items = state.formData[field.id] || [];

    const addItem = () => {
        // Create a new object with all nested fields initialized
        const newItem: Record<string, any> = {};
        if (field.fields) {
            field.fields.forEach(nestedField => {
                newItem[nestedField.id] = ''; // initialize with empty string, or use nestedField.defaultValue if available
            });
        }

        const newItems = [...items, newItem];
        updateField(field.id, newItems);

        // Validate all items in the repeating section
        setTimeout(() => {
            const updatedItems = [...newItems];
            updateField(field.id, updatedItems);

            // Validate each field in each item
            updatedItems.forEach((item, index) => {
                if (field.fields) {
                    field.fields.forEach(nestedField => {
                        const fieldId = `${field.id}_${index}_${nestedField.id}`;
                        validateField(fieldId, item[nestedField.id]);
                    });
                }
            });
        }, 0);

        console.log("ABC ADD", state.formData);
        console.log("ABC ADD with id", state.formData[field.id]);
        console.log("ABC ADD with fields", field.fields);
    };

    const removeItem = (index: number) => {

        const newItems = [...items];
        newItems.splice(index, 1);
        updateField(field.id, newItems);

        // Validate remaining items after removal
        setTimeout(() => {
            // Validate each field in each remaining item
            newItems.forEach((item, idx) => {
                if (field.fields) {
                    field.fields.forEach(nestedField => {
                        const fieldId = `${field.id}_${idx}_${nestedField.id}`;
                        validateField(fieldId, item[nestedField.id]);
                    });
                }
            });
        }, 0);
        console.log("ABC DELETE", state.formData);
        console.log("ABC DELETE with id", state.formData[field.id]);
        console.log("ABC DELETE with fields", field.fields);
    };

    useEffect(() => {
        if (items.length === 0 && field.validations?.some(v => v.type === ValidationRule.REQUIRED && v.value === 'true')) {
            addItem();
        }
    }, [items, field.validations, addItem]);

    return (
        <div>
            {items.map((item, index) => (
                <div key={index} className="repeating-section-item">
                    <div className="repeating-section-item-header">
                        <h5>{`${field.label || field.title} ${index + 1}`}</h5>
                        {formView !== true && (<button
                            tabIndex={-1}
                            type="button"
                            className="remove-item-btn"
                            onClick={() => removeItem(index)}
                            disabled={items.length === 1 && field.validations?.some(v => v.type === 'required' && v.value === 'true')}
                        >
                            <img src={Delete} />
                        </button>)}
                    </div>

                    <div
                        className="repeating-section-item-fields"
                        style={{
                            display: "grid",
                            gridTemplateColumns: `repeat( ${layout === 'horizontal' ? field.layout?.columnCount : 3}, 1fr)`,
                            gap: "16px",
                        }}
                    >
                        {field.fields?.map((nestedField) => {
                            const fieldId = `${field.id}_${index}_${nestedField.id}`;
                            const fieldCopy = {
                                ...nestedField,
                                id: fieldId,
                                defaultValue: item[nestedField.id] || nestedField.defaultValue,
                                _customOnChange: (value: any) => {
                                    const newItems = [...items];
                                    if (!newItems[index]) {
                                        newItems[index] = {};
                                    }
                                    newItems[index] = {
                                        ...newItems[index],
                                        [nestedField.id]: value,
                                    };
                                    updateField(field.id, newItems);
                                    setTimeout(() => {
                                        validateField(fieldId, value);
                                    }, 0);
                                },
                            };
                            // Use evaluateVisibility to check if the field should be rendered
                            const isVisible = evaluateVisibility(fieldCopy);
                            // Skip rendering if the field should be hidden
                            if (!isVisible) {
                                return null;
                            }
                            return (
                                <div
                                    key={fieldId}
                                    style={{
                                        gridColumn: `span ${Number(nestedField.layout?.columnCount) || 1}`,
                                    }}
                                >
                                    <DynamicField field={fieldCopy} schema={schema} formView={formView}/>
                                </div>
                            );
                        })}
                    </div>
                </div>
            ))}

            {formView !== true && (<div className="repeating-section-footer">
                <button
                    type="button"
                    className="add-item-btn"
                    tabIndex={-1}
                    onClick={addItem}
                >
                    <img src={AddCircular}/>
                    <span>{STRINGS.ADD_NEW_SECTION}</span>
                </button>
            </div>)}
        </div>
    );
};

// RenderVerticalForm component
interface RenderVerticalFormProps {
    viewType?: LayoutType.VERTICAL | null;
    schema?: FormSchema;
    quickFormFields?: any
    getSteps?: (viewType: string) => Step[];
    formView?: boolean;
    isFromReview?: boolean;
    showSubmitBUtton?: boolean;
    isFromReviewShowSubmitBtn?: boolean;
    state?: FormState;
    initialData?: any;
}


// RenderVerticalForm component
const RenderVerticalForm: React.FC<RenderVerticalFormProps> = ({
  schema,
  getSteps,
  formView,

                                                    
}) => {
  const {saveDraftAllField, validateAllSteps, resetForm, evaluateVisibility, state, initiationInProgress,isFormSubmitted} = useForm();
   
  const isTabletView = useIsTabletView();
  const contentRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
    // Add state for triggering scroll to error
  const [shouldScrollToError, setShouldScrollToError] = useState(false);

 const [initialFormData, setInitialFormData] = useState({});// state for initial form data
 const [hasFormChanged, setHasFormChanged] = useState(false); // state for checking if form data has changed
const hasSetInitial = useRef(0); // state for checking if initial data has been set


// Check if initial data has been set and set initial form data if not
useEffect(() => {
  // check if initiation is in progress
  if (initiationInProgress ) {
    return
  }
  // check if initial data has been set
  if (hasSetInitial.current > 0) return
     setInitialFormData({ ...state.formData }); 
    hasSetInitial.current = ++hasSetInitial.current;
 
}, [state.formData, initiationInProgress]);


// Check if form data has changed
 useEffect(() => {
setHasFormChanged(!deepEqual(initialFormData, state.formData));
 },[state.formData, initialFormData])

//  hook to show the unsaved changes popup if form data has changed
const { UnsavedChangesPopup} = useUnsavedChanges({ hasUnsavedChanges: hasFormChanged, isFormSubmitted: isFormSubmitted || false, isDraftForm: true });


  
  useLayoutEffect(() => {
    if (!formRef.current) return;

    // selector for focusable fields
    const focusableSelector =
      "input:not([type='hidden']):not(:disabled), select:not(:disabled), textarea:not(:disabled)";
    // only include label if needed later
    const firstField =
      formRef.current.querySelector<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >(focusableSelector);

    if (!firstField) return;

    let focusTarget: HTMLElement = firstField;

    // ✅ Special case only for file inputs
    if (firstField.tagName === "INPUT" && (firstField as HTMLInputElement).type === "file") {
      const computedStyle = window.getComputedStyle(firstField);
      if (computedStyle.display === "none" || computedStyle.visibility === "hidden") {
        const associatedLabel = formRef.current.querySelector(
          `label[for="${firstField.id}"]`
        ) as HTMLLabelElement | null;
        focusTarget =
          associatedLabel || firstField.closest(".file-input-wrapper") || firstField;
      }
      // ensure label is tabbable
      if (focusTarget.tagName === "LABEL" && !focusTarget.hasAttribute("tabIndex")) {
        focusTarget.setAttribute("tabIndex", "0");
      }
    }

    // ✅ Force focus + visible ring
    focusTarget.focus({ preventScroll: true });
    focusTarget.classList.add("force-focus-visible");

    // handle enter/space for label (only for file input case)
    if (focusTarget.tagName === "LABEL") {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const input = formRef.current?.querySelector(
            `#${focusTarget.getAttribute("for")}`
          );
          if (input) (input as HTMLInputElement).click();
        }
      };

      focusTarget.addEventListener("keydown", handleKeyDown);
      return () => {
        focusTarget.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [schema]);

  // Add body-hidden class when the component mounts
  useEffect(() => {
    document.body.classList.add("body-hidden");
    return () => {
      document.body.classList.remove("body-hidden");
    };
  }, []);

  useEffect(() => {
    if (!isTabletView) {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  }, [isTabletView]);




const handleClearFields = (e?: React.MouseEvent<HTMLButtonElement>) => {
  e?.preventDefault(); // only runs if called from button
  resetForm();
};

const handleSaveDraft = (e?: React.MouseEvent<HTMLButtonElement>) => {
  e?.preventDefault();
  const isValid = validateAllSteps();
  if (!isValid) {
    setShouldScrollToError(true);
    return;
  }
  saveDraftAllField();
};

const handleSubmitForm = (e?: React.MouseEvent<HTMLButtonElement>) => {
  e?.preventDefault();
  const isValid = validateAllSteps();
  if (!isValid) {
    setShouldScrollToError(true);
    return;
  }
};



useShortcutActions({
  'c': handleClearFields,
  'd': handleSaveDraft,
  's': handleSubmitForm
})


  const allSteps = getSteps(LayoutType.VERTICAL);

  const buildRows = (fields: FormField[], totalColumns: number) => {
    const rows: FormField[][] = [];
    let currentRow: FormField[] = [];
    let currentSpan = 0;

    fields.forEach((field) => {
      const span = field.type === FieldTypes.REPEATING_SECTION ? totalColumns : Number(field.layout?.columnCount || 1);
      if (currentSpan + span > 2) {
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

  type Item = {
    value: string;
    label: string;
  };

  const items: Item[] = [
    { value: BuildingImage, label: STRINGS.COMPANY },
    { value: CallActiveImg, label: STRINGS.CONTACT },
    { value: NotesActiveImg, label: STRINGS.ADDRESS },
    { value: CardsActiveImg, label: STRINGS.BANK },
    { value: DocumentActiveImg, label: STRINGS.STATUTORY },
    { value: ReceiptActiveImg, label: STRINGS.CREDIT_COMMISSION_AND_PRICE },
  ];

  function getValueByLabel(label: string): string | undefined {
    const item = items.find((i) => i.label === label);
    return item?.value;
  }

  console.log("schema final", schema)

  return (
    <div >
      <div
      id="FormContainer"
>
      

   <div
          ref={contentRef}
        >
          <form
          ref={formRef}
            onSubmit={(e) => {
              e.preventDefault();
            }}
          >
            {allSteps.map((step) => {
              const stepSections = schema.sections
                .filter((section) => step.sectionId && step.sectionId.includes(section.id))
                .sort((a, b) => Number(a.order) - Number(b.order));
          

              return (
                <div key={step.id} id={`step-${step.id}`} className="vertical-section-anchor">
                  {stepSections.map((section) => {
                    const totalColumns = Number(section.layout?.columnCount) || 1;
                    const rows = buildRows(section.fields, totalColumns);

                    return (
                      <div key={section.id} >
                       
                        <div
                         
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
                                gridTemplateColumns: `repeat(2, 1fr)`,
                                gap: "16px",
                                alignItems: "stretch",
                              }}
                            >
                              {row.map((field) => {
                                const isVisible = evaluateVisibility(field);
                                if (!isVisible) {
                                  return null;
                                }
                                const span = field.type === FieldTypes.REPEATING_SECTION ? totalColumns : Number(field.layout?.columnCount) || 1;
                                return (
                                  <div
                                    key={field.id}
                                    style={{
                                      gridColumn: `span 1`,
                                      height: "100%",
                                      display: "flex",
                                      flexDirection: "column",
                                    }}
                                    className={field.type === FieldTypes.DATE_RANGE_PICKER ? "date-Range-popover" : ""}
                                  >
                                    {field.type === FieldTypes.REPEATING_SECTION ? (
                                      <RepeatingSection field={field} schema={schema} formView={formView}  layout="vertical"/>
                                    ) : (
                                      <DynamicField field={field} schema={schema} formView={formView} />
                                    )}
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
  
{ UnsavedChangesPopup}

    </div>
  );
};


export default QuickFormRenderer;
