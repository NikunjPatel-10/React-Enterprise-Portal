import React, {useState, useEffect, useCallback} from "react";
import {FormProvider, useForm} from "../../../store/FormContext";
import {DndProvider} from "react-dnd";
import {HTML5Backend} from "react-dnd-html5-backend";
import {OTPProvider} from "../../../store/OTPVerificationContext.tsx";
import {FormField, FormSection, LayoutOption, Step} from "../../../shared/utilities/model/form.model.ts";
import {AddSquare} from "../../../shared/utilities/assets/shared.assets.ts";
import EditFormEdit from "../../../shared/components/AddAndEditFieldsForm/EditFormField.tsx";
import AddDynamicField from "../../../shared/components/AddAndEditFieldsForm/AddDynamicField.tsx";
import {FieldTypes, LayoutType} from "../../../core/utilities/enums/core.enum.ts";
import RenderVerticalForm from "./Designer-Vertical-form.tsx";
import createFieldUtils from "../utilities/create-field-util/Create-fields-utils.tsx";
import {STRINGS} from "../../../core/utilities/constants/strings.tsx";
import DraggableField from "../utilities/create-field-util/Draggable-field.tsx";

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

interface DesignerFormContentProps {
    onUpdateSchema: (schema: FormSchema) => void;
    screenName: string
}


export const BookSettingsDesignerForm: React.FC<DesignerFormProps> = ({
                                                                          schema,
                                                                          onUpdateSchema,
                                                                          screenName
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
                <FormProvider schema={mutableSchema} onSubmit={() => {
                }}>
                    <DesignerFormContent onUpdateSchema={handleUpdateSchema} screenName={screenName}/>
                </FormProvider>
            </OTPProvider>
        </DndProvider>
    );
};

const DesignerFormContent: React.FC<DesignerFormContentProps> = ({onUpdateSchema, screenName}) => {
    const {
        schema,
        state,
        goToStep,
        submitForm
    } = useForm();

    const [viewType, setViewType] = useState<LayoutType.HORIZONTAL | LayoutType.VERTICAL | null>(null);

    const [openEditDialog, setEditDialog] = useState<boolean>(false);
    const [openAddFieldDialog, setOpenAddFieldDialog] = useState<boolean>(false);
    const [editingField, setEditingField] = useState<FormField | null>(null);
    const [currentSectionId, setCurrentSectionId] = useState<string | null>(null);
    const [currentRepeatableSectionId, setCurrentRepeatableSectionId] = useState<string | null>(null);
    const [, setLastDropped] = useState<{
        sectionId: string;
        index: number;
    } | null>(null);

    const [repeatableSections, setRepeatableSections] = useState<Record<string, RepeatableSection[]>>({});

    const fieldUtils = createFieldUtils(schema, repeatableSections, setRepeatableSections, onUpdateSchema);

    const getSteps = useCallback(
        (viewType: string): Step[] => {
            if (
                !schema.layout.layoutOptions ||
                schema.layout.layoutOptions.length === 0
            ) {
                return [];
            }

            const layoutOption = (schema.layout.layoutOptions as LayoutOption[]).find(
                (option: LayoutOption) =>
                    (viewType === LayoutType.HORIZONTAL && option.type === LayoutType.DEFAULT_LAYOUT_STEPPER) ||
                    (viewType === LayoutType.VERTICAL && option.type === LayoutType.DEFAULT_LAYOUT_LIST)
            );

            return (layoutOption?.steps ?? []).sort((a, b) => Number(a.order) - Number(b.order));
        },
        [schema.layout.layoutOptions]
    );

    const steps: Step[] = getSteps(viewType || LayoutType.HORIZONTAL);

    const currentStep = steps.find((step) => step.id === state.currentStep);
    const currentStepIndex = steps.findIndex(
        (step) => step.id === state.currentStep
    );

    const allSections: FormSection[] = schema.sections.sort((a, b) => Number(a.order) - Number(b.order));

    const currentStepSections: FormSection[] = allSections;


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
            layout: {columnCount: 4}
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
                // Note: updateField now handles updating both schema.sections and repeatableSections
                const fieldUpdated = fieldUtils.updateField(field);

                if (!fieldUpdated) {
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
                    const {section, parentSectionId, isRepeatable} = fieldUtils.findSection(sectionId);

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
                const {section, parentSectionId, isRepeatable} = fieldUtils.findSection(sectionId);

                if (!section) {
                    throw new Error(`Section with ID ${sectionId} not found`);
                }

                if (isRepeatable && parentSectionId) {
                    setRepeatableSections(prev => {
                        const updated = {...prev};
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

            setLastDropped({sectionId, index: hoverIndex});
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
            const {section, parentSectionId, isRepeatable} = fieldUtils.findSection(sectionId);
            const {field} = fieldUtils.findField(fieldId);

            if (!section) {
                throw new Error(`Section with ID ${sectionId} not found`);
            }

            if (!field) {
                throw new Error(`Field with ID ${fieldId} not found`);
            }

            if (isRepeatable && parentSectionId) {
                setRepeatableSections(prev => {
                    const updated = {...prev};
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
                        const updated = {...prev};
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

    return (
        <div style={{
            borderRadius: '8px',
            maxWidth: '1920px',
            margin: '0 auto'
        }}>
            {viewType === LayoutType.VERTICAL ? (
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
                                            <h3>{section.title}</h3>
                                            <div className="section-buttons">
                                                <button
                                                    className="add-step-button"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        handleOpenAddFieldDialog(section.id);
                                                    }}
                                                    title={STRINGS.ADD_NEW_FIELD}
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
                    </div>
                </>
            )}
        </div>
    );
};


export default BookSettingsDesignerForm;
