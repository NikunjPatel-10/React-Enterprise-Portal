// src/components/fields/TextareaField.tsx
import React from 'react';
import {FormField} from '../../../utilities/model/form.model';
import {FieldWrapper} from '../../FieldWrapper/FieldWrapper';
import {useForm} from "../../../../store/FormContext.tsx";
import TextArea from "../../Inputs/TextArea/TextArea";
import styles from "../../../../pages/ResourceEnrichmentDetails/components/ProfileDetails/ProfileDetails.module.css";

interface TextareaFieldProps {
    field: FormField;
    value: string;
    onChange: (value: string) => void;
    onBlur: () => void;
    error?: string;
    touched?: boolean;
    formView?: boolean;
}

export const TextareaField: React.FC<TextareaFieldProps> = ({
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
    if (formView === true) {
        // When in form view mode, only show the label and value
        return (
            <FieldWrapper field={field} error={error} touched={touched} formView={formView}>
                <div className={styles.profileDetailsField}>{value || '-'}</div>
            </FieldWrapper>
        );
    }

    const maxLengthValidation = field.validations.find(v => v.type === 'maxLength');

    return (
        <FieldWrapper field={field} error={error} touched={touched} formView={formView}>
            <TextArea disabled={disable} onBlur={onBlur} value={value} onChange={(e) => onChange(e.target.value)}
                      placeholder={field.placeholder}
                      errorMessage={error}
                      maxLength={maxLengthValidation ? maxLengthValidation.value ?? 200 : 200}/>
        </FieldWrapper>
    );
};


