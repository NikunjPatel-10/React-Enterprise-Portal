import React, {} from "react";
import { useForm } from "../../../store/FormContext.tsx";
import {FormField} from "../../../shared/utilities/model/form.model.ts";
import {AddSquare} from "../../../shared/utilities/assets/shared.assets.ts";
import {FieldTypes, LayoutType} from "../../../core/utilities/enums/core.enum.ts";
import DraggableField from "../utilities/create-field-util/Draggable-field.tsx";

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

interface Step {
    id: string;
    title: string;
    description?: string;
    order: string | number;
    sectionId?: string[];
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
    const {goToStep} = useForm();

    const useSidebarState = (steps: { id: string }[]) => {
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

    const {scrollToSection, currentStep: sidebarCurrentStep} = useSidebarState(getSteps(LayoutType.VERTICAL));

    if (viewType !== LayoutType.VERTICAL) return null;

    const allSteps = getSteps(LayoutType.VERTICAL);

    return (
        <div className="vertical-form-container">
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
                                                        <img src={AddSquare} alt="Add"/>
                                                    </button>
                                                </div>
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
                                                            const span = field.layout?.columnCount || 1;
                                                            const actualIndex = section.fields.findIndex(
                                                                (f) => f.id === field.id
                                                            );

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


export default RenderVerticalForm;