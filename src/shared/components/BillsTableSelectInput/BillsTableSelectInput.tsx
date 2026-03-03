// BillsTableSelectInput.tsx
import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import styles from "./BillsTableSelectInput.module.css";
import InputTooltip from "../Tooltip/InputToolTip/InputTooltip";
import { ArrowDown, InfoCircle } from "../../utilities/assets/shared.assets";

interface Option {
  label: string;
  value: string;
}

interface SelectInputProps {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  toolTipText?: string | string[];
  onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  dataFirstCell:Boolean
}

const BillsTableSelectInput: React.FC<SelectInputProps> = ({
  options,
  value,
  onChange,
  placeholder = "Select...",
  disabled,
  toolTipText,
  onKeyDown,
  dataFirstCell
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [direction, setDirection] = useState<"up" | "down">("down");
  const wrapperRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLSpanElement>(null);
  const [wrapperWidth, setWrapperWidth] = useState(0);
  const FOOTER_HEIGHT = 90;

  // Resize observer
  useLayoutEffect(() => {
    if (wrapperRef.current) setWrapperWidth(wrapperRef.current.offsetWidth);
    const ro = new ResizeObserver(() => {
      if (wrapperRef.current) setWrapperWidth(wrapperRef.current.offsetWidth);
    });
    if (wrapperRef.current) ro.observe(wrapperRef.current);
    return () => ro.disconnect();
  }, []);

  // Click outside
  useEffect(() => {
    const clickOut = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", clickOut);
    return () => document.removeEventListener("mousedown", clickOut);
  }, []);

  // Toggle with direction detection
  const toggle = () => {
    if (disabled) return;

    if (!isOpen && wrapperRef.current) {
      const ul = document.createElement("ul");
      ul.style.position = "absolute";
      ul.style.visibility = "hidden";
      ul.style.pointerEvents = "none";
      ul.className = styles.selectDropdown;
      ul.innerHTML = options
        .map((o) => `<li class="${styles.selectOption}">${o.label}</li>`)
        .join("");
      document.body.appendChild(ul);
      const needed = ul.offsetHeight || 200;
      document.body.removeChild(ul);

      const rect = wrapperRef.current.getBoundingClientRect();
      const below = window.innerHeight - rect.bottom;
      const above = rect.top;

      setDirection(below < needed + FOOTER_HEIGHT && above > below ? "up" : "down");
    }

    setIsOpen((v) => !v);
  };

  const selectOption = (val: string) => {
    onChange(val);
    setIsOpen(false);
    wrapperRef.current?.focus();
  };

  // === KEYBOARD HANDLING ===
  const handleKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;

    // 1. Open with Enter/Space
    if ((e.key === "Enter" || e.key === " ") && !isOpen) {
      e.preventDefault();
      toggle();
      return;
    }

    // 2. Close with Escape
    if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
      return;
    }

    // 3. **When dropdown is OPEN → allow ArrowUp/Down to move in list**
    if (isOpen && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault(); // prevent scroll
      const items = wrapperRef.current?.querySelectorAll<HTMLLIElement>(
        `[role="option"]`
      );
      if (!items || items.length === 0) return;

      const current = document.activeElement as HTMLLIElement;
      let index = Array.from(items).findIndex((item) => item === current);

      if (index === -1) {
        // Focus first item
        items[0].focus();
        return;
      }

      if (e.key === "ArrowDown") {
        index = (index + 1) % items.length;
      } else if (e.key === "ArrowUp") {
        index = (index - 1 + items.length) % items.length;
      }

      items[index].focus();
      return;
    }

    // 4. **When CLOSED → pass ArrowLeft/Right/Up/Down to table**
    if (
      !isOpen &&
      ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)
    ) {
      // **DO NOT preventDefault()** → let table handle it
      onKeyDown?.(e);
      return;
    }

    // 5. Default: forward to table
    onKeyDown?.(e);
  };

  const selectedLabel = options.find((o) => o.value === value)?.label || '';

  return (
    <div
      ref={wrapperRef}
      className={`${styles.BillsTableSelectInputWrapper} ${disabled ? styles.disabled : ""}`}
      onKeyDown={handleKey}
      tabIndex={0}
      role="combobox"
      aria-haspopup="listbox"
      aria-expanded={isOpen}
      data-input
      data-first-cell={dataFirstCell}
    >
      {/* Input Display */}
      <div className={styles.BillsTableSelectInputContainer} onClick={toggle}>
        <div className={`${styles.BillsTableSelectInputValue } ${selectedLabel ? styles.selected : styles.placeholder}`}>{selectedLabel ? selectedLabel : placeholder}</div>
        <img src={ArrowDown} alt="dropdown" className={styles.BillsTableSelectInputDropdownIcon} />
      </div>

      {/* Tooltip */}
      {toolTipText && (
        <InputTooltip content={toolTipText} wrapperWidth={wrapperWidth} targetRef={targetRef}>
          <span className={styles.BillsTableSelectInputLabelIcon}>
            <img ref={targetRef} src={InfoCircle} height={15} alt="info" />
          </span>
        </InputTooltip>
      )}

      {/* Dropdown */}
      {isOpen && !disabled && (
        <ul
          className={`${styles.selectDropdown} ${direction === "up" ? styles.dropdownUp : styles.dropdownDown}`}
          role="listbox"
        >
          {options.map((opt, idx) => {
            const selected = opt.value === value;
            return (
              <li
                key={opt.value}
                className={`${styles.selectOption} ${selected ? styles.selected : ""}`}
                tabIndex={0}
                role="option"
                aria-selected={selected}
                onClick={() => selectOption(opt.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    selectOption(opt.value);
                  } else if (e.key === "Escape") {
                    e.preventDefault();
                    setIsOpen(false);
                    wrapperRef.current?.focus();
                  }
                  
                }}
              >
                {opt.label}
                {selected && <span className={styles.BillsTableSelectInputCheckmark}></span>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default BillsTableSelectInput;