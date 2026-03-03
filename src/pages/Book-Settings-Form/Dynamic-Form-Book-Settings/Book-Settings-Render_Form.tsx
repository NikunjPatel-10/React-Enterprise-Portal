import React, {useState, useEffect, useCallback} from "react";
// import "../DynamicForm/DynamicForm.css";
// import "./FormRenderer.css";
import {FormProvider, useForm} from "../../../store/FormContext";
import {FormField} from "../../../shared/utilities/model/form.model.ts";
import Button from "../../../shared/components/Buttons/Button.tsx";
import {AddCircular, ArrowLeft, Delete} from "../../../shared/utilities/assets/shared.assets.ts";
import {DynamicField} from "../../../shared/components/Fields/DynamicField/DynamicField.tsx";
import {DndProvider} from "react-dnd";
import {HTML5Backend} from "react-dnd-html5-backend";
import {OTPProvider} from "../../../store/OTPVerificationContext.tsx";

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
    entityType?: "customer" | "vendor" | "employee";
    handleOpenAddFieldDialog?: (sectionId: string) => void;
    handleAddRepeatableSection?: (sectionId: string) => void;
    handleOpenAddFieldToRepeatableSection?: (repeatableSectionId: string, sectionId: string) => void;
    handleDeleteRepeatableSection?: (repeatableSectionId: string, sectionId: string) => void;
    handleDeleteField?: (fieldId: string, sectionId: string) => void;
    moveField?: (sectionId: string, dragIndex: number, hoverIndex: number) => void;
    handleOpenFieldDialog?: (field?: FormField) => void;
    handleConfirmVertical?: () => void;
    initialData?: Record<string, any>;
    defineViewType?: string;
    formView?: boolean;
}

interface Step {
    id: string;
    title: string;
    description?: string;
    order: string | number;
    sectionId?: string[];
}

// Wrapper component to handle useForm within FormProvider
const FormRendererWrapper: React.FC<FormRendererProps & {
    viewType: "horizontal" | "vertical";
    getSteps: (viewType: string) => Step[]
}> = ({
          schema,
          onSubmit,
          entityType,
          viewType,
          getSteps,
          handleConfirmVertical,
          formView,
      }) => {
    const {state} = useForm();
    const currentStep = getSteps(viewType).find((step) => step.id === state.currentStep);

    return formView === true ? (
        <RenderVerticalForm
            viewType={viewType}
            schema={schema}
            getSteps={getSteps}
            currentStep={currentStep}
            submitForm={useForm().submitForm}
            handleConfirmVertical={handleConfirmVertical || (() => {
            })}
            formView={true}
        />
    ) : (
        <FormRendererContent/>
    );
};

