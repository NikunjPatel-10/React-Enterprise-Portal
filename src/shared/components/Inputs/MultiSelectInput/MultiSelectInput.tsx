import React, { useState, useRef, useEffect } from 'react';

interface Option {
  label: string;
  value: string;
}

interface MultiSelectInputProps {
  options: Option[];
  value: string[];
  onChange: (value: string[]) => void;
  label?: string;
  placeholder?: string;
  errorMessage?: string;
  required?: boolean;
  disabled?: boolean;
  isDynamicFormField?: boolean;
}


const MultiSelectInput: React.FC<MultiSelectInputProps> = ({
  options,
  value,
  onChange,
  label,
  placeholder = 'Select...',
  errorMessage,
  required,
  disabled,
  isDynamicFormField
}) => {


  const FOOTER_HEIGHT =  isDynamicFormField ? 110 : 90;
  const [isOpen, setIsOpen] = useState(false);
  const [direction, setDirection] = useState<"up" | "down">("down");
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleDropdown = () => {
    if (disabled) return;

    if (!isOpen && containerRef.current) {
      // Create a hidden dropdown clone to measure height
      const temp = document.createElement("ul");
      temp.style.position = "absolute";
      temp.style.visibility = "hidden";
      temp.style.pointerEvents = "none";
      temp.className = "select-dropdown";
      temp.innerHTML = options
        .map((o) => `<li class="select-option">${o.label}</li>`)
        .join("");
      document.body.appendChild(temp);

      const dropdownHeight = temp.offsetHeight || 200; // Fallback
      document.body.removeChild(temp);
      const rect = containerRef.current.getBoundingClientRect();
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

  const toggleValue = (optionValue: string) => {
    if (value.includes(optionValue)) {
      onChange(value.filter((v) => v !== optionValue));
    } else {
      onChange([...value, optionValue]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleDropdown();
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      setIsOpen(false);
    } else if (e.key === 'Tab' && isOpen) {
      // Close dropdown when tabbing out
      setIsOpen(false);
    }
  };

  return (
    <>
    <div className={`select-input-wrapper ${disabled ? 'disabled' : ''}`}>
      {label && (
        <label className="text-input-label">
          {label}
          {required && <span className="select-required">*</span>}
        </label>
      )}
    <div style={{position:"relative"}}>
      <div
        ref={containerRef}
        className={`select-input-container ${errorMessage ? 'error' : ''}`}
        onClick={toggleDropdown}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <div className="select-input-value">
          {value.length
            ? options
                .filter((opt) => value.includes(opt.value))
                .map((opt) => opt.label)
                .join(', ')
            : placeholder}
        </div>
        <img
          src="../../../../src/assets/arrow-down.png"
          alt="dropdown"
          className="select-dropdown-icon"
        />
      </div>

      {isOpen && !disabled && (
        <ul
          className={`select-dropdown ${
            direction === "up" ? "dropdown-up" : "dropdown-down"
          }`}
          style={{
            position: "absolute",
            top: direction === "up" ? `-${containerRef.current?.offsetHeight || 200}px` : "100%",
            left: 0,
            width: "100%",
            zIndex: 1000,
          }}
        >
          {options.map((option) => (
            <li
              key={option.value}
              className={`select-option ${value.includes(option.value) ? 'selected' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                toggleValue(option.value);
              }}
            >
              <input
                type="checkbox"
                checked={value.includes(option.value)}
                readOnly
              />
              {option.label}
            </li>
          ))}
        </ul>
      )}
   </div>
    </div>
       {errorMessage && <p className="text-input-error">{errorMessage}</p>}
       </>
  );
};

export default MultiSelectInput;