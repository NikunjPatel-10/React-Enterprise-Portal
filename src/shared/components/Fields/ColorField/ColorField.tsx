// src/components/Fields/ColorField/ColorField.tsx
import React, {FC} from 'react';
import {FieldWrapper} from '../../FieldWrapper/FieldWrapper';
import Input from '../../Inputs/Input/Input';
import {useForm} from "../../../../store/FormContext.tsx";
import styles from './../../../../pages/ResourceEnrichmentDetails/components/ProfileDetails/ProfileDetails.module.css'
// import styles from "../../../../pages/CustomerDetails/components/ProfileDetails/ProfileDetails.module.css";

interface ColorFieldProps {
    field: any;
    value: any;
    onChange: (value: any) => void;
    onBlur: () => void;
    error?: string;
    touched?: boolean;
    formView?: boolean;
}

export const ColorField: FC<ColorFieldProps> = ({field, value, onChange, onBlur, error, touched, formView}) => {
    const {evaluateEditability} = useForm();

    const disable = !evaluateEditability(field);
    console.log("disable", disable);
    return (
        <FieldWrapper field={field} error={error} touched={touched} formView={formView}>
            {formView === true ? (
                <div className={styles.profileDetailsField}>{value || '-'}</div>
            ) : (<Input
                type="color"
                disabled={disable}
                value={value || '#000000'}
                onChange={(e) => onChange(e.target.value)}
                onBlur={onBlur}
                errorMessage={error}
            />)}
        </FieldWrapper>
    );
};
