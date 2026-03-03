
import React, { useState } from 'react';
import './RadioButton.css';

export type RadioButtonProps = {
  label?: string;
  value: string;
  name: string;
  checked?: boolean;
  onChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
};

export const RadioButton: React.FC<RadioButtonProps> = ({
  label,
  value,
  name,
  checked = false,
  onChange,
  disabled = false,
  className = '',
}) => {
  const [isHovered, setIsHovered] = useState<boolean>(false);
  
  const handleChange = (): void => {
    if (!disabled && onChange) {
      onChange(value);
    }
  };
  
  const radioClasses = [
    'radio-button',
    checked ? 'selected' : '',
    isHovered && !checked ? 'hover' : '',
    disabled ? 'disabled' : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <label 
      className={radioClasses}
      onMouseEnter={(): void => setIsHovered(true)}
      onMouseLeave={(): void => setIsHovered(false)}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={handleChange}
        disabled={disabled}
        className="radio-input"
      />
      <span className="radio-circle"></span>
      <span className="radio-label">{label }</span>
    </label>
  );
};

export default RadioButton;