import React, {useCallback} from 'react';
import {useForm} from '../../../../store/FormContext';
import {FormField, FormSchema} from '../../../utilities/model/form.model';
import {fieldRegistry} from '../../FormFieldRegistry/FormFieldRegistry';

interface DynamicFieldProps {
    field: FormField;
    schema: FormSchema;
    formView?: boolean;
}

export const DynamicField: React.FC<DynamicFieldProps> = ({field, schema,formView}) => {
    const {state, updateField, validateField} = useForm();

    const safeFormData = new Proxy(state.formData || {}, {
        get: (target, prop) => {
            if (typeof prop === 'string' && prop in target) {
                const value = target[prop];
                return value === undefined || value === null ? '' : value;
            }
            return '';
        }
    });

    const formulaDependencies = React.useMemo(() => {
        const dependencies = [];
        if (field.formula) {
            // Match both simple variable names and dot notation (e.g., section.field)
            const variableNames = field.formula.match(/[a-zA-Z0-9_]+(\.[a-zA-Z0-9_]+)*/g) || [];

            // Check if this field is part of a repeating section
            const isRepeatingField = field.id.match(/^(.+)_(\d+)_(.+)$/);

            variableNames.forEach(varName => {
                if (isRepeatingField) {
                    // Extract section ID, index, and base field ID
                    const [, sectionId, index, baseFieldId] = isRepeatingField;

                    // Check for the variable in the same repeating section instance
                    const repeatingVarName = `${sectionId}_${index}_${varName}`;

                    if (repeatingVarName in state.formData) {
                        dependencies.push(state.formData[repeatingVarName]);
                    }
                }

                if (varName.includes('_additional_')) {
                    const baseName = varName.replace(/_additional_\d+$/, '');
                    Object.keys(state.formData).forEach(key => {
                        if (key.startsWith(baseName) && key !== field.id) {
                            dependencies.push(state.formData[key]);
                        }
                    });
                } else if (varName !== field.id && varName in state.formData) {
                    dependencies.push(state.formData[varName]);
                }

                // Handle dot notation (e.g., section.field)
                if (varName.includes('.')) {
                    const value = state.formData[varName];
                    if (value !== undefined) {
                        dependencies.push(value);
                    }
                }
            });

            // Add all variable values to dependencies
            dependencies.push(...variableNames.map(name => state.formData[name]).filter(v => v !== undefined));

            // For repeating sections, add all fields in the same instance
            if (isRepeatingField) {
                const [, sectionId, index] = isRepeatingField;
                const prefix = `${sectionId}_${index}_`;

                Object.keys(state.formData).forEach(key => {
                    if (key.startsWith(prefix) && key !== field.id) {
                        dependencies.push(state.formData[key]);
                    }
                });
            }
        }

        // Include the field ID and formula in dependencies
        return [...dependencies, field.id, field.formula];
    }, [state.formData, field.id, field.formula]);


    const value = field._customOnChange
        ? field.defaultValue
        : (state.formData[field.id] !== undefined
            ? state.formData[field.id]
            : field.defaultValue);


// console.log("state.formData", state.formData);
    const error = state.errors[field.id];
    const touched = state.touched[field.id];

    const handleChange = useCallback((newValue: any) => {
        const computedValue = evaluateJavaScriptExpression(field.formula, state.formData);
        if (!computedValue) {
            // Use custom onChange handler if provided (for repeating sections)
            if (field._customOnChange) {
                field._customOnChange(newValue);
            } else {
                updateField(field.id, newValue);
                // Validate the field after updating its value
                validateField(field.id, newValue); // ✅ no setTimeout needed
            }
        } else {
            // updateField(field.id, newValue);
            // validateField(field.id, newValue);
        }
    }, [field.formula, field.id, field._customOnChange, updateField, validateField]);

    const handleBlur = useCallback(() => {
        console.log("[abcd]handleBlur", field.id, field.formula, formulaDependencies, safeFormData);
        validateField(field.id);
    }, [field.id, validateField]);

    const FieldComponent = React.useMemo(() => {
        return fieldRegistry.getComponent(field.type);
    }, [field.type]);

    // Helper to get a field's value, falling back to defaultValue if not present in formData
    function getFieldValue(fieldId: string) {
        // Try formData first
        if (state.formData.hasOwnProperty(fieldId)) {
            return state.formData[fieldId];
        }
        // Fallback to schema defaultValue
        const allFields = schema.sections.flatMap(section => section.fields);
        const field = allFields.find(f => f.id === fieldId);
        if (field && field.defaultValue !== undefined) {
            return field.defaultValue;
        }
        return undefined;
    }

    // Evaluate a JavaScript expression in the context of the form data
    const evaluateJavaScriptExpression = (expression: string, dependencyValues: any): boolean => {
        try {
            // Replace field references with actual values, considering defaultValue
            const processedExpression = expression.replace(/\${([^}]+)}/g, (match, fieldId) => {
                const value = getFieldValue(fieldId);
                return value === undefined ? "null" : JSON.stringify(value);
            }).replace(/([a-zA-Z0-9_]+)\.([a-zA-Z0-9_]+)/g, (match, sectionId, fieldId) => {
                const fullFieldId = `${sectionId}.${fieldId}`;
                const value = dependencyValues ? dependencyValues[fieldId] : getFieldValue(fullFieldId) ?? getFieldValue(fieldId);
                return value === undefined ? "null" : JSON.stringify(value);
            });

            // Evaluate the processed expression
            // eslint-disable-next-line no-new-func
            return new Function(`return ${processedExpression}`)();
        } catch (error) {
            console.error('Error evaluating validateOnlyIf expression:', error, expression);
            return true; // Default to validating if there's an error
        }
    };

// REPEATING_SECTION fields are now handled by the RepeatingSection component in FormRenderer
    if (!FieldComponent) {
        console.warn(`No component registered for field type: ${field.type}`);
        return null;
    }
    return (
        <FieldComponent
            field={field}
            value={value}
            onChange={handleChange}
            onBlur={handleBlur}
            error={error}
            touched={touched}
            id={field.id}
            formValues={state.formData}
            readOnly={!!field.formula}
            name={field.id}
            formView={formView}
        />
    );
};
