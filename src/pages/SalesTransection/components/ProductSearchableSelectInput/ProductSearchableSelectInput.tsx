import React, { useState, useMemo, useRef, useEffect } from 'react';
import './ProductSearchableSelectInput.css';
import { createPortal } from 'react-dom';

interface Option {
  label: string | React.ReactNode;
  value: string;
  [key: string]: any; // Allow additional properties
}

interface ProductSearchableSelectProps {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  errorMessage?: string;
  disabled?: boolean;
  label?: string;
  required?: boolean;
  displayKey?: string; // Key to use for display
  onCreateNew?: () => void; // Callback for creating new product
}

const ProductSearchableSelectInput: React.FC<ProductSearchableSelectProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select...',
  errorMessage,
  disabled,
  label,
  required = false,
  displayKey,
  onCreateNew,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const selectRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

 
  // Function to extract text for search filtering
  const getLabelText = (option: Option): string => {
    // Prioritize displayKey if provided and exists
    if (displayKey && option[displayKey]) {
      return String(option[displayKey]).toLowerCase();
    }
    // Fallback to label if it's a string
    if (typeof option.label === 'string') {
      return option.label.toLowerCase();
    }
    // Fallback for React node: extract text content
    if (React.isValidElement(option.label)) {
      const extractText = (node: React.ReactNode): string => {
        if (typeof node === 'string') return node;
        if (typeof node === 'number') return node.toString();
        if (React.isValidElement(node)) {
          return React.Children.toArray(node.props.children)
            .map((child) => extractText(child))
            .join(' ');
        }
        return '';
      };
      return extractText(option.label).toLowerCase();
    }
    return '';
  };
const filteredOptions = useMemo(() => {
    return options.filter((opt) =>
      getLabelText(opt).includes(search.toLowerCase())
    );
  }, [search, options, displayKey]);

  // Calculate dropdown position
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });

  useEffect(() => {
    if (isOpen && selectRef.current) {
      const rect = selectRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX - 10,
        width: rect.width,
      });
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        selectRef.current &&
        !selectRef.current.contains(event.target as Node) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearch('');
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const selectedOption = options.find((opt) => opt.value === value);

  // Determine display value based on displayKey or fall back to label
  const getDisplayValue = () => {
    if (!selectedOption) return placeholder;
    if (displayKey && selectedOption[displayKey]) {
      return String(selectedOption[displayKey]);
    }
    return typeof selectedOption.label === 'string'
      ? selectedOption.label
      : placeholder;
  };

  return (
    <div className={`select-input-wrapper ${disabled ? 'disabled' : ''}`}>
      {label && (
        <label className="select-input-label">
          {label} {required && <span className="select-required">*</span>}
        </label>
      )}
      <div
        ref={selectRef}
        className="select-input-container"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        tabIndex={0}
      >
        {isOpen ? (
          <input
            ref={inputRef}
            type="text"
            className="select-search-input"
            placeholder={getDisplayValue()}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <div className="select-input-value">
            {getDisplayValue()}
          </div>
        )}
        <img
          src="../../../../src/assets/arrow-down.png"
          alt="dropdown"
          className="select-dropdown-icon"
        />
      </div>

      {isOpen && !disabled && (
        <div
          ref={dropdownRef}
          className="select-dropdown"
          style={{
            zIndex: 9999,
          }}
        >
          <ul>
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <li
                  key={option.value}
                  className={`select-option ${value === option.value ? 'selected' : ''}`}
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                    setSearch('');
                  }}
                >
                  {option.label}
                </li>
              ))
            ) : (
              <li className=" no-results">
                {onCreateNew && (
                  <button
                    className="create-new-button"
                    onClick={() => {
                      onCreateNew();
                      setIsOpen(false);
                      setSearch('');
                    }}
                  >
                    Create New Product
                  </button>
                )}
              </li>
            )}
          </ul>
        </div>
      )}

      {errorMessage && <p className="select-input-error">{errorMessage}</p>}
    </div>
  );
};

export default ProductSearchableSelectInput;