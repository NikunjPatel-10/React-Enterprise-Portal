import React, { useEffect, useRef, useState, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import "./Popover.css";

interface Option {
  value: string;
  label: string;
  icon?: string;
}

interface SelectPopoverProps {
  trigger: React.ReactNode;
  options: Option[];
  onSelect: (value: string, checked?: any) => void;
  position?: "left" | "right";
  border?: boolean;
  coloredBg?: boolean;
  selectedValue?: string;
  onOpenChange?: (isOpen: boolean, index: number | undefined) => void;
  index?: number;
}

const SelectPopover: React.FC<SelectPopoverProps> = ({
  trigger,
  options,
  onSelect,
  onOpenChange,
  position = "right",
  border,
  coloredBg,
  selectedValue,
  index,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [popoverPosition, setPopoverPosition] = useState({ top: 0, right: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Use pointerdown in capture phase so clicks inside ReactFlow are caught
  useEffect(() => {
    const handlePointerDownCapture = (e: PointerEvent | MouseEvent | TouchEvent) => {
      // If popover is not open nothing to do
      if (!isOpen) return;

      const target = e.target as Node | null;

      const clickedInsidePopover = popoverRef.current?.contains(target as Node);
      const clickedOnTrigger = triggerRef.current?.contains(target as Node);

      if (!clickedInsidePopover && !clickedOnTrigger) {
        setIsOpen(false);
        onOpenChange?.(false, typeof index === "number" ? index : undefined);
      }
    };

    // capture: true -> runs in capture phase (before ReactFlow handlers)
    window.addEventListener("pointerdown", handlePointerDownCapture, true);
    window.addEventListener("touchstart", handlePointerDownCapture, { capture: true, passive: true });

    return () => {
      window.removeEventListener("pointerdown", handlePointerDownCapture, true);
      window.removeEventListener("touchstart", handlePointerDownCapture, { capture: true, passive: true } as any);
    };
  }, [isOpen, onOpenChange, index]);

  useLayoutEffect(() => {
    if (isOpen && popoverRef.current && triggerRef.current) {
      const popWidth = popoverRef.current.offsetWidth;
      const popHeight = popoverRef.current.offsetHeight;
      const rect = triggerRef.current.getBoundingClientRect();

      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;

      let top: number;
      if (spaceBelow < popHeight + 10 && spaceAbove > popHeight) {
        top = rect.top + window.scrollY - popHeight - 30;
      } else {
        top = rect.bottom + window.scrollY + 5;
      }

      let right = window.innerWidth - rect.right - 25;
      if (popWidth + right > window.innerWidth) {
        right = 10;
      }

      setPopoverPosition({ top, right });
    }
  }, [isOpen]);

  // Close popover if user scrolls a lot
  useEffect(() => {
    if (!isOpen) return;

    const initialScrollY = window.scrollY;

    const handleScroll = () => {
      const scrolled = Math.abs(window.scrollY - initialScrollY);
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrolledPercent = scrollHeight > 0 ? (scrolled / scrollHeight) * 100 : 0;

      // If user scrolled a large chunk, close
      if (scrolledPercent >= 50) {
        setIsOpen(false);
        onOpenChange?.(false, typeof index === "number" ? index : undefined);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isOpen, onOpenChange, index]);

  // Toggle and notify parent using functional updater
  const togglePopover = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    setIsOpen((prev) => {
      const next = !prev;
      onOpenChange?.(next, typeof index === "number" ? index : undefined);
      return next;
    });
  };

  const handleOptionClick = (optValue: string) => {
    onSelect(optValue);
    setIsOpen(false);
    onOpenChange?.(false, typeof index === "number" ? index : undefined);
  };

  return (
    <div className="popover-wrapper">
      <div ref={triggerRef} onClick={togglePopover}>
        {trigger}
      </div>

      {isOpen &&
        createPortal(
          <div
            ref={popoverRef}
            className={`popover-content ${position}`}
            style={{
              position: "absolute",
              top: popoverPosition.top + 1,
              right: popoverPosition.right,
              width: "fit-content",
              zIndex: 9999,
            }}
          >
            {options.map((opt) => (
              <div
                className={`popover-option ${border ? "border-bottom" : ""} ${coloredBg ? "colored-bg" : ""} ${
                  opt.value === selectedValue ? "active" : ""
                }`}
                style={{ cursor: "pointer", display: "flex", alignItems: "start", gap: "10px" }}
                key={opt.value}
                onClick={() => handleOptionClick(opt.value)}
              >
                {opt.icon && <img src={opt.icon} alt={opt.label} className="table-menu-icon" />} {opt.label}
              </div>
            ))}
          </div>,
          document.body
        )}
    </div>
  );
};

export default SelectPopover;
