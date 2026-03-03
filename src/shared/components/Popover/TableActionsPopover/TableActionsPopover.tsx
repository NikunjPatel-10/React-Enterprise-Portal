import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import "./TableActionsPopover.css";
import BookSettingsDataGrid from "../../../../pages/Dashboard-BookSettings/Components/BookSettingsGrid/BookSettingsGrid";

interface TableActionsPopoverMenuProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  position?: "left" | "right";
  onOpenChange?: (isOpen: boolean, index: number) => void;
  border?: boolean;
  coloredBg?: boolean;
  activeOption?: string | number;
  index?: number;       
  fallbackToBody?: boolean;
  closeOnContainerCollision?: boolean;
}

const TableActionsPopoverMenu: React.FC<TableActionsPopoverMenuProps> = ({
  trigger,
  children,
  position = "right",
  onOpenChange,
  border,
  coloredBg,
  activeOption,
  index,
  fallbackToBody = true,
  closeOnContainerCollision = true,
}) => {
 const  containerIds = ["#table-wrapper", "#grid-wrapper"];
  const [isOpen, setIsOpen] = useState(false);
  const [popoverPosition, setPopoverPosition] = useState({ top: 0,  right: 0 });

  const triggerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLElement | null>(null);
  const isPopoverUpwardRef = useRef(false);
  // Find scrolling container
useEffect(() => {
  if (!triggerRef.current) {
    containerRef.current = null;
    return;
  }

  const triggerEl = triggerRef.current;

  for (const selector of containerIds) {
    const closestContainer = triggerEl.closest<HTMLElement>(selector);
    if (closestContainer) {
      containerRef.current = closestContainer;
      return;
    }
  }

  // fallback if nothing matched
  containerRef.current = null;
}, [isOpen, triggerRef.current]);

  const togglePopover = (e: React.MouseEvent) => {
    e.stopPropagation();
    const willOpen = !isOpen;
    setIsOpen(willOpen);
    onOpenChange?.(willOpen, index ?? 0);
  };
 

   // close when trigger is out of container bounds
  useLayoutEffect(() => {
    if (!isOpen || !triggerRef.current || !popoverRef.current || !containerRef.current) {
      return;
    }

    const container = containerRef.current!;
    const triggerEl = triggerRef.current!;
    const popoverEl = popoverRef.current!;

    const updatePositionAndCheckTriggerVisibility = () => {
      const triggerRect = triggerEl.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();

      //  Calculate popover position 
      const popHeight = popoverEl.offsetHeight;
      const popWidth = popoverEl.offsetWidth;

      const spaceBelow = window.innerHeight - triggerRect.bottom;
      const spaceAbove = triggerRect.top;

      let top: number;
      let isUpward = false;

         if (spaceBelow < popHeight + 10 && spaceAbove > popHeight) {
      // Not enough space below, but enough space above → open upwards

      top = triggerRect.top - popHeight - 12;
    } else {
      // Default: open below
      
      top = triggerRect.bottom + 10;
    }

    let right = window.innerWidth - triggerRect.right - 15;
    if (popWidth + right > window.innerWidth) {
      right = 10;
    }


      setPopoverPosition({ top, right });
      isPopoverUpwardRef.current = isUpward;

      //  Close popover if trigger is outside container bounds
      if (closeOnContainerCollision) {
        const triggerTop = triggerRect.top;
        const triggerBottom = triggerRect.bottom;
        const triggerLeft = triggerRect.left;
        const containerTop = containerRect.top;
        const containerBottom = containerRect.bottom;
        const containerRight = containerRect.right;
        const topBuffer = containerRef.current?.id  == "grid-wrapper" ?     0 : 48
        const isTriggerAboveContainer = triggerBottom < containerTop  + topBuffer
        const isTriggerBelowContainer = triggerTop > containerBottom 
        const isTriggerOutsideContainer =  triggerLeft < containerRight  //Add this  condition in order to close popover if trigger is outside container bounds horizontally
        if (isTriggerAboveContainer || isTriggerBelowContainer ) {
          setIsOpen(false);
          onOpenChange?.(false, index ?? 0);
        }
      }
    };

    // Initial positioning
    updatePositionAndCheckTriggerVisibility();

    // Re-run on scroll (of container) and window resize
    const handleScroll = () => updatePositionAndCheckTriggerVisibility();
    const handleResize = () => updatePositionAndCheckTriggerVisibility();
const handleBodyScroll = () => {
  setIsOpen(false);
  onOpenChange?.(false, index ?? 0);
};

    container.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);
window.addEventListener("scroll", handleBodyScroll, { passive: true });
    return () => {
      container.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
     window.removeEventListener("scroll", handleBodyScroll);
    };
  }, [
    isOpen,
    position,
    closeOnContainerCollision,
    index,
    onOpenChange,
  ]);

  

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        popoverRef.current?.contains(e.target as Node) ||
        triggerRef.current?.contains(e.target as Node)
      ) return;

      setIsOpen(false);
      onOpenChange?.(false, index ?? 0);
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, index, onOpenChange]);

  
  const portalContainer = containerRef.current || (fallbackToBody ? document.body : null);

  return (
    <div className="popover-wrapper">
      <div ref={triggerRef} onClick={togglePopover}>
        {trigger}
      </div>

      {isOpen && portalContainer && createPortal(
        <div
          ref={popoverRef}
          className={`popover-content ${position}`}
          style={{
            position: "fixed",
            top: popoverPosition.top,
          right: popoverPosition.right,
            zIndex: 9999,
            minWidth: 160,
            maxWidth: "fit-content",
          }}
        >
          {React.Children.map(children, (child, i) => {
            if (!React.isValidElement(child)) return null;

            return (
              <div
                key={i}
                className={`popover-option ${border ? "border-bottom" : ""} ${
                  coloredBg ? "colored-bg" : ""
                } ${activeOption === i ? "active" : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOpen(false);
                  onOpenChange?.(false, index ?? 0);
                }}
                style={{ cursor: "pointer" }}
              >
                {child}
              </div>
            );
          })}
        </div>,
        portalContainer
      )}
    </div>
  );
};

export default TableActionsPopoverMenu;