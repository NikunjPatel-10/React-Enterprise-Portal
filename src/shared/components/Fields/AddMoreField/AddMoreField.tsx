// components/fields/AddMoreField.tsx

import React, { useState } from 'react';
import { FormField } from '../../../utilities/model/form.model';
import { useFormContext } from '../../../../store/FormContext';


interface AddMoreFieldProps {
  field: FormField;
  value: any[];
  error?: string;
  onChange: (id: string, value: any) => void;
}

export const AddMoreField: React.FC<AddMoreFieldProps> = ({
  field,
  value = [],
  onChange
}) => {
  const { validateField } = useFormContext();
  const [errors, setErrors] = useState<Record<string, string>[]>([]);

  const handleAddItem = () => {
    const newItem = {};
    // Initialize with default values
    field.fields?.forEach(subField => {
      if (subField.defaultValue !== undefined) {
        newItem[subField.id] = subField.defaultValue;
      }
    });
    
    onChange(field.id, [...value, newItem]);
    setErrors([...errors, {}]);
  };

  const handleRemoveItem = (index: number) => {
    const newValue = [...value];
    newValue.splice(index, 1);
    onChange(field.id, newValue);
    
    const newErrors = [...errors];
    newErrors.splice(index, 1);
    setErrors(newErrors);
  };

  const handleItemChange = (index: number, fieldId: string, fieldValue: any) => {
    const newValue = [...value];
    if (!newValue[index]) {
      newValue[index] = {};
    }
    newValue[index][fieldId] = fieldValue;
    onChange(field.id, newValue);
    
    // Validate field and update errors
    const subField = field.fields?.find(f => f.id === fieldId);
    if (subField) {
      const errorMessage = validateField(subField, fieldValue);
      const newErrors = [...errors];
      if (!newErrors[index]) {
        newErrors[index] = {};
      }
      if (errorMessage) {
        newErrors[index][fieldId] = errorMessage;
      } else {
        delete newErrors[index][fieldId];
      }
      setErrors(newErrors);
    }
  };

  return (
    <div className="add-more-field">
      {field.label && (
        <label className="field-label">
          {field.label}
          {field.validation?.required && <span className="required-mark">*</span>}
        </label>
      )}
      
      {value && value.length > 0 && (
        <div className="items-container">
          {value.map((item, index) => (
            <div key={index} className="repeatable-item">
              <div className="item-header">
                <h4>{field.label} #{index + 1}</h4>
                <button
                  type="button"
                  className="remove-btn"
                  onClick={() => handleRemoveItem(index)}
                >
                  Remove
                </button>
              </div>
              <div className="item-fields">
                {field.fields?.map((subField) => (
                  <FieldRenderer
                    key={subField.id}
                    field={subField}
                    value={item[subField.id]}
                    error={errors[index]?.[subField.id]}
                    onChange={(fieldId, value) => 
                      handleItemChange(index, fieldId, value)
                    }
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      
      <button
        type="button"
        className="add-btn"
        onClick={handleAddItem}
      >
        Add {field.label}
      </button>
      
      {field.helpText && <div className="help-text">{field.helpText}</div>}
    </div>
  );
};


