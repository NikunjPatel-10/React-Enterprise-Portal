// src/components/Fields/PasswordField/PasswordField.tsx
import React from 'react';
import {FieldWrapper} from '../../FieldWrapper/FieldWrapper';
import {FormField} from '../../../utilities/model/form.model';
import Input from '../../Inputs/Input/Input';
import {useForm} from "../../../../store/FormContext.tsx";
import styles from './../../../../pages/ResourceEnrichmentDetails/components/ProfileDetails/ProfileDetails.module.css'
// import styles from "../../../../pages/CustomerDetails/components/ProfileDetails/ProfileDetails.module.css";

interface PasswordFieldProps {
    field: FormField;
    value: string;
    onChange: (value: string) => void;
    onBlur: () => void;
    error?: string;
    touched?: boolean;
    formView?: boolean;
}

export const PasswordField: React.FC<PasswordFieldProps> = ({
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
        <FieldWrapper field={field} error={error} touched={touched} formView={formView}>
            {formView === true ? (
                <div className={styles.profileDetailsField}>{value || '-'}</div>
            ) : (<Input
                type="password"
                onBlur={onBlur}
                disabled={disable}
                errorMessage={error}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={field.placeholder}
            />)}
        </FieldWrapper>
    );
};
