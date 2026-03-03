import React, { useState, useRef, useEffect, useCallback } from "react";
import "./InputTooltip.css";

interface TooltipProps {
  content: React.ReactNode;
  position?:
    | "top"
    | "right"
    | "left"
    | "bottom"
    | "bottom-left"
    | "top-left"
    | "top-right";
  children: React.ReactNode;
  wrapperWidth?: number;
  offsetBottom?: number;
  targetRef?: React.RefObject<HTMLElement | null>;
  boundarySelectors?: string[]; // 👈 array of selectors for boundaries
}

const InputTooltip: React.FC<TooltipProps> = ({
  content,
  position = "top",
  children,
  wrapperWidth,
  offsetBottom,
  targetRef,
  boundarySelectors = ["#FormContainer"], // default to form if nothing passed
}) => {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const arrowRef = useRef<HTMLSpanElement>(null);

  const [direction, setDirection] = useState<string>(position);
  const [arrowLeft, setArrowLeft] = useState<number | undefined>(undefined);

  const updateDirection = useCallback(() => {
    if (!wrapperRef.current || !tooltipRef.current) return;

    const rect = wrapperRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();

    const tooltipWidth = tooltipRect.width;
    const tooltipHeight = tooltipRect.height;

    // 👇 Find nearest ancestor matching any selector
    let boundaryEl: HTMLElement | null = null;
    for (let selector of boundarySelectors) {
      const el = wrapperRef.current.closest(selector);
      if (el) {
        boundaryEl = el;
        break;
      }
    }

    const boundaryRect = boundaryEl?.getBoundingClientRect();

    // fallback → viewport
    const boundaryTop = boundaryRect ? boundaryRect.top : 0;
    const boundaryBottom = boundaryRect ? boundaryRect.bottom : window.innerHeight;
    const boundaryLeft = boundaryRect ? boundaryRect.left : 0;
    const boundaryRight = boundaryRect ? boundaryRect.right : window.innerWidth;

    // available space relative to boundary
    const spaceRight = boundaryRight - rect.right;
    const spaceLeft = rect.left - boundaryLeft;
    const spaceTop = rect.top - boundaryTop;
    const spaceBottom = boundaryBottom - rect.bottom;

    let newDirection = position;

    switch (position) {
      case "top":
        if (spaceTop < tooltipHeight && spaceBottom >= tooltipHeight) {
          newDirection = "bottom";
        }
        break;
      case "bottom":
        if (spaceBottom < tooltipHeight && spaceTop >= tooltipHeight) {
          newDirection = "top";
        }
        break;
      case "right":
        if (spaceRight < tooltipWidth && spaceLeft >= tooltipWidth) {
          newDirection = "left";
        }
        break;
      case "left":
        if (spaceLeft < tooltipWidth && spaceRight >= tooltipWidth) {
          newDirection = "right";
        }
        break;
      default:
        break;
    }
    if (newDirection !== direction) {
      setDirection(newDirection);
    }
    

    // 👇 arrow alignment with targetRef
    if (targetRef?.current && tooltipRef.current) {
      const targetRect = targetRef.current.getBoundingClientRect();
      const tooltipRectNow = tooltipRef.current.getBoundingClientRect();
      const offset = targetRect.left + targetRect.width / 2 - tooltipRectNow.left - 5;
      if (offset !== arrowLeft) {
        setArrowLeft(offset);
      }
      
    }
  }, [position, targetRef, boundarySelectors, direction, arrowLeft]);

  useEffect(() => {
    updateDirection();
    window.addEventListener("scroll", updateDirection, true);
    window.addEventListener("resize", updateDirection);

    return () => {
      window.removeEventListener("scroll", updateDirection, true);
      window.removeEventListener("resize", updateDirection);
    };
  }, [updateDirection]);

  const renderContent = () => {
    if (Array.isArray(content)) {
      return (
        <ul className="newTooltip-list">
          {content.map((line, index) => (
            <li key={index}>{line}</li>
          ))}
        </ul>
      );
    }
    return content;
  };

  return (
    <span className="inputTooltip-wrapper" ref={wrapperRef}>
      {children}
      <span
        ref={tooltipRef}
        className={`inputTooltip-box ${direction}`}
        style={{ width: wrapperWidth, top: offsetBottom }}
      >
        <div className="inputTooltip-content">
          {renderContent()}
          <span
            ref={arrowRef}
            className={`inputTooltip-arrow ${direction}`}
            style={arrowLeft !== undefined ? { left: arrowLeft } : {}}
          />
        </div>
      </span>
    </span>
  );
};

export default InputTooltip;
