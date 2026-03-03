import React, { useEffect, useRef, useState, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import "./StatusSelectPopover.css";
import {GreenCheck} from "../../utilities/assets/shared.assets.ts";

interface Option {
    value: string;
    label: string;
    description: string;
    textColor: string;
    color: string; // hex or class color for pill
}

interface SelectPopoverProps {
    trigger: React.ReactNode;
    options: Option[];
    onSelect: (value: string, checked?: boolean) => void;
    position?: "left" | "right";
    selectedValue?: string;
    index?: number;
}

const StatusSelectPopover: React.FC<SelectPopoverProps> = ({
                                                               trigger,
                                                               options,
                                                               onSelect,
                                                               position = "right",
                                                               selectedValue,
                                                               index
                                                           }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [popoverPosition, setPopoverPosition] = useState({ top: 0, right: 0 });
    const triggerRef = useRef<HTMLDivElement>(null);
    const popoverRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (
                popoverRef.current &&
                !popoverRef.current.contains(e.target as Node) &&
                triggerRef.current &&
                !triggerRef.current.contains(e.target as Node)
            ) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useLayoutEffect(() => {
        if (isOpen && popoverRef.current && triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect();
            const top = rect.bottom + window.scrollY + 5;
            const right = window.innerWidth - rect.right - 25;
            setPopoverPosition({ top, right });
        }
    }, [isOpen]);

    return (
        <div className="status-popover-wrapper">
            <div ref={triggerRef} onClick={() => setIsOpen((prev) => !prev)}>
                {trigger}
            </div>

            {isOpen &&
                createPortal(
                    <div
                        ref={popoverRef}
                        className={`status-popover-content ${position}`}
                        style={{
                            position: "absolute",
                            top: popoverPosition.top,
                            right: popoverPosition.right,
                            zIndex: 9999
                        }}
                    >
                        {options.map((opt) => {
                            const checked = selectedValue === opt.value;
                            return (
                                <div style={{display: "flex", alignItems: "center", gap: "10px"}}
                                    key={opt.value}
                                    className="status-option"
                                     onClick={() => {
                                         console.log("Option clicked, closing popover");
                                         onSelect(opt.value, !checked);
                                         setIsOpen(false); // Close the popover after selection
                                     }}
                                >
                                    <div className="status-icon-slot">
                                        {checked && <img src={GreenCheck} alt="Selected" className="status-check-icon" />}
                                    </div>
                                    <div className="status-details">
                                        <div
                                            className="status-label"
                                            style={{ backgroundColor: opt.color, color: opt.textColor}}
                                        >
                                            {opt.label}
                                        </div>
                                        <div className="status-description">{opt.description}</div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>,
                    document.body
                )}
        </div>
    );
};

export default StatusSelectPopover;
