import React, { useState, useMemo, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import './SearchableSelectInput.css';
import { ArrowDown, DropdownSearchIcon, SearchIcon } from '../../../utilities/assets/shared.assets';

interface Option {
  label: string;
  value: string;
}
interface SearchableSelectProps {
  options: Option[];
  name: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  onSearch?: (searchTerm: string) => void;
  placeholder?: string;
  errorMessage?: string;
  disabled?: boolean | any;
  label?: string;
  required?: boolean;
  isDynamicFormField?: boolean;
}
export interface SelectInputRef {
  focus: () => void;
}

const SearchableSelectInput = forwardRef<SelectInputRef, SearchableSelectProps>(({
  options,
  value,
  name,
  onChange,
  onSearch,
  placeholder = 'Select...',
  errorMessage,
  disabled,
  label,
  onBlur,
  required = false,
  isDynamicFormField,
  ...rest
}, ref) => {
  const FOOTER_HEIGHT = isDynamicFormField ? 110 : 80;
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [focusedOptionIndex, setFocusedOptionIndex] = useState(-1);
  const [direction, setDirection] = useState<"up" | "down">("down");
  const selectRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<(HTMLLIElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);


  const filteredOptions = useMemo(() => {
    return options.filter((opt) =>
      opt.label.toLowerCase().includes(search.toLowerCase())
  );
}, [search, options]);

  // Expose focus() method to parent via ref
  useImperativeHandle(ref, () => ({
    focus: () => {
      containerRef.current?.focus();
    }
  }));

  // NEW: Clear value if it's not in the current options
useEffect(() => {
  // Only clear if options are loaded and value is invalid
  if (value && value.toString().trim() !== '' && options.length > 0 && !options.some((opt) => String(opt.value) === String(value))) {
    onChange('');
  }
}, [options]);


  useEffect(() => {
    if (isOpen && selectRef.current) {
      if (inputRef.current) {
        inputRef.current.focus();
      }
      setFocusedOptionIndex(-1);
    }
  }, [isOpen, direction]);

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
        setFocusedOptionIndex(-1);
      }
    };

    const handleFocusOut = (event: FocusEvent) => {
      if (
        selectRef.current &&
        !selectRef.current.contains(event.relatedTarget as Node) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(event.relatedTarget as Node)
      ) {
        setIsOpen(false);
        setSearch('');
        setFocusedOptionIndex(-1);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      selectRef.current?.addEventListener('focusout', handleFocusOut);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      selectRef.current?.removeEventListener('focusout', handleFocusOut);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const toggleDropdown = () => {
    if (disabled) return;

    if (!isOpen && selectRef.current) {
      const temp = document.createElement("ul");
      temp.style.position = "absolute";
      temp.style.visibility = "hidden";
      temp.style.pointerEvents = "none";
      temp.className = "select-dropdown";
      temp.innerHTML = filteredOptions
        .map((o) => `<li class="select-option">${o.label}</li>`)
        .join("");
      document.body.appendChild(temp);

      const dropdownHeight = temp.offsetHeight || 200;
      document.body.removeChild(temp);
      const rect = selectRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;

      if (spaceBelow < dropdownHeight + FOOTER_HEIGHT && spaceAbove > spaceBelow) {
        setDirection("up");
      } else {
        setDirection("down");
      }
    }

    setIsOpen((prev) => !prev);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!isOpen) {
        toggleDropdown();
      } else if (focusedOptionIndex >= 0) {
        const selectedOption = filteredOptions[focusedOptionIndex];
        onChange(selectedOption.value);
        setIsOpen(false);
        setSearch('');
        setFocusedOptionIndex(-1);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        toggleDropdown();
      } else {
        setFocusedOptionIndex((prev) =>
          prev < filteredOptions.length - 1 ? prev + 1 : prev
        );
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        toggleDropdown();
      } else {
        setFocusedOptionIndex((prev) => (prev > 0 ? prev - 1 : 0));
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setSearch('');
      setFocusedOptionIndex(-1);
    } else if (e.key === 'Tab' && isOpen) {
      setIsOpen(false);
      setSearch('');
      setFocusedOptionIndex(-1);
    }
  };

  const handleOptionKeyDown = (
    e: React.KeyboardEvent<HTMLLIElement>,
    option: Option,
    index: number
  ) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onChange(option.value);
      setIsOpen(false);
      setSearch('');
      setFocusedOptionIndex(-1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIndex = index < filteredOptions.length - 1 ? index + 1 : index;
      setFocusedOptionIndex(nextIndex);
      optionRefs.current[nextIndex]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIndex = index > 0 ? index - 1 : 0;
      setFocusedOptionIndex(prevIndex);
      optionRefs.current[prevIndex]?.focus();
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setSearch('');
      setFocusedOptionIndex(-1);
      inputRef.current?.focus();
    }
  };

  const selectedOption = options.find((opt) => String(opt.value) === String(value));

  const stripHTML = (html?: string) => {
    if (!html) return "";
    const doc = new DOMParser().parseFromString(html, "text/html");
    return doc.body.textContent || "";
  };
  

  return (
    <div ref={selectRef} className={`select-input-wrapper ${disabled ? 'disabled' : ''}`}>
      {label && (
        <label className="text-input-label">
          {label} {required && <span className="select-required">*</span>}
        </label>
      )}
      <div style={{ position: "relative" }}>
        <div
          ref={containerRef}
          className={`searchable-select-input-container
            ${isFocused ? "select-focused" : ""}
            ${errorMessage ? "select-error" : ""}`}
            onClick={toggleDropdown}
            onFocus={() => {
              setIsFocused(true);
          
            }}
            onBlur={() => setIsFocused(false)}
              data-field={name}
            onKeyDown={handleKeyDown}
            tabIndex={0}
            role="combobox"
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            aria-controls="select-dropdown"
        >
          {isOpen ? (
            <input
              ref={inputRef}
              type="text"

              className="select-search-input"
              placeholder={
                selectedOption?.label
                  ? stripHTML(selectedOption.label)
                  : placeholder
              }
              
              value={search}
              onChange={(e) => {
                const newSearchTerm = e.target.value;
                setSearch(newSearchTerm);
                if (onSearch) {
                  onSearch(newSearchTerm);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setFocusedOptionIndex(0);
                  optionRefs.current[0]?.focus();
                } else if (e.key === 'Escape') {
                  setIsOpen(false);
                  setSearch('');
                  setFocusedOptionIndex(-1);
                }
              }}
              {...rest}
            />
          ) : (

            !isOpen ? (
              <div className="select-input-value">
                {selectedOption ? (
                  <span className="selected-label">
                    {stripHTML(selectedOption.label)}
                  </span>
                ) : (
                  <span className="placeholder-text">{placeholder}</span>
                )}
              </div>
            ) : (
              <input
                ref={inputRef}
                type="text"
                className="select-search-input"
                placeholder={placeholder}
                value={stripHTML(search)}
                onChange={(e) => {
                  const newSearchTerm = e.target.value;
                  setSearch(selectedOption ? stripHTML(selectedOption.label) : "");
                  if (onSearch) {
                    onSearch(newSearchTerm);
                  }
                }}
              />
            )

          )}
          <img
            src={SearchIcon}
            alt="dropdown"
            className="searchable-select-dropdown-icon"
            onClick={toggleDropdown}
          />




        </div>
        {isOpen && !disabled && (
          <div
            ref={dropdownRef}
            className={`select-dropdown ${direction === "up" ? "dropdown-up" : "dropdown-down"}`}
            id="select-dropdown"
            style={{ zIndex: 9999 }}
          >
            <ul role="listbox">
              {filteredOptions.map((option, index) => (
                <li
                  key={option.value}
                  ref={(el) => (optionRefs.current[index] = el)}
                  className={`select-option ${value === option.value ? 'selected' : ''
                    } ${focusedOptionIndex === index ? 'focused' : ''} ${option.disabled ? 'disabled-option' : ''
                    }`}
                  role="option"
                  aria-selected={value === option.value}
                  aria-disabled={option.disabled}
                  tabIndex={option.disabled ? -1 : 0}
                  onClick={() => {
                    if (!option.disabled) {
                      onChange(option.value);
                      setIsOpen(false);
                      setSearch('');
                      setFocusedOptionIndex(-1);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (option.disabled) return;
                    handleOptionKeyDown(e, option, index);
                  }}
                  style={{
                    opacity: option.disabled ? 0.5 : 1,
                    cursor: option.disabled ? 'not-allowed' : 'pointer',
                    backgroundColor: option.disabled ? '#f9f9f9' : 'inherit'
                  }}
                >
                  <span
                    className="option-label"
                    dangerouslySetInnerHTML={{ __html: option.label }}
                  ></span>
                  {option.disabled && (
                    <span style={{ marginLeft: '8px', color: '#999', fontSize: '12px' }}>
                    </span>
                  )}
                  {value === option.value && !option.disabled && (
                    <span className="select-checkmark">✔</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {errorMessage && (
        <p className="text-input-error">{errorMessage}</p>
      )}
    </div>
  );
});

export default SearchableSelectInput;