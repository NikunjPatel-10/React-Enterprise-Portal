import React from 'react';
import {FormField} from '../../../utilities/model/form.model';
import CheckboxButton from '../../CheckBox/CheckBox';
import {FieldWrapper} from '../../FieldWrapper/FieldWrapper';
// import styles from "../../../../pages/CustomerDetails/components/ProfileDetails/ProfileDetails.module.css";
import styles from './../../../../pages/ResourceEnrichmentDetails/components/ProfileDetails/ProfileDetails.module.css'

interface CheckboxFieldProps {
    field: FormField;
    value: string[]; // Change to string[] to support multiple selections
    onChange: (value: string[]) => void; // Update to handle string[]
    onBlur: () => void;
    error?: string;
    touched?: boolean;
    formView?: boolean;
}

export const CheckboxField: React.FC<CheckboxFieldProps> = ({
                                                                field,
                                                                value = [], // Default to empty array
                                                                onChange,
                                                                onBlur,
                                                                error,
                                                                touched,
                                                                formView,
                                                            }) => {


    // Handle checkbox change for a specific option
    const handleCheckboxChange = (optionValue: string, checked: boolean) => {
        let updatedValues: string[];
        if (checked) {
            // Add the option value to the array
            updatedValues = [...value, optionValue];
        } else {
            // Remove the option value from the array
            updatedValues = value.filter((val) => val !== optionValue);
        }
        onChange(updatedValues);
    };

    return (
        <FieldWrapper field={field} error={error} touched={touched}  formView={formView}>
            {formView === true ? (
                <div className={styles.profileDetailsField}>{value || '-'}</div>
            ) : (<div className={`checkbox-wrapper ${error && touched ? 'error' : ''}`}>
                <label className="group-label">
                    {field.label}
                    {field.validation?.required && <span className="required-indicator">*</span>}
                </label>
                <div className="checkbox-control">
                    {field.options?.map((option) => (
                        <div key={option.value} className="checkbox-option">
                            <CheckboxButton
                                value={option.value}
                                name={field.name}
                                checked={value.includes(option.value)} // Check if option is selected
                                onChange={(_, checked) => handleCheckboxChange(option.value, checked)}
                                disabled={field.disabled}
                                label={option.label} // Use option label
                            />
                        </div>
                    ))}

                </div>
                {field.helpText && <div className="field-help-text">{field.helpText}</div>}
                {error && touched && <div className="text-input-error">{error}</div>}
            </div>)}
        </FieldWrapper>
    );
};