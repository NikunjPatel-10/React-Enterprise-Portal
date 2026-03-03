
import React from 'react';
import { FormField } from '../../../utilities/model/form.model';
import { FieldWrapper } from '../../FieldWrapper/FieldWrapper';
import Input from '../../Inputs/Input/Input';
import DateRangePicker from '../../DateRangePicker/DateRangePicker';
import {useForm} from "../../../../store/FormContext.tsx";
import styles from './../../../../pages/ResourceEnrichmentDetails/components/ProfileDetails/ProfileDetails.module.css'
// import styles from "../../../../pages/CustomerDetails/components/ProfileDetails/ProfileDetails.module.css";

interface DateRangeFieldProps {
  field: FormField;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  touched?: boolean;
  formView?: boolean;
}

export const DateRangeField: React.FC<DateRangeFieldProps> = ({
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
      {formView === true ?  (
          <div  className={styles.profileDetailsField}>{value || '-'}</div>
      ) :(<DateRangePicker
          required
          value={value}
          onChange={onChange}
          disabled={disable}
      />)}
    </FieldWrapper>
  );
};


