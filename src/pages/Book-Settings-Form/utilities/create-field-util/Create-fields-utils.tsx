

// Utility functions for field and section operations
import React from "react";
import {FormField} from "../../../../shared/utilities/model/form.model.ts";
import {FieldTypes} from "../../../../core/utilities/enums/core.enum.ts";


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
interface FormSection {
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
}


const createFieldUtils = (
    schema: FormSchema,
    repeatableSections: Record<string, RepeatableSection[]>,
    setRepeatableSections: React.Dispatch<React.SetStateAction<Record<string, RepeatableSection[]>>>,
    onUpdateSchema: (schema: FormSchema) => void
) => {
    const findField = (fieldId: string): {
        field: FormField | null;
        sectionId: string | null;
        isRepeatable: boolean
    } => {
        for (const section of schema.sections) {
            const field = section.fields.find(f => f.id === fieldId);
            if (field) {
                return {field, sectionId: section.id, isRepeatable: false};
            }

            for (const f of section.fields) {
                if (f.type === FieldTypes.REPEATING_SECTION && Array.isArray(f.fields)) {
                    const nestedField = f.fields.find(nf => nf.id === fieldId);
                    if (nestedField) {
                        return {field: nestedField, sectionId: section.id, isRepeatable: true};
                    }
                }
            }
        }

        for (const [parentSectionId, sections] of Object.entries(repeatableSections)) {
            for (const section of sections) {
                const field = section.fields.find(f => f.id === fieldId);
                if (field) {
                    return {field, sectionId: section.id, isRepeatable: true};
                }
            }
        }

        return {field: null, sectionId: null, isRepeatable: false};
    };

    const findSection = (sectionId: string): {
        section: FormSection | RepeatableSection | null;
        parentSectionId: string | null;
        isRepeatable: boolean;
    } => {
        const mainSection = schema.sections.find(s => s.id === sectionId);
        if (mainSection) {
            return {section: mainSection, parentSectionId: null, isRepeatable: false};
        }

        for (const [parentId, sections] of Object.entries(repeatableSections)) {
            const section = sections.find(s => s.id === sectionId);
            if (section) {
                return {section, parentSectionId: parentId, isRepeatable: true};
            }
        }

        // Check if sectionId is actually a repeatable section field ID
        for (const section of schema.sections) {
            const repeatableField = section.fields.find(f => f.id === sectionId && f.type === FieldTypes.REPEATING_SECTION);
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
        return {section: null, parentSectionId: null, isRepeatable: false};
    };

    const updateField = (field: FormField): boolean => {
        let fieldUpdated = false;

        // First check in schema.sections
        let schemaUpdated = false;
        const updatedSections = schema.sections.map(section => {
            // Check direct fields in the section
            if (section.fields.some(f => f.id === field.id)) {
                fieldUpdated = true;
                schemaUpdated = true;
                return {
                    ...section,
                    fields: section.fields.map(f => f.id === field.id ? field : f)
                };
            }

            // Check fields in repeatable sections within this section
            let sectionUpdated = false;
            const updatedFields = section.fields.map(sectionField => {
                if (sectionField.type === FieldTypes.REPEATING_SECTION &&
                    Array.isArray(sectionField.fields) &&
                    sectionField.fields.some(rf => rf.id === field.id)) {
                    fieldUpdated = true;
                    sectionUpdated = true;
                    schemaUpdated = true;
                    return {
                        ...sectionField,
                        fields: sectionField.fields.map(rf => rf.id === field.id ? field : rf)
                    };
                }
                return sectionField;
            });

            if (sectionUpdated) {
                return {
                    ...section,
                    fields: updatedFields
                };
            }

            return section;
        });

        if (schemaUpdated) {
            onUpdateSchema({
                ...schema,
                sections: updatedSections
            });
        }

        // Then check in repeatableSections
        const updatedRepeatableSections = {...repeatableSections};
        let repeatableUpdated = false;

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
            layout: field.layout || {columnCount: 1, labelPosition: "top"},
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
            const {section, parentSectionId, isRepeatable} = findSection(sectionId);

            if (!section) {
                throw new Error(`Section with ID ${sectionId} not found`);
            }

            if (isRepeatable && parentSectionId) {
                setRepeatableSections(prev => {
                    const updated = {...prev};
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

export default createFieldUtils;