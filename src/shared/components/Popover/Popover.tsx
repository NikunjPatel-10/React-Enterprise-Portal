import React, { useEffect, useRef, useState, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import "./Popover.css";

interface PopoverMenuProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  position?: "left" | "right";
  onOpenChange?: (isOpen: boolean, index: number) => void;
  border?: boolean;
  coloredBg?: boolean;
  activeOption?: string | number;
  index?: number;
}

const PopoverMenu: React.FC<PopoverMenuProps> = ({
  trigger,
  children,
  position = "right",
  onOpenChange,
  border,
  coloredBg,
  activeOption,
  index,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [popoverPosition, setPopoverPosition] = useState({ top: 0, right: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
useEffect(() => {
  const handleClickOutside = (e: MouseEvent) => {
    const target = e.target as Node;

    if (
      popoverRef.current &&
      !popoverRef.current.contains(target) &&
      triggerRef.current &&
      !triggerRef.current.contains(target)
    ) {
      // also close if click is inside reactflow canvas
      const reactFlowWrapper = document.querySelector(".react-flow__pane");
      if (reactFlowWrapper?.contains(target) || true) {

        setIsOpen(false);
        onOpenChange?.(false, index);
      }
    }
  };

  document.addEventListener("mousedown", handleClickOutside);
  return () => document.removeEventListener("mousedown", handleClickOutside);
}, [index, onOpenChange]);

useEffect(() => {
  const handleClose = () => {
    setIsOpen(false);
    onOpenChange?.(false, index);
  };

  document.addEventListener("close-popover", handleClose);
  return () => document.removeEventListener("close-popover", handleClose);
}, [index, onOpenChange]);



    // Calculate popover position
useLayoutEffect(() => {
  if (isOpen && popoverRef.current && triggerRef.current) {
    const popWidth = popoverRef.current.offsetWidth;
    const popHeight = popoverRef.current.offsetHeight;
    const rect = triggerRef.current.getBoundingClientRect();

    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    let top: number;
    if (spaceBelow < popHeight + 10 && spaceAbove > popHeight) {
      // Not enough space below, but enough space above → open upwards
      top = rect.top + window.scrollY - popHeight -30;
    } else {
      // Default: open below
      top = rect.bottom + window.scrollY + 5;
    }

    let right = window.innerWidth - rect.right - 15;
    if (popWidth + right > window.innerWidth) {
      right = 10;
    }

    setPopoverPosition({ top, right });
  }
}, [isOpen]);


  // Toggle
  const togglePopover = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    setIsOpen((prev) => !prev);
    onOpenChange?.(!isOpen, index);
  };



  return (
    <div className="popover-wrapper">
      {/* Trigger */}
      <div ref={triggerRef} onClick={togglePopover}>
        {trigger}
      </div>

      {/* Popover */}
      {isOpen &&
        createPortal(
          <div
            ref={popoverRef}
            className={`popover-content ${position}`}
            style={{
              position: "fixed",
              top: popoverPosition.top + 1,
              right: popoverPosition.right,
              width: "fit-content",
              zIndex:9999
            }}
          >
            {React.Children.map(children, (child, i) => {
              if (!React.isValidElement(child)) return null; // ✅ skip invalid children

              const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
                e.stopPropagation();
                setIsOpen(false);
                onOpenChange?.(false, index);
              };

              return (
                <div
                  className={`popover-option ${border ? "border-bottom" : ""} ${
                    coloredBg ? "colored-bg" : ""
                  } ${activeOption === i ? "active" : ""}`}
                  key={i}
                  onClick={handleClick}
                  style={{ cursor:  "pointer" }}
                >
                  {child}
                </div>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
};

export default PopoverMenu;
