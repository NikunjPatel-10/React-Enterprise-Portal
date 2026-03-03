

import React from 'react';
import { FormField } from '../../../utilities/model/form.model';

interface AddressFieldProps {
  field: FormField;
  value: {
    street?: string;
    street2?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
  error?: string;
  onChange: (id: string, value: any) => void;
}

export const AddressField: React.FC<AddressFieldProps> = ({
  field,
  value = {},
  onChange
}) => {
  const handleAddressChange = (addressPart: string, partValue: string) => {
    const updatedAddress = { ...value, [addressPart]: partValue };
    onChange(field.id, updatedAddress);
  };

  return (
    <div className="field-wrapper address-field">
      {field.label && (
        <label className="field-label">
          {field.label}
          {field.validation?.required && <span className="required-mark">*</span>}
        </label>
      )}
      <div className="address-components">
        <div className="address-component">
          <label htmlFor={`${field.id}-street`} className="component-label">
            Street Address
          </label>
          <input
            id={`${field.id}-street`}
            type="text"
            value={value.street || ''}
            onChange={(e) => handleAddressChange('street', e.target.value)}
            className="text-input"
          />
        </div>
        
        <div className="address-component">
          <label htmlFor={`${field.id}-street2`} className="component-label">
            Apt, Suite, etc. (optional)
          </label>
          <input
            id={`${field.id}-street2`}
            type="text"
            value={value.street2 || ''}
            onChange={(e) => handleAddressChange('street2', e.target.value)}
            className="text-input"
          />
        </div>
        
        <div className="address-row">
          <div className="address-component">
            <label htmlFor={`${field.id}-city`} className="component-label">
              City
            </label>
            <input
              id={`${field.id}-city`}
              type="text"
              value={value.city || ''}
              onChange={(e) => handleAddressChange('city', e.target.value)}
              className="text-input"
            />
          </div>
          
          <div className="address-component">
            <label htmlFor={`${field.id}-state`} className="component-label">
              State / Province
            </label>
            <input
              id={`${field.id}-state`}
              type="text"
              value={value.state || ''}
              onChange={(e) => handleAddressChange('state', e.target.value)}
              className="text-input"
            />
          </div>
          
          <div className="address-component">
            <label htmlFor={`${field.id}-zipCode`} className="component-label">
              ZIP / Postal Code
            </label>
            <input
              id={`${field.id}-zipCode`}
              type="text"
              value={value.zipCode || ''}
              onChange={(e) => handleAddressChange('zipCode', e.target.value)}
              className="text-input"
            />
          </div>
        </div>
        
        <div className="address-component">
          <label htmlFor={`${field.id}-country`} className="component-label">
            Country
          </label>
          <input
            id={`${field.id}-country`}
            type="text"
            value={value.country || ''}
            onChange={(e) => handleAddressChange('country', e.target.value)}
            className="text-input"
          />
        </div>
      </div>
      
      {field.helpText && <div className="help-text">{field.helpText}</div>}
    </div>
  );
};


