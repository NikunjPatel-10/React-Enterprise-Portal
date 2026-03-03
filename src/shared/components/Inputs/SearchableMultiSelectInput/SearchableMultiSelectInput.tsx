import React, { useState, useMemo, useRef, useEffect, forwardRef, useImperativeHandle } from "react";
import "./SearchableMutiSelectInput.css";
import { ArrowDown, DropdownSearchIcon, SearchIcon } from "../../../utilities/assets/shared.assets";

interface Option {
  label: string;
  value: string;
}

interface SearchableMultiSelectProps {
  options: Option[];
  value: string[];
  name: string;
  onChange: (value: string[]) => void;
  label?: string;
  placeholder?: string;
  errorMessage?: string;
  required?: boolean;
  disabled?: boolean;
  showSelectedAsDisabled?: boolean;
  allSelectedValues?: string[];
  isDynamicFormField?: boolean;
  title?: string;
  ref: any
}
export interface SearchableMultiSelectInputRef {
  focus: () => void;
}

const SearchableMultiSelectInput = forwardRef<SearchableMultiSelectInputRef, SearchableMultiSelectProps>(({
  options,
  value = [],
  onChange,
  label,
  placeholder = "Select...",
  errorMessage,
  required,
  disabled,
  showSelectedAsDisabled = false,
  allSelectedValues = [],
  isDynamicFormField,
  title,
  name
}, ref) => {
  const FOOTER_HEIGHT = isDynamicFormField ? 110 : 80;
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [focusedOptionIndex, setFocusedOptionIndex] = useState(-1);
  const [direction, setDirection] = useState<"up" | "down">("down");
  const selectRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<(HTMLLIElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);



  useImperativeHandle(ref, () => ({
    focus: () => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }
  }));


  // Handle click outside to close dropdown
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

    // Handle focus out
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

  // Focus input when dropdown opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Calculate dropdown direction before opening
  const toggleDropdown = () => {
    if (disabled) return;

    if (!isOpen && selectRef.current) {
      // Create a hidden dropdown clone to measure height
      const temp = document.createElement("ul");
      temp.style.position = "absolute";
      temp.style.visibility = "hidden";
      temp.style.pointerEvents = "none";
      temp.className = "select-dropdown";
      temp.innerHTML = filteredOptions
        .map((o) => `<li class="select-option ${isOptionDisabled(o.value) ? "disabled-option" : ""}">${o.label}</li>`)
        .join("");
      document.body.appendChild(temp);

      const dropdownHeight = temp.offsetHeight || 200; // Fallback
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

  const toggleValue = (val: string, e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    if (isOptionDisabled(val)) return;

    const newValue = value.includes(val)
      ? value.filter((v) => v !== val)
      : [...value, val];
    onChange(newValue);
    setSearch("");
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!isOpen) {
        toggleDropdown();
      } else if (focusedOptionIndex >= 0 && filteredOptions[focusedOptionIndex]) {
        toggleValue(filteredOptions[focusedOptionIndex].value, e);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isOpen) {
        toggleDropdown();
      } else {
        setFocusedOptionIndex((prev) =>
          prev < filteredOptions.length - 1 ? prev + 1 : prev
        );
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen) {
        toggleDropdown();
      } else {
        setFocusedOptionIndex((prev) => (prev > 0 ? prev - 1 : 0));
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
      setSearch("");
      setFocusedOptionIndex(-1);
    } else if (e.key === "Tab" && isOpen) {
      setIsOpen(false);
      setSearch("");
      setFocusedOptionIndex(-1);
    }
  };

  const handleOptionKeyDown = (
    e: React.KeyboardEvent<HTMLLIElement>,
    option: Option,
    index: number
  ) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleValue(option.value, e);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const nextIndex = index < filteredOptions.length - 1 ? index + 1 : index;
      setFocusedOptionIndex(nextIndex);
      optionRefs.current[nextIndex]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prevIndex = index > 0 ? index - 1 : 0;
      setFocusedOptionIndex(prevIndex);
      optionRefs.current[prevIndex]?.focus();
    } else if (e.key === "Escape") {
      setIsOpen(false);
      setSearch("");
      setFocusedOptionIndex(-1);
      inputRef.current?.focus();
    } else if (e.key === "Tab") {
      setIsOpen(false);
      setSearch("");
      setFocusedOptionIndex(-1);
    }
  };

  const keyDownHandler = (e) => {
    if (e.key === "Tab" && isOpen) {
      setIsOpen(false);
      setSearch("");
      setFocusedOptionIndex(-1);
    } else if (e.key === "ArrowDown" && isOpen) {
      e.preventDefault();
      setFocusedOptionIndex(0);
      optionRefs.current[0]?.focus();
    } else if (e.key === "Escape" && isOpen) {
      e.preventDefault();
      setIsOpen(false);
      setSearch("");
      setFocusedOptionIndex(-1);
    }
  };

  const isOptionDisabled = (optionValue: string): boolean => {
    if (!showSelectedAsDisabled) return false;
    const selectedInThisInput = value.includes(optionValue);
    const selectedInOtherInputs =
      allSelectedValues.includes(optionValue) && !selectedInThisInput;
    return selectedInOtherInputs;
  };

  const filteredOptions = useMemo(() => {
    return options.filter((opt) =>
      opt.label.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, options]);

  const selectedLabels = useMemo(() => {
    return value
      .map((val) => options.find((opt) => opt.value === val)?.label)
      .filter(Boolean)
      .join(", ");
  }, [value, options]);

  return (
    <div className={`select-input-wrapper ${disabled ? "disabled" : ""}`}>
      {label && (
        <label className="text-input-label">
          {label}
          {required && <span className="select-required">*</span>}
        </label>
      )}
      <div style={{ position: "relative" }}>
        <div
          ref={(el) => {
            selectRef.current = el;
            containerRef.current = el;   // <-- ADD THIS
          }}
          className={`select-input-container ${isFocused ? "select-focused" : ""} ${errorMessage && "error"}`}
          data-field={name}
          tabIndex={0}
          onClick={toggleDropdown}
          onFocus={() => {
            setIsFocused(true);
          }}
          onKeyDown={handleKeyDown}
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          title={title}

        >
          <input
            ref={inputRef}
            type="text"
            className={`${selectedLabels ? "select-search-input" : "searchable-select-placeholder-text"
              } ${isOpen ? "active" : "inactive"}`}
            placeholder={value.length ? selectedLabels : placeholder}
            value={isOpen ? search : selectedLabels}
            readOnly={!isOpen}

            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={keyDownHandler}
          />
          <img
            src={SearchIcon}
            alt="dropdown"
            className="searchable-select-dropdown-icon"
          />
        </div>

        {isOpen && !disabled && (
          <div
            ref={dropdownRef}
            className={`select-dropdown ${direction === "up" ? "dropdown-up" : "dropdown-down"}`}
          >
            <ul className="select-dropdown-list">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option, index) => {
                  const selected = value.includes(option.value);
                  const disabled = isOptionDisabled(option.value);

                  return (
                    <li
                      key={option.value}
                      ref={(el) => (optionRefs.current[index] = el)}
                      className={`select-option ${selected ? "selected" : ""} ${disabled ? "disabled-option" : ""
                        } ${focusedOptionIndex === index ? "focused" : ""}`}
                      onClick={(e) => !disabled && toggleValue(option.value, e)}
                      onKeyDown={(e) => !disabled && handleOptionKeyDown(e, option, index)}
                      tabIndex={-1}
                      role="option"
                      aria-selected={selected}
                    >
                      {option.label}
                      {selected && <span className="select-checkmark">✔</span>}
                    </li>
                  );
                })
              ) : (
                <li className="select-option no-results">No results found</li>
              )}
            </ul>
          </div>
        )}
      </div>
      {errorMessage && <p className="text-input-error">{errorMessage}</p>}
    </div>
  );
});

export default SearchableMultiSelectInput;