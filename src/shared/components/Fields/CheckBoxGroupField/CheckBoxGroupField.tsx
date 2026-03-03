
import React from 'react';
import { FormField } from '../../../utilities/model/form.model';
import {FieldWrapper} from "../../FieldWrapper/FieldWrapper.tsx";
import {useForm} from "../../../../store/FormContext.tsx";

interface CheckboxGroupFieldProps {
  field: FormField;
  value: string[];
  error?: string;
  onChange: (value: string[]) => void;
  formView?: boolean;
}

export const CheckboxGroupField: React.FC<CheckboxGroupFieldProps> = ({ field, value = [], error, onChange ,formView}) => {
  const handleToggle = (optionValue: string) => {
    const updatedValue = value.includes(optionValue)
      ? value.filter(val => val !== optionValue)
      : [...value, optionValue];
    onChange(updatedValue);
  };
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
  const {evaluateEditability} = useForm();

  const disable = !evaluateEditability(field);
  console.log("disable", disable);
  return (
    <div className="checkbox-group-field">
      <label className="field-label">{field.label}</label>
      {field.options?.map(option => (
        <label key={option.value}>
          <input
              disabled={disable}
            type="checkbox"
            checked={value.includes(option.value)}
            onChange={() => handleToggle(option.value)}
          />
          {option.label}
        </label>
      ))}
      {error && <p className="text-input-error">{error}</p>}
    </div>
  );
};
