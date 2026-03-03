// src/components/Fields/RangeField/RangeField.tsx
import React from 'react';
import {FieldWrapper} from '../../FieldWrapper/FieldWrapper';
import {FormField} from '../../../utilities/model/form.model';
import Input from '../../Inputs/Input/Input';
import {useForm} from "../../../../store/FormContext.tsx";
import styles from './../../../../pages/ResourceEnrichmentDetails/components/ProfileDetails/ProfileDetails.module.css'
// import styles from "../../../../pages/CustomerDetails/components/ProfileDetails/ProfileDetails.module.css";

interface RangeFieldProps {
    field: FormField;
    value: number;
    onChange: (value: number) => void;
    onBlur: () => void;
    error?: string;
    touched?: boolean;
    formView?: boolean;
}

export const RangeField: React.FC<RangeFieldProps> = ({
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
                type="range"
                value={value}
                errorMessage={error}
                disabled={disable}
                onChange={(e) => onChange(Number(e.target.value))}
                onBlur={onBlur}
                min={field.validation?.min}
                max={field.validation?.max}
                // step={field.validation?.step || 1}
            />)}
        </FieldWrapper>
    );
};
