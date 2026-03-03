import React, {useEffect, useState, useRef} from "react";
import ReactDOM from "react-dom";
import "./Overlay.css";
import {WindowsEventType} from "../../../core/utilities/enums/core.enum.ts";
import { useEnterKey } from "../../utilities/functions/useEnterKey";

interface OverlayProps {
    isActive: boolean;
    dismisable?: () => void;
    children?: React.ReactNode;
    topOffset?: number;
    escapeClickDisabled?: boolean;
  onEnterClick?: () => void
}

const Overlay: React.FC<OverlayProps> = ({
  isActive,
  children,
  escapeClickDisabled,
  topOffset = 0,
    onEnterClick,
  dismisable
}) => {
  const [shouldRender, setShouldRender] = useState(isActive);
  const [isVisible, setIsVisible] = useState(false);
  const hasOpened = useRef(false); // track if it was opened at least once
// Enable Enter key handler when overlay is active and onEnterClick is provided
     onEnterClick &&  useEnterKey(isActive && !!onEnterClick, onEnterClick);
    useEffect(() => {
        if (isActive) {
            hasOpened.current = true; // mark as opened
            setShouldRender(true);
            const timer = setTimeout(() => {
                setIsVisible(true);

            }, 200);

            return () => clearTimeout(timer);
        } else if (hasOpened.current) {
            setIsVisible(false);
            // unlockScroll();
            const timeout = setTimeout(() => setShouldRender(false), 300);
            return () => clearTimeout(timeout);
        }
    }, [isActive]);

    useEffect(() => {
        if (escapeClickDisabled) return;
        const handleEscKey = (event: KeyboardEvent) => {
            if (event.key === WindowsEventType.ESCAPE) {
                dismisable && dismisable();
            }
        };
        if (isActive) {
            document.addEventListener(WindowsEventType.KEYDOWN, handleEscKey);
            return () => document.removeEventListener(WindowsEventType.KEYDOWN, handleEscKey);
        }
    }, [isActive, dismisable]);

    if (!shouldRender) return null;

    return ReactDOM.createPortal(
        <div
            className={`overlay-wrapper ${isVisible ? "active" : "inactive"}`}
            style={{top: `${topOffset}px`, height: `calc(100vh - ${topOffset}px)`}}
            onClick={dismisable}
        >
            <div className="overlay-content">{children}</div>
        </div>,
        document.body
    );
};

export default Overlay;
