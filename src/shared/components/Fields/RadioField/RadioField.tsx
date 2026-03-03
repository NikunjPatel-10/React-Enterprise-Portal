// src/components/fields/RadioField.tsx
import React from 'react';
import {FormField} from '../../../utilities/model/form.model';
import {FieldWrapper} from '../../FieldWrapper/FieldWrapper';
import RadioButton from '../../RadioButton/RadioButton';
import {useForm} from "../../../../store/FormContext.tsx";
import styles from './../../../../pages/ResourceEnrichmentDetails/components/ProfileDetails/ProfileDetails.module.css'
// import styles from "../../../../pages/CustomerDetails/components/ProfileDetails/ProfileDetails.module.css";

interface RadioFieldProps {
    field: FormField;
    value: string;
    onChange: (value: string) => void;
    onBlur: () => void;
    error?: string;
    touched?: boolean;
    formView?: boolean;
}

export const RadioField: React.FC<RadioFieldProps> = ({
                                                          field,
                                                          value,
                                                          onChange,
                                                          onBlur,
                                                          error,
                                                          touched,
                                                          formView,
                                                      }) => {
    const {evaluateEditability} = useForm();

    const disable = !evaluateEditability(field);
    console.log("disable", disable);
    return (
        <FieldWrapper field={field} error={error} touched={touched}  formView={formView}>
            {formView === true ? (
                <div className={styles.profileDetailsField}>{value || '-'}</div>
            ) : (<div className="radio-group">
                {(field.options.length > 0 ? field.options : field.dataSource?.data)?.map((option) => (
                    <div key={option.value} className="radio-option">
                        <RadioButton value={option.value} label={option.label} name={field.id}
                                     checked={value === option.value}
                                     onChange={() => onChange(option.value)} disabled={field.disabled || disable}/>
                    </div>
                ))}
            </div>)}
        </FieldWrapper>
    );
};


