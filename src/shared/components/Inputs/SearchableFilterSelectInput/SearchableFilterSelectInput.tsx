import React, { useState, useMemo, useRef, useEffect } from 'react';
import './SearchableFilterSelectInput.css';
import { ArrowDown, DropdownSearchIcon, SearchIcon } from '../../../utilities/assets/shared.assets';

interface Option {
  label: string;
  value: string;
}
interface SearchableSelectProps {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  onSearch?: (searchTerm: string) => void;
  placeholder?: string;
  errorMessage?: string;
  disabled?: boolean;
  label?: string;
  required?: boolean;
  isDynamicFormField?: boolean;
   className?: string;
    style?: React.CSSProperties;
}

const SearchableFilterSelectInput: React.FC<SearchableSelectProps> = ({
  options,
  value,
  onChange,
  onSearch,
  placeholder = 'Select...',
  errorMessage,
  disabled,
  label,
  onBlur,
  required = false,
  isDynamicFormField,
  style,
  className
}) => {
  const FOOTER_HEIGHT = isDynamicFormField ? 110 : 0;
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [focusedOptionIndex, setFocusedOptionIndex] = useState(-1);
  const [direction, setDirection] = useState<"up" | "down">("down");
  const selectRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<(HTMLLIElement | null)[]>([]);
    const [isFocused, setIsFocused] = useState(false);
    const [isHovered, setIsHovered] = useState(false);


  const filteredOptions = useMemo(() => {
    return options.filter((opt) =>
      opt.label.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, options]);

  console.log("value",value)
  console.log("errorMessage",errorMessage)

  // NEW: Clear value if it's not in the current options
useEffect(() => {
  console.log(performance.now(), label,"[final] value",value)
  console.log(performance.now(), label,"[final] options",options)
  // Only clear if options are loaded and value is invalid
  if (value && value.toString().trim() !== '' && options.length > 0 && !options.some((opt) => opt.value === value)) {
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

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <>
      <div
      className={`search-bar-wrapper 
        ${isHovered ? 'hovered' : ''}
        ${isFocused ? 'focused' : ''}
        ${search ? 'filled' : ''} ${className} `}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{ ...style}}
    >
    <img src={SearchIcon} alt="search"  className="search-icon" />
      <div
        ref={selectRef}
        className={`select-filter-input-container ${ (!value && errorMessage) ? 'select-error' : ''}`}
        onClick={toggleDropdown}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={false}
        aria-controls="select-dropdown"
      >
          <input
            ref={inputRef}
            type="text"
            className="search-input"
            placeholder={selectedOption?.label || placeholder}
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
                className={`select-option ${
                  value === option.value ? 'selected' : ''
                } ${focusedOptionIndex === index ? 'focused' : ''}`}
                role="option"
                aria-selected={value === option.value}
                tabIndex={-1}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                  setSearch('');
                  setFocusedOptionIndex(-1);
                }}
                onKeyDown={(e) => handleOptionKeyDown(e, option, index)}
              >
                {option.label}
                {value === option.value && (
                  <span className="select-checkmark">✔</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
    {(!value ) && errorMessage && (
      <p className="text-input-error">{errorMessage}</p>
    )}
    </>
  );
};

export default SearchableFilterSelectInput;