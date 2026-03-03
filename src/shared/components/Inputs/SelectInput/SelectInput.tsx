import React, { useState, useRef, useEffect, useLayoutEffect, forwardRef, useImperativeHandle } from "react";
import "./SelectInput.css";
import { ArrowDown, InfoCircle } from "../../../utilities/assets/shared.assets";
import InputTooltip from "../../Tooltip/InputToolTip/InputTooltip";

interface Option {
  label: string | React.ReactNode;
  value: string;
}

interface SelectInputProps {
  options: Option[];
  value: string | string[];
  name?: string;
  onChange: (value: string | string[]) => void;
  label?: string;
  placeholder?: string;
  errorMessage?: string;
  required?: boolean;
  disabled?: boolean;
  multiSelect?: boolean;
  showSelectedAsDisabled?: boolean;
  allSelectedValues?: string[];
  isDynamicFormField?: boolean; // added flag for dynamic forms
  toolTipText?: string | string[];
}



export interface SelectInputRef {
  focus: () => void;
}

const SelectInput = forwardRef<SelectInputRef, SelectInputProps>(({
  options,
  value,
  name,
  onChange,
  label,
  placeholder = "Select...",
  errorMessage,
  disabled,
  multiSelect = false,
  showSelectedAsDisabled = false,
  allSelectedValues = [],
  required,
  isDynamicFormField = false,
  toolTipText,
  ...rest
}, ref) => {
  const FOOTER_HEIGHT = isDynamicFormField ? 110 : 90;
  const [isFocused, setIsFocused] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [direction, setDirection] = useState<"up" | "down">("down");
  const wrapperRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Expose focus() method to parent via ref
  useImperativeHandle(ref, () => ({
    focus: () => {
      containerRef.current?.focus();
    }
  }));
  const targetRef = useRef<HTMLSpanElement>(null);
  const [wrapperWidth, setWrapperWidth] = useState<number>(0);

  useLayoutEffect(() => {
    if (wrapperRef.current) {
      setWrapperWidth(wrapperRef.current.offsetWidth);
    }
    const resizeObserver = new ResizeObserver(() => {
      if (wrapperRef.current) {
        setWrapperWidth(wrapperRef.current.offsetWidth);
      }
    });
    if (wrapperRef.current) resizeObserver.observe(wrapperRef.current);

    return () => resizeObserver.disconnect();
  }, []);


  const handleOptionClick = (optionValue: string) => {
    if (isOptionDisabled(optionValue)) return;

    if (multiSelect) {
      const currentValues = Array.isArray(value) ? value : [];
      if (currentValues.includes(optionValue)) {
        onChange(currentValues.filter((v) => v !== optionValue));
      } else {
        onChange([...currentValues, optionValue]);
      }
    } if (!multiSelect) {
      onChange(optionValue);
      setIsOpen(false);
    }

  };

  const isSelected = (optionValue: string): boolean => {
    return multiSelect
      ? Array.isArray(value) && value.includes(optionValue)
      : value === optionValue;
  };

  const isOptionDisabled = (optionValue: string): boolean => {
    if (!showSelectedAsDisabled) return false;
    const selectedInThisInput = isSelected(optionValue);
    const selectedInOtherInputs =
      allSelectedValues.includes(optionValue) && !selectedInThisInput;

    return selectedInOtherInputs;
  };

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!wrapperRef.current) return;



      if (!wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setIsFocused(false);
      }

    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Close on outside focus
  useEffect(() => {
    const handleFocusOut = (event: FocusEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.relatedTarget as Node)
      ) {
        setIsOpen(false);
        setIsFocused(false);
      }
    };

    wrapperRef.current?.addEventListener("focusout", handleFocusOut);
    return () => {
      wrapperRef.current?.removeEventListener("focusout", handleFocusOut);
    };
  }, []);

  // Calculate dropdown direction before opening
  const toggleDropdown = () => {
    if (disabled) return;

    if (!isOpen && wrapperRef.current) {
      // create a hidden dropdown clone to measure height
      const temp = document.createElement("ul");
      temp.style.position = "absolute";
      temp.style.visibility = "hidden";
      temp.style.pointerEvents = "none";
      temp.className = "select-dropdown";
      temp.innerHTML = options
        .map(
          (o) =>
            `<li class="select-option ${isOptionDisabled(o.value) ? "disabled-option" : ""}">${o.label}</li>`
        )
        .join("");
      document.body.appendChild(temp);

      const dropdownHeight = temp.offsetHeight || 200; // fallback
      document.body.removeChild(temp);
      const rect = wrapperRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;

      const spaceAbove = rect.top;


      if (spaceBelow < dropdownHeight + FOOTER_HEIGHT && spaceAbove > spaceBelow) {
        setDirection("up");
      } else {
        setDirection("down");
      }
    }

    setIsOpen((prev) => !prev);
    setIsFocused(true);
  };

  return (
    <div
      ref={wrapperRef}
      className={`select-input-wrapper ${disabled ? "disabled" : ""}`}
    >
      {label && (
        <label className="text-input-label" style={{ position: "relative" }} >
          {label}
          {required && <span className="select-required">*</span>}
          {toolTipText && (
            <InputTooltip content={toolTipText} wrapperWidth={wrapperWidth}
              targetRef={targetRef}>
              <span className="label-icon"><img ref={targetRef} src={InfoCircle} height={15} /></span>
            </InputTooltip>
          )}
        </label>
      )}
      <div style={{ position: "relative" }}>
        <div
          ref={containerRef}
          data-field={name}
          className={`select-input-container
          ${isFocused ? "select-focused" : ""}
          ${errorMessage ? "select-error" : ""}`}
          onClick={toggleDropdown}
          onFocus={() => {
            setIsFocused(true);

          }}
          onBlur={() => setIsFocused(false)}
          onKeyDown={(e) => {
            if (disabled) return;
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              toggleDropdown();
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              setIsOpen(true);
              setTimeout(() => {
                const firstOption =
                  wrapperRef.current?.querySelector<HTMLLIElement>(
                    ".select-dropdown li"
                  );
                firstOption?.focus();
              }, 0);
            }
          }}
          tabIndex={0}
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          {...rest}
        >
          <div className= 'select-input-value'
          >
            {multiSelect ? (
              Array.isArray(value) && value.length > 0 ? (
                <span className="selected-text">
                  {options
                    .filter((opt: Option) => value.includes(opt.value))
                    .map((opt: Option) => opt.label)
                    .join(", ")}
                </span>
              ) : (
                <span className="placeholder-text">{placeholder}</span>
              )
            ) : (
              options.find((opt: Option) => opt.value === value) ? (
                <span className="selected-text">
                  {options.find((opt: Option) => opt.value === value)?.label}
                </span>
              ) : (
                <span className="placeholder-text">{placeholder}</span>
              )
            )}
          </div>

          <img src={ArrowDown} alt="dropdown" className="select-dropdown-icon" />
        </div>

        {isOpen && !disabled && (
          <ul
            className={`select-dropdown ${direction === "up" ? "dropdown-up" : "dropdown-down"
              }`}
            role="listbox"
          >
            {options.map((option: Option) => {
              const selected = isSelected(option.value);
              const disabledOption = isOptionDisabled(option.value);

              return (
                <li
                  key={option.value}
                  className={`select-option 
                  ${selected ? "selected" : ""} 
                  ${disabledOption ? "disabled-option" : ""}`}
                  tabIndex={0}
                  role="option"
                  aria-selected={selected}
                  onClick={() =>
                    !disabledOption && handleOptionClick(option.value)
                  }
                  onKeyDown={(e) => {
                    if (disabledOption) return;
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleOptionClick(option.value);
                    } else if (e.key === "ArrowDown") {
                      e.preventDefault();
                      (
                        e.currentTarget.nextElementSibling as HTMLElement
                      )?.focus();
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      (
                        e.currentTarget.previousElementSibling as HTMLElement
                      )?.focus();
                    } else if (e.key === "Escape") {
                      setIsOpen(false);
                    }
                  }}
                >
                  {option.label}
                  {selected && <span className="select-checkmark">✔</span>}
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {errorMessage && <p className="text-input-error">{errorMessage}</p>}
    </div>
  )
})

export default SelectInput;