export const BookSettingsFormRenderer: React.FC<FormRendererProps> = ({
                                                              schema,
                                                              onSubmit,
                                                              entityType = "customer",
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
                                                          }) => {
    const [mutableSchema, setMutableSchema] = useState<FormSchema>(schema);
    const [viewType, setViewType] = useState<"horizontal" | "vertical">();

    useEffect(() => {
        if (schema) {
            setMutableSchema(schema);
            if (defineViewType) {
                setViewType(defineViewType === "list" ? "vertical" : "horizontal");
            } else {
                setViewType(schema.layout.defaultLayout === "list" ? "vertical" : "horizontal");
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
                    (viewType === "horizontal" && option.type === "stepper") ||
                    (viewType === "vertical" && option.type === "list")
            );

            return layoutOption?.steps?.sort((a, b) => Number(a.order) - Number(b.order)) || [];
        },
        [schema.layout.layoutOptions]
    );


    return (
        <DndProvider backend={HTML5Backend}>
            <OTPProvider>
                <FormProvider schema={mutableSchema} onSubmit={() => {}}>
                    <FormRendererWrapper
                        schema={mutableSchema}
                        onSubmit={onSubmit}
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
                    />
                </FormProvider>
            </OTPProvider>
        </DndProvider>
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
        goToStep,
        clearFields,
        validateCurrentStep,
    } = useForm();

    const [viewType] = useState<"horizontal" | "vertical">("horizontal");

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
                    (viewType === "horizontal" && option.type === "stepper") ||
                    (viewType === "vertical" && option.type === "list")
            );

            return layoutOption?.steps?.sort((a, b) => Number(a.order) - Number(b.order)) || [];
        },
        [schema.layout.layoutOptions]
    );

    const steps = getSteps(viewType);
    const currentStep = steps.find((step) => step.id === state.currentStep);
    const currentStepSections = currentStep?.sectionId
        ? schema.sections
            .filter((section) => currentStep?.sectionId?.includes(section.id))
            .sort((a, b) => Number(a.order) - Number(b.order))
        : [];

    const isFirstStep = steps.length > 0 && steps[0]?.id === state.currentStep;
    const isLastStep = steps.length > 0 && steps[steps.length - 1]?.id === state.currentStep;
    const hasFormError = state.errors["submit"] ? true : false;

    const renderFormNavigation = () => {
        return (
            <>
                <Button
                    type="button"
                    variant="tertiary"
                    onClick={(e) => {
                        e.preventDefault();
                        clearFields();
                    }}
                >
                    Clear Fields
                </Button>
                {!isFirstStep && (
                    <Button type="button" onClick={prevStep} variant="secondary">
                        Previous
                    </Button>
                )}
                <Button
                    type="button"
                    variant="secondary"
                    onClick={(e) => {
                        e.preventDefault();
                        const isValid = validateCurrentStep();
                        console.log("isValid Form Save Button", isValid);
                        if (isValid) {
                            saveDraft();
                        }

                        console.log("Save Draft");
                    }}
                >
                    Save Draft
                </Button>
                {!isLastStep ? (
                    <Button
                        variant="primary"
                        type="button"
                        onClick={(e) => {
                            e.preventDefault();
                            const isValid = validateCurrentStep();
                            console.log("isValid Form Next Button", isValid);
                            if (isValid) {
                                nextStep();
                            }
                        }}
                    >
                        Next
                    </Button>
                ) : (
                    <Button
                        type="submit"
                        variant="primary"
                        disabled={state.isSubmitting || !state.isValid}
                    >
                        {state.isSubmitting
                            ? "Submitting..."
                            : schema.submitButtonText || "Submit"}
                    </Button>
                )}
            </>
        );
    };

    return (
        <div style={{
            borderRadius: '8px',
            maxWidth: '1920px',
            margin: '0 auto'
        }}>
            <div className="step-content">
                <form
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

                                                const span = field.type === "REPEATING_SECTION" ? 4 : Number(field.layout?.columnCount) || 1;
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
                                                            field.type === "DATE_RANGE_PICKER"
                                                                ? "date-Range-popover"
                                                                : ""
                                                        }
                                                    >
                                                        <DynamicField field={field} schema={schema}/>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}

                    {hasFormError && (
                        <div className="form-error">{state.errors["submit"]}</div>
                    )}

                    {/*<div className="form-navigation">{renderFormNavigation()}</div>*/}
                </form>
            </div>
        </div>
    );
};
// RenderVerticalForm component
interface RenderVerticalFormProps {
    viewType: "vertical" | null;
    schema: FormSchema;
    getSteps: (viewType: string) => Step[];
    currentStep: Step | undefined;
    submitForm: () => void;
    formView?: boolean;
}

// In RenderVerticalForm component

const RenderVerticalForm: React.FC<RenderVerticalFormProps> = ({
                                                                   viewType,
                                                                   schema,
                                                                   getSteps,
                                                                   currentStep,
                                                                   submitForm,
                                                                   formView,
                                                               }) => {
    const {goToStep} = useForm();

    const useSidebarState = (steps: Step[]) => {
        const scrollToSection = (stepId: string) => {
            goToStep(stepId);
            const element = document.getElementById(`step-${stepId}`);
            if (element) {
                element.scrollIntoView({behavior: "smooth", block: "start"});
            }
        };

        return {
            currentStep,
            scrollToSection,
        };
    };

    const {scrollToSection, currentStep: sidebarCurrentStep} = useSidebarState(getSteps("vertical"));

    if (viewType !== "vertical") return null;

    const allSteps = getSteps("vertical");

    // Updated buildRows function
    const buildRows = (fields: FormField[], totalColumns: number) => {
        const rows: FormField[][] = [];
        let currentRow: FormField[] = [];
        let currentSpan = 0;

        fields.forEach((field) => {
            const span = field.type === "REPEATING_SECTION" ? totalColumns : Number(field.layout?.columnCount || 1);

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

    return (
        <div className="main-vertical-form-container">
            <div className="vertical-sidebar">
                {allSteps.map((step) => (
                    <React.Fragment key={step.id}>
                        <div
                            className={`vertical-sidebar-item ${
                                step.id === sidebarCurrentStep?.id ? "active" : ""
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
                                    const totalColumns = Number(section.layout?.columnCount) || 1;
                                    const rows = buildRows(section.fields, totalColumns);

                                    return (
                                        <div key={section.id} className="dynamic-form-section">
                                            <div className="section-header">
                                                <h3>{section.title}</h3>
                                            </div>
                                            {section.description && <p>{section.description}</p>}

                                            <div
                                                className={`fields-container ${
                                                    section.layout?.cssClass || ""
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
                                                            const span = field.type === "REPEATING_SECTION" ? totalColumns : Number(field.layout?.columnCount) || 1;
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
                                                                        field.type === "DATE_RANGE_PICKER"
                                                                            ? "date-Range-popover"
                                                                            : ""
                                                                    }
                                                                >
                                                                    <DynamicField field={field} schema={schema}
                                                                                  formView={formView}/>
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

export default BookSettingsFormRenderer;
