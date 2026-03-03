

import React, { useState } from 'react';
import './CheckBox.css';
import { Checked } from '../../utilities/assets/shared.assets';

export type CheckboxButtonProps = {
  label?: React.ReactNode | string;
  value: string;
  name: string;
  checked?: boolean;
  onChange?: (value: string, checked: boolean) => void;
  disabled?: boolean;
  className?: string;
   onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
};

export const CheckboxButton: React.FC<CheckboxButtonProps> = ({
  label,
  value,
  name,
  checked = false,
  onChange,
  disabled = false,
  className = '',
  onKeyDown
}) => {
  const [isHovered, setIsHovered] = useState<boolean>(false);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    event.stopPropagation(); // Stop change event propagation
    if (!disabled && onChange) {
      onChange(value, !checked);
    }
  };

  const handleMouseDown = (event: React.MouseEvent<HTMLLabelElement>): void => {
    event.stopPropagation(); // Stop mousedown event propagation
  };

  const classes = [
    'checkbox-button',
    checked ? 'selected' : '',
    isHovered && !checked ? 'hover' : '',
    disabled ? 'disabled' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <label
      className={classes}
      onMouseEnter={(): void => setIsHovered(true)}
      onMouseLeave={(): void => setIsHovered(false)}
      onMouseDown={handleMouseDown} // Add mousedown handler
    >
      <input
        type="checkbox"
        name={name}
        value={value}
        checked={checked}
        onChange={handleChange}
        disabled={disabled}
        className="checkbox-input"
        onKeyDown={onKeyDown}
      />
      <div className="checkbox-box">
        <img className="check-icon" src={Checked} alt="Checked" />
      </div>
      {label && <span className="checkbox-label">{label}</span>}
    </label>
  );
};

export default CheckboxButton;