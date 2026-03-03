import React, { useState, useRef, useEffect, useMemo } from 'react';
import './AddressSelectInput.css';
import { STRINGS } from '../../../../core/utilities/constants/strings';

interface DeliveryAddress {
  addressName: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  registeredAddress: string;
  [key: string]: any;
}

interface AddressSelectInputProps {
  options: DeliveryAddress[];
  value?: string; // optional - if provided (e.g. editing), use this
  onChange: (value: string) => void;
  placeholder?: string;
  errorMessage?: string;
  disabled?: boolean;
  label?: string;
  required?: boolean;
  onAddNew?: () => void;
  valueKey?: string; // default: 'addressName'
}

const AddressSelectInput: React.FC<AddressSelectInputProps> = ({
  options,
  value: controlledValue,
  onChange,
  placeholder = 'Select an address...',
  errorMessage,
  disabled = false,
  label,
  required = false,
  onAddNew,
  valueKey = 'addressName',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Determine the effective value:
  // - If controlledValue is provided → use it (editing case)
  // - If not → use the first address's value (new case)
  const effectiveValue = useMemo(() => {
    if (controlledValue && controlledValue !== '') {
      return controlledValue;
    }
    // If list is not empty, select first address
    return options.length > 0 ? options[0][valueKey] : '';
  }, [controlledValue, options, valueKey]);

  // Sync with parent when effectiveValue changes (only if it's different from controlledValue)
  useEffect(() => {
    if (effectiveValue !== controlledValue) {
      onChange(effectiveValue);
    }
  }, [effectiveValue, controlledValue, onChange]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        selectRef.current &&
        !selectRef.current.contains(event.target as Node) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const selectedAddress = options.find((opt) => opt[valueKey] === effectiveValue);

  // Display for closed state
  const getSelectedDisplay = () => {
    if (!selectedAddress) return placeholder;

    return (
      <div className="address-display-selected">
        <div className="address-name">{selectedAddress.addressName}</div>
        <div className="address-line">
          {selectedAddress.registeredAddress.slice(0, 50)}
          {selectedAddress.registeredAddress.length > 50 && '...'}
        </div>
        <div className="address-location">
          {selectedAddress.city}, {selectedAddress.state} {selectedAddress.zipCode} , {selectedAddress.country}
        </div>
      </div>
    );
  };

  const renderAddressItem = (address: DeliveryAddress) => (
    <div className="address-item">
      <div className="address-name">{address.addressName}</div>
      <div className="address-full">{address.registeredAddress}</div>
      <div className="address-location">
        {address.city}, {address.state}, {address.country} - {address.zipCode}
      </div>
    </div>
  );

  return (
    <div className={`address-select-wrapper ${disabled ? 'disabled' : ''}`}>
      {label && (
        <label className="address-select-label">
          {label} {required && <span className="select-required">*</span>} :
        </label>
      )}

      <div
        ref={selectRef}
        className="address-select-container"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        tabIndex={0}
      >
        <div className="address-select-value">
          {getSelectedDisplay()}
        </div>
      { !disabled && <img
          src="../../../../src/assets/arrow-down.png"
          alt="dropdown"
          className="address-dropdown-icon"
        />}
      </div>

      {isOpen && !disabled && (
        <div ref={dropdownRef} className="address-dropdown">
          <ul>
            {options.length > 0 ? (
              options.map((address) => (
                <li
                  key={address[valueKey]}
                  className={`address-option ${effectiveValue === address[valueKey] ? 'selected' : ''}`}
                  onClick={() => {
                    onChange(address[valueKey]);
                    setIsOpen(false);
                  }}
                >
                  {renderAddressItem(address)}
                </li>
              ))
            ) : (
              <li className="address-no-options">{STRINGS.NO_ADDRESS_FOUND}</li>
            )}

            {onAddNew && (
              <li className="address-add-new-item">
                <button
                  className="address-add-new-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddNew();
                    setIsOpen(false);
                  }}
                >
                 {STRINGS.ADD_NEW_ADDRESS}
                </button>
              </li>
            )}
          </ul>
        </div>
      )}

      {errorMessage && <p className="address-select-error">{errorMessage}</p>}
    </div>
  );
};

export default AddressSelectInput;