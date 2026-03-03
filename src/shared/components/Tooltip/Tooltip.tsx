import React, { useState, useRef, useEffect, useCallback } from "react";
import "./Tooltip.css";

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
  offsetBottom?: number;
  targetRef?: React.RefObject<HTMLElement | null>;
}

const Tooltip: React.FC<TooltipProps> = ({
  content,
  position = "top",
  children,
  offsetBottom,
  targetRef,
}) => {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const [direction, setDirection] = useState<string>(position);
   const [arrowLeft, setArrowLeft] = useState<number | undefined>(undefined);

  const updateDirection = useCallback(() => {
    if (!wrapperRef.current || !tooltipRef.current) return;

    const rect = wrapperRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();

    const tooltipWidth = tooltipRect.width;
    const tooltipHeight = tooltipRect.height;

    const spaceRight = window.innerWidth - rect.right;
    const spaceLeft = rect.left;
    const spaceTop = rect.top - 120;
    const spaceBottom = window.innerHeight - rect.bottom;

    let newDirection = position;
   switch (position) {
  case "top":
    if (spaceTop < tooltipHeight && spaceBottom >= tooltipHeight) {
      newDirection = "bottom";
    } else if (spaceRight < tooltipWidth && spaceLeft >= tooltipWidth) {
      newDirection = "top-left";
    } else if (spaceLeft < tooltipWidth) {
      newDirection = "top";
    }
    break;

  case "bottom":
    if (spaceBottom < tooltipHeight && spaceTop >= tooltipHeight) {
      newDirection = "top";
    }
    break;
     case "bottom-left":
    if (spaceLeft < tooltipWidth) {
      newDirection = "bottom";
    }
    break;

  case "right":
    if (spaceRight < tooltipWidth) {
      newDirection = "left";
    }
    break;

  case "left":
    if (spaceLeft < tooltipWidth) {
      newDirection = "right";
    }
    break;

  default:
    break;
}

    setDirection(newDirection);
     // 👇 arrow alignment with targetRef
    if (targetRef?.current && tooltipRef.current) {
      const targetRect = targetRef.current.getBoundingClientRect();
      const tooltipRectNow = tooltipRef.current.getBoundingClientRect();
      const offset = targetRect.left + targetRect.width / 2 - tooltipRectNow.left ;
      if (offset !== arrowLeft) {
        setArrowLeft(offset);
      }
      
    }
  }, [position, targetRef]);

  useEffect(() => {
    updateDirection(); // run initially

    window.addEventListener("scroll", updateDirection, true);
    window.addEventListener("resize", updateDirection);

    return () => {
      window.removeEventListener("scroll", updateDirection, true);
      window.removeEventListener("resize", updateDirection);
    };
  }, [updateDirection, content]);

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
    <span className="tooltip-wrapper" ref={wrapperRef}>
      {children}
      <span
        ref={tooltipRef}
        className={`tooltip-box ${direction}`}
        style={{ top: offsetBottom }}
      >
        <div className="tooltip-content">
{renderContent()}
        <span className={`tooltip-arrow ${direction}`}   style={arrowLeft !== undefined ? { left: arrowLeft } : {}}/>
        </div>
      </span>
    </span>
  );
};

export default Tooltip;