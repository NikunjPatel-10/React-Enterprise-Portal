// components/Fields/RadioGroupField/RadioGroupField.tsx
import React from 'react';
import { FormField } from '../../../utilities/model/form.model';
import {useForm} from "../../../../store/FormContext.tsx";
import {FieldWrapper} from "../../FieldWrapper/FieldWrapper.tsx";

interface RadioGroupFieldProps {
  field: FormField;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  formView?: boolean;
}

export const RadioGroupField: React.FC<RadioGroupFieldProps> = ({ field, value, error, onChange,formView }) => {
  const {evaluateEditability} = useForm();

  const disable = !evaluateEditability(field);
  console.log("disable", disable);
  if (formView === true) {
    // When in form view mode, only show the label and value
    return (
        <FieldWrapper field={field} error={error} formView={formView}>
          <div className="form-view-only">
            {field.options.find(option => option.value === value)?.label || value || ''}
          </div>
        </FieldWrapper>
    );
  }
  return (
    <div className="radio-group-field">
      <label className="field-label">{field.label}</label>
      {field.options?.map(option => (
        <label key={option.value}>
          <input
            type="radio"
            name={field.id}
            disabled={disable}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          {option.label}
        </label>
      ))}
      {error && <div className="field-error">{error}</div>}
    </div>
  );
};
