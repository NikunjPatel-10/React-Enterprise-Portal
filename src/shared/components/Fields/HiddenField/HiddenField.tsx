// src/components/fields/TextField.tsx
import React from 'react';
import {FieldWrapper} from '../../FieldWrapper/FieldWrapper';
import {FormField} from '../../../utilities/model/form.model';
import Input from '../../Inputs/Input/Input';
import {useForm} from "../../../../store/FormContext.tsx";
// import styles from "../../../../pages/CustomerDetails/components/ProfileDetails/ProfileDetails.module.css";
import styles from './../../../../pages/ResourceEnrichmentDetails/components/ProfileDetails/ProfileDetails.module.css'

interface HiddenFieldProps {
    field: FormField;
    value: string;
    onChange: (value: string) => void;
    onBlur: () => void;
    error?: string;
    touched?: boolean;
    formView?: boolean;
}

export const HiddenField: React.FC<HiddenFieldProps> = ({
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
            ) : (<Input type='hidden' disabled={disable} onBlur={onBlur} value={value}
                        errorMessage={error}
                        onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder}/>)}
        </FieldWrapper>
    );
};


