import React, {useState, useEffect, useCallback, useRef, useLayoutEffect} from "react";
import "../AddAndEditFieldsForm/DynamicForm.css";
import "./FormRenderer.css";
import {FormField, FormState} from "../../utilities/model/form.model";
import {useForm} from "../../../store/FormContext";
import {DynamicField} from "../Fields/DynamicField/DynamicField";
import Stepper from "../Stepper/Stepper";
import Button from "../Buttons/Button.tsx";
import {
    AddCircular,
    ArrowLeft,
    BuildingImage,
    CallActiveImg, CardsActiveImg,
    Delete, DocumentActiveImg,
    NotesActiveImg, ReceiptActiveImg,
} from "../../utilities/assets/shared.assets.ts";
import CommonHeader from "../../../pages/Dashboard-Customer/Components/CustomerHeader/CommonHeader.tsx";
import {EntityType, FieldTypes, LayoutType, ValidationRule} from "../../../core/utilities/enums/core.enum.ts";
import {STRINGS} from "../../../core/utilities/constants/strings.tsx";
import { useIsTabletView } from "../../utilities/hooks/useIsTabletView.ts";
import { useKeyboardFocusNavigation } from "../../utilities/functions/useKeyboardFocusNavigation.ts";
import { useScrollObserver } from "../../utilities/hooks/useScrollObserver.ts";
import { useManualScrollDetection } from "../../utilities/hooks/useManualScrollDetection.ts";
import { useShortcutActions } from "../../utilities/functions/useShortcutAction.ts";
import { useUnsavedChanges } from "../../utilities/hooks/useUnsavedChanges.tsx";
import { deepEqual } from "../../utilities/functions/deepEqual.ts";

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
          onSubmit,
          onPrevious,
          entityType,
          viewType,
          getSteps,
          handleConfirmVertical,
          formView,
          isFromReview,
                                     isFromReviewShowSubmitBtn,
          initialData,
                                     showSubmitBUtton,                                 
      }) => {
    const {state} = useForm();
    const currentStep = getSteps(viewType).find((step) => step.id === state.currentStep);

    return formView === true ? (
        <RenderVerticalForm
            viewType={viewType}
            schema={schema}
            getSteps={getSteps}
            currentStep={currentStep}
            handleConfirmVertical={handleConfirmVertical || (() => {
            })}
            formView={true}
            isFromReview={isFromReview}
            isFromReviewShowSubmitBtn={isFromReviewShowSubmitBtn}
            initialData={initialData}
            showSubmitBUtton={showSubmitBUtton}
        />
    ) : viewType === LayoutType.VERTICAL ? (
        <RenderVerticalForm
            viewType={viewType}
            schema={schema}
            getSteps={getSteps}
            currentStep={currentStep}
            handleConfirmVertical={handleConfirmVertical || (() => {
            })}
            state={state}
            initialData={initialData}
            isFromReview={isFromReview}
            isFromReviewShowSubmitBtn={isFromReviewShowSubmitBtn}
            showSubmitBUtton={showSubmitBUtton}
        />
    ) : viewType === LayoutType.HORIZONTAL && (
      <FormRendererContent/>
  );
};

