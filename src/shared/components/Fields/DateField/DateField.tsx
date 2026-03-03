
import React from 'react';
import {FormField} from '../../../utilities/model/form.model';
import {FieldWrapper} from '../../FieldWrapper/FieldWrapper';
import Input from '../../Inputs/Input/Input';
import {useForm} from "../../../../store/FormContext.tsx";
// import styles from "../../../../pages/CustomerDetails/components/ProfileDetails/ProfileDetails.module.css";
import styles from './../../../../pages/ResourceEnrichmentDetails/components/ProfileDetails/ProfileDetails.module.css'
import moment from "moment/moment";

interface DateFieldProps {
    field: FormField;
    value: string;
    onChange: (value: string) => void;
    onBlur: () => void;
    error?: string;
    touched?: boolean;
    formView?: boolean;
}

export const DateField: React.FC<DateFieldProps> = ({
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
    const checkFutureDate = (e: any) => {
        // Prevent future dates on change
        const selectedDate = new Date(e.target.value);
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Reset time part for accurate date comparison

        if (selectedDate <= today) {
            onChange(e.target.value);
        } else {
            // If future date, either keep the previous value or set to today
            onChange(value || today.toISOString().split('T')[0]);
        }
    }
    return (
        <FieldWrapper field={field} error={error} touched={touched} formView={formView}>
            {formView === true ? (
                <div className={styles.profileDetailsField}>{value ?moment(value).format("DD MMM YYYY") : '-'}</div>
            ) : (<Input type='date' disabled={disable} onBlur={onBlur} value={value}
                        onChange={(e) => {
                            checkFutureDate(e);
                        }}
                        errorMessage={error}
                        placeholder={field.placeholder}/>)}
        </FieldWrapper>
    );
};
