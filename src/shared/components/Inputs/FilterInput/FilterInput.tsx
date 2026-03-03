import React, { forwardRef, InputHTMLAttributes, ReactNode, useState, useEffect } from 'react';
import './FilterInput.css';
import Tooltip from '../../Tooltip/Tooltip';

interface TextinputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  labelIcon?: React.ReactNode;
  toolTipText?: string;
  errorMessage?: string;
  icon?: ReactNode;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url';
}

const FilterInput = forwardRef<HTMLInputElement, TextinputProps>(
  ({ label,labelIcon,toolTipText, errorMessage, icon, disabled, required, value, type = 'text', onFocus, onBlur, ...rest }, ref) => {
    const [isFocused, setIsFocused] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    const hasError = !!errorMessage;
    const hasValue = value !== '' && value !== undefined && value !== null;

    useEffect(() => {
      if (disabled) {
        setIsFocused(false);
        setIsHovered(false);
      }
    }, [disabled]);


    return (
      <div className={`text-Filter-input-wrapper ${disabled ? 'disabled' : ''}`}>
         {label && (
          <label className="text-Filter-input-label">
            {label} {required && <span className="required">*</span>}
            {labelIcon &&
              (toolTipText ? (
                <Tooltip content={toolTipText} position="top">
                  <span className="label-icon">{labelIcon}</span>
                </Tooltip>
              ) : (
                <span className="label-icon">{labelIcon}</span>
              ))}
          </label>
        )}

        <div
          className={`text-Filter-input-container
            ${hasValue ? 'filled' : ''}
            ${isFocused ? 'focused' : ''}
            ${isHovered ? 'hovered' : ''}
            ${hasError ? 'error' : ''}`}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <input
            ref={ref}
            type={type}
            className="text-Filter-input"
            disabled={disabled}
            onFocus={(e) => {
              setIsFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              onBlur?.(e);
            }}
            value={value}
            {...rest}
          />
          {icon && <span className="text-field-icon">{icon}</span>}
        </div>
        {hasError && <p className="text-Filter-Filter-input-error">{errorMessage}</p>}
      </div>
    );
  }
);

export default FilterInput;
