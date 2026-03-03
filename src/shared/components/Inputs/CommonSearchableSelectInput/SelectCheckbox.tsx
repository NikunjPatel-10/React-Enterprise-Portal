import React, { useState } from 'react';
import './UserSearchableSelectInput.css';
import {Checked} from "../../../utilities/assets/shared.assets.ts";

export type SelectCheckboxProps = {
    label?: React.ReactNode | string;
    value: string;
    name: string;
    checked?: boolean;
    onChange?: (value: string, checked: boolean) => void;
    disabled?: boolean;
    className?: string;
    onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
};

export const SelectCheckbox: React.FC<SelectCheckboxProps> = ({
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
        event.stopPropagation();
        if (!disabled && onChange) {
            onChange(value, !checked);
        }
    };

    const handleMouseDown = (event: React.MouseEvent<HTMLLabelElement>): void => {
        event.stopPropagation();
    };

    const classes = [
        'select-checkbox-container',
        checked ? 'is-selected' : '',
        isHovered && !checked ? 'is-hover' : '',
        disabled ? 'is-disabled' : '',
        className,
    ].filter(Boolean).join(' ');

    return (
        <label
            className={classes}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onMouseDown={handleMouseDown}
        >
            <input
                type="checkbox"
                name={name}
                value={value}
                checked={checked}
                onChange={handleChange}
                disabled={disabled}
                className="select-checkbox-input"
                onKeyDown={onKeyDown}
            />
            <div className="select-checkbox-box">
                <img className="select-check-icon" src={Checked} alt="Checked" />
            </div>
            {label && <span className="select-checkbox-label">{label}</span>}
        </label>
    );
};

export default SelectCheckbox;