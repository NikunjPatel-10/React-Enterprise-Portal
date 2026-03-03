// components/Fields/TimeRangeField/TimeRangeField.tsx
import React from 'react';
import { FormField } from '../../../utilities/model/form.model';
import { FieldWrapper } from '../../FieldWrapper/FieldWrapper';
import TimeRangePicker from '../../TimeRangePicker/TimeRangePicker';
import styles from './../../../../pages/ResourceEnrichmentDetails/components/ProfileDetails/ProfileDetails.module.css'
// import styles from "../../../../pages/CustomerDetails/components/ProfileDetails/ProfileDetails.module.css";

interface TimeRangeFieldProps {
  field: FormField;
  value: { start: string; end: string };
  error?: string;
  onChange: (value: { start: string; end: string }) => void;
  formView?: boolean;
}

export const TimeRangeField: React.FC<TimeRangeFieldProps> = ({ field, value = { start: '', end: '' }, error, onChange,formView }) => {
  const handleStartChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...value, start: e.target.value });
  };

  const handleEndChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...value, end: e.target.value });
  };

  return (
    <div className="time-range-field">
      <FieldWrapper field={field} error={error} formView={formView} >
        {formView === true ?  (
            <div  className={styles.profileDetailsField}>{value ?? '-'}</div>
        ) :(<TimeRangePicker/>)}
    </FieldWrapper>
    </div>
  );
};