export const FormRenderer: React.FC<FormRendererProps> = ({
                                                              schema,
                                                              onSubmit,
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

// FormRendererContent component
const FormRendererContent: React.FC = () => {
    const {
        schema,
        state,
        nextStep,
        prevStep,
        submitForm,
        saveDraft,
        proceedToNextDraft,
        goToStep,
        clearFields,
        validateCurrentStep,
        initiationInProgress
    } = useForm();



    const [viewType] = useState<LayoutType.HORIZONTAL | LayoutType.VERTICAL>(LayoutType.HORIZONTAL);
    const formRef = useRef<HTMLFormElement>(null);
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
const { UnsavedChangesPopup} = useUnsavedChanges({ hasUnsavedChanges: hasFormChanged });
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

    const steps = getSteps(viewType);
    const currentStep = steps.find((step) => step.id === state.currentStep);
    const currentStepIndex = steps.findIndex(
        (step) => step.id === state.currentStep
    );

    const currentStepSections = currentStep?.sectionId
        ? schema.sections
            .filter((section) => currentStep?.sectionId?.includes(section.id))
            .sort((a, b) => Number(a.order) - Number(b.order))
        : [];

        /**
         * for starting the page from top on step change
         */
        useEffect(()=>{
            window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
        },[currentStep])

    const isFirstStep = steps.length > 0 && steps[0]?.id === state.currentStep;
    const isLastStep = steps.length > 0 && steps[steps.length - 1]?.id === state.currentStep;


    // --- Handlers ---
    const handleResetFields = (e?: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        window.location.reload();
    };
const handleClearFields = (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault();
    clearFields();
};

const handlePreviousStep = (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault();
    prevStep();
};

const handleSaveDraft = (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault();
    const isValid = validateCurrentStep();
    if (isValid) {
        saveDraft();
    }
};

const handleNextStep = (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault();
    const isValid = validateCurrentStep();
    console.log('isValid Form Next Button', isValid);
    if (isValid) {
        nextStep();
    }
};

const handleProceedToNextDraft = (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault();
    const isValid = validateCurrentStep();
    if (isValid) {
        proceedToNextDraft();
    }
};

useShortcutActions({
  'c': handleClearFields,
  'd': handleSaveDraft,
  'n': handleNextStep,
  'p': handlePreviousStep,
  's': handleProceedToNextDraft
})

    const renderFormNavigation = () => {

        return (
            <>
                <Button
                    type="button"
                    variant="tertiary"
                    tabIndex={-1}
                    onClick={handleResetFields}
                >
                    {STRINGS.RESET_FIELDS}
                </Button>
            <Button type="button" variant="tertiary" tabIndex={-1} onClick={handleClearFields} title="Alt+V then C">
                {STRINGS.CLEAR_FIELD}
            </Button>

            {!isFirstStep && (
                <Button type="button" variant="secondary" onClick={handlePreviousStep} title="Alt+V then P">
                    {STRINGS.PREVIOUS}
                </Button>
            )}

            <Button type="button" variant="secondary" onClick={handleSaveDraft} title="Alt+V then D">
                {STRINGS.SAVE_DRAFT}
            </Button>

            {!isLastStep ? (
                <Button type="button" variant="primary" onClick={handleNextStep} title="Alt+V then N">
                    {STRINGS.NEXT}
                </Button>
            ) : (
                <Button type="submit" variant="primary" onClick={handleProceedToNextDraft} title="Alt+V then S">
                    {STRINGS.PROCESS_TO_NEXT}
                </Button>
            )}
        </>
        );
    };


    return (
        <div className="dynamic-form">
            <div className="steps-nav">
                <div className="dynamic-form-header">
                    <img src={ArrowLeft} className="back-icon"/>
                    <h1>{schema.formTitle}</h1>
                    {schema.formDescription && <p>({schema.formDescription})</p>}
                </div>
                <Stepper
                    steps={getSteps("horizontal")}
                    currentStep={currentStepIndex}
                    goToStep={goToStep}
                />
            </div>
            {currentStepIndex !== 0 && (<CommonHeader formDataValue={state.formData || ''} schema={schema}/>)}
            <div className="step-content">
                <form
                ref={formRef}
                    onSubmit={(e) => {
                        e.preventDefault();
                        const isValid = validateCurrentStep();
                        if (isValid) {
                            if (isLastStep) {
                                submitForm();
                            } else {
                                nextStep();
                            }
                        }
                    }}
                >
                    {currentStepSections.map((section) => {
                        const totalColumns = Number(section.layout?.columnCount) || 1;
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
                                    <h3>{section.title}</h3>
                                </div>
                                {section.description && <p>{section.description}</p>}

                                <div
                                    className={`fields-container ${section.layout?.cssClass || ""}`}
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
                                                // Use evaluateVisibility to check if the field should be rendered
                                                const {evaluateVisibility} = useForm();
                                                const isVisible = evaluateVisibility(field);

                                                // Skip rendering if the field should be hidden
                                                if (!isVisible) {
                                                    return null;
                                                }

                                                const span = field.type === FieldTypes.REPEATING_SECTION ? 4 : Number(field.layout?.columnCount) || 1;
                                                return (
                                                    <div
                                                        key={field.id}
                                                        style={{
                                                            gridColumn: `span ${span}`,
                                                            height: "100%",
                                                            display: "flex",
                                                            flexDirection: "column",
                                                        }}
                                                        className={
                                                            field.type === FieldTypes.DATE_RANGE_PICKER
                                                                ? "date-Range-popover"
                                                                : ""
                                                        }
                                                    >
                                                        {field.type === FieldTypes.REPEATING_SECTION ? (
                                                            <RepeatingSection field={field} schema={schema} layout="horizontal"/>
                                                        ) : (
                                                            <DynamicField field={field} schema={schema}/>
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

                    <div className="dynamic-form-navigation">{renderFormNavigation()}</div>
                </form>
            </div>
            { UnsavedChangesPopup} 
        </div>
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
    viewType: LayoutType.VERTICAL | null;
    schema: FormSchema;
    getSteps: (viewType: string) => Step[];
    currentStep: Step | undefined;
    formView?: boolean;
    isFromReview?: boolean;
    showSubmitBUtton?: boolean;
    isFromReviewShowSubmitBtn?: boolean;
    state?: FormState;
    initialData?: any;
}

// In RenderVerticalForm component

// ... (previous imports and interfaces remain unchanged)

// RenderVerticalForm component
const RenderVerticalForm: React.FC<RenderVerticalFormProps> = ({
  viewType,
  schema,
  getSteps,
  currentStep,
  formView,
  isFromReview,
                                                                   isFromReviewShowSubmitBtn,
  initialData,
                                                                   showSubmitBUtton = true,
}) => {
  const { goToStep, saveDraftAllField, validateAllSteps, submitForm, resetForm, evaluateVisibility, state, initiationInProgress,isFormSubmitted} = useForm();
   
  const isTabletView = useIsTabletView();
  const editMode = initialData;
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [activeStep, setActiveStep] = useState("");
 const { isManuallyClicked, setIsManuallyClicked, setProgrammaticScroll } = useManualScrollDetection({
    contentRef,
  });
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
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

  const useSidebarState = (steps: Step[]) => {
    const scrollToSection = (stepId: string) => {
        // Clear existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      setIsManuallyClicked(true);
     setProgrammaticScroll(true);
      setActiveStep(stepId);
      const element = document.getElementById(`step-${stepId}`);

      if (element) {
        element.style.scrollMarginTop = "200px";
        if (isTabletView) {
          // Small screen - scroll body normally like a one-page app
          element.scrollIntoView({
            behavior: "smooth",
            block: "start",
            inline: "nearest",
          });
        } else {
          // Desktop - scroll the content container
          const contentContainer = document.querySelector(".vertical-form-content-new");
          if (contentContainer) {
            const elementOffsetTop = element.offsetTop;
            contentContainer.scrollTo({
              top: elementOffsetTop - 200,
              behavior: "smooth",
            });
          }
        }
       timeoutRef.current = setTimeout(() => {
          setProgrammaticScroll(false)
        }, 1000);
      }
    };

    return {
      currentStep,
      scrollToSection,
    };
  };
 const { scrollToSection, currentStep: sidebarCurrentStep } = useSidebarState(getSteps(LayoutType.VERTICAL));

  // Add useEffect to handle scrolling to the first error
 useEffect(() => {
   if (shouldScrollToError) {
     const errorSpans = document.querySelectorAll(`.text-input-error`);
     const firstErrorSpan = Array.from(errorSpans).find(
       (el) => el.textContent?.trim()
     );
     if (firstErrorSpan) {
       const nearestFormAnchor = firstErrorSpan.closest(".vertical-section-anchor");
       console.log('nearestFormAnchor', nearestFormAnchor);
       const nearestFormAnchorId = nearestFormAnchor?.id;
       if (nearestFormAnchorId) {
         console.log('nearestFormAnchorId', nearestFormAnchorId);
        scrollToSection(nearestFormAnchorId.slice(5));
       }
     }
     setShouldScrollToError(false);
   }
 }, [shouldScrollToError]);
   useKeyboardFocusNavigation({
    currentSectionId: sidebarCurrentStep?.id,
    onSectionChange: scrollToSection,
    contentRef,
    sectionSelector: ".vertical-section-anchor",
    enabled: true,
  });


  // Scroll to the current step on initial render
  useEffect(() => {
    if (sidebarCurrentStep?.id) {
      setActiveStep(sidebarCurrentStep.id);
      scrollToSection(sidebarCurrentStep.id);
    }
  }, [sidebarCurrentStep?.id]);
  // Scroll observer
  const { visibleSection} = useScrollObserver({
    contentRef,
    sectionSelector: ".vertical-section-anchor",
    rootMargin: "-180px 0px -30% 0px",
  });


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
  submitForm();
};



useShortcutActions({
  'c': handleClearFields,
  'd': handleSaveDraft,
  's': handleSubmitForm
})

  if (viewType !== LayoutType.VERTICAL) return null;

  const allSteps = getSteps(LayoutType.VERTICAL);

  const buildRows = (fields: FormField[], totalColumns: number) => {
    const rows: FormField[][] = [];
    let currentRow: FormField[] = [];
    let currentSpan = 0;

    fields.forEach((field) => {
      const span = field.type === FieldTypes.REPEATING_SECTION ? totalColumns : Number(field.layout?.columnCount || 1);
      if (currentSpan + span > 3) {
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

  return (
    <div className="page-container-form">
      <div
      id="FormContainer"
        className="main-vertical-form-container">
        <div className={`vertical-sidebar-new ${editMode && "edit"}`}>
          {allSteps.map((step) => (
            <React.Fragment key={step.id}>
              <div
                className={`vertical-sidebar-item
                  ${isTabletView && step.id === sidebarCurrentStep?.id ? "active" : ""}
                  ${!isTabletView && isManuallyClicked && step.id === activeStep ? "active" : ""}
                  ${!isTabletView && !isManuallyClicked && step.id === visibleSection ? "active" : ""}
                `}
                onClick={() => scrollToSection(step.id)}
              >
                {step.icon && <img src={getValueByLabel(step.icon)} alt="icon" className="sidebar-icon" />}
                <div className={"vertical-form-sidebar-text"}>{step.title}</div>
              </div>
              <span className="vertical-form-divider"></span>
            </React.Fragment>
          ))}
        </div>

        <div
          ref={contentRef}
          className={`vertical-form-content-new ${initialData ? "vertical-form-content-new-edit" : ""} ${isFromReviewShowSubmitBtn ? "vertical-form-content-new-review" : ""} hideScrollbar`}
        >
          <form
          ref={formRef}
            onSubmit={(e) => {
              e.preventDefault();
              submitForm();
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
                      <div key={section.id} className="dynamic-form-section">
                        <div className="section-header">
                          <h3>{section.title}</h3>
                        </div>
                        {section.description && <p>{section.description}</p>}
                        <div
                          className={`fields-container ${section.layout?.cssClass || ""}`}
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
                                gridTemplateColumns: `repeat(3, 1fr)`,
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
                                      gridColumn: `span ${span}`,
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
             <div className="dynamic-form-navigation">
  {isFromReview && (
    <>
        <Button
            type="button"
            variant="tertiary"
            tabIndex={-1}
            onClick={(e) => {
                e.preventDefault();
                window.location.reload();
            }}
        >
            {STRINGS.RESET_FIELDS}
        </Button>
      <Button
        type="button"
        variant="tertiary"
        tabIndex={-1}
        onClick={handleClearFields}
        title="Alt+V then C to clear fields"
      >
        {STRINGS.CLEAR_FIELD}
      </Button>

      <Button
        type="button"
        variant="secondary"
        onClick={handleSaveDraft}
        title="Alt+V then D to save draft"
      >
        {STRINGS.SAVE_DRAFT}
      </Button>
    </>
  )}

                 {showSubmitBUtton && (<Button
                     type="submit"
                     variant="primary"
                     onClick={handleSubmitForm}
                     title="Alt+V then S to submit"
                 >
                     {STRINGS.PROCESS_TO_SUBMIT}
                 </Button>)}
</div>


          </form>
        </div>
      </div>
  
{ UnsavedChangesPopup}

    </div>
  );
};


export default FormRenderer;
