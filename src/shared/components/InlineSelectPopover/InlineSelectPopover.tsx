import React, { useState, useRef, useEffect } from "react";
import "./InlineSelectPopover.css";

interface Option {
  value: string;
  label: string;
  icon?: string;
}

interface InlineSelectPopoverProps {
  trigger: React.ReactNode;
  options: Option[];
  onSelect: (value: string) => void;
  selectedValue?: string;
  border?: boolean;
  coloredBg?: boolean;
}

const InlineSelectPopover: React.FC<InlineSelectPopoverProps> = ({
  trigger,
  options,
  onSelect,
  selectedValue,
  border,
  coloredBg,
}) => {
  const [open, setOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(0);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    optionRefs.current = optionRefs.current.slice(0, options.length);
  }, [options.length]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (!wrapperRef.current) return;
      if (!wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Auto focus the highlighted option when dropdown opens
  useEffect(() => {
    if (open && optionRefs.current[highlightIndex]) {
      optionRefs.current[highlightIndex].focus();
    }
  }, [open, highlightIndex]);

  const openDropdown = () => {
    setOpen(true);
    setHighlightIndex(
      selectedValue
        ? options.findIndex((o) => o.value === selectedValue)
        : 0
    );
  };

  const closeDropdown = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if ([" ", "Enter", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      openDropdown();
    }
  };

  const handleOptionKeyDown = (e: React.KeyboardEvent<HTMLDivElement>, index: number) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = (index + 1) % options.length;
      setHighlightIndex(next);
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = (index - 1 + options.length) % options.length;
      setHighlightIndex(prev);
    }

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(options[index].value);
      closeDropdown();
    }

    if (e.key === "Escape") {
      e.preventDefault();
      closeDropdown();
    }
  };

  return (
    <div className="inline-popover-wrapper" ref={wrapperRef}>
      {/* TRIGGER */}
      <div
        tabIndex={0}
        ref={triggerRef}
        className="inline-popover-trigger"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={handleTriggerKeyDown}
      >
        {trigger}
      </div>

      {/* DROPDOWN */}
      {open && (
        <div className="inline-popover-menu" role="listbox">
          {options.map((opt, index) => (
            <div
              key={opt.value}
              role="option"
              ref={(el) => (optionRefs.current[index] = el!)}
              tabIndex={-1}
              className={`inline-popover-option 
                ${border ? "border-bottom" : ""}
                ${coloredBg ? "colored-bg" : ""}
                ${selectedValue === opt.value ? "active" : ""}
                ${highlightIndex === index ? "highlight" : ""}
              `}
              onKeyDown={(e) => handleOptionKeyDown(e, index)}
              onClick={() => {
                onSelect(opt.value);
                closeDropdown();
              }}
            >
              {opt.icon && <img src={opt.icon} className="table-menu-icon" />}
              {opt.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default InlineSelectPopover;
