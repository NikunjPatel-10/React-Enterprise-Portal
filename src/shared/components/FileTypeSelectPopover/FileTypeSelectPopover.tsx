import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {ArrowDown} from "../../utilities/assets/shared.assets.ts";
import SearchBar from "../Inputs/SearchBar/SearchBar.tsx";
import CheckboxButton from "../CheckBox/CheckBox.tsx";
import "./FileTypeSelectPopover.css";

interface FileType {
    id: string;
    type: string;
    icon: string;
}

interface FileTypeSelectPopoverProps {
    triggerLabel?: string;
    fileTypesList: FileType[];
    selectedFileTypes: string;
    onFileTypeChange: (fileType: string) => void;
    position?: "left" | "right";
}

const FileTypeSelectPopover: React.FC<FileTypeSelectPopoverProps> = ({
                                                                 triggerLabel = "File Type",
                                                                 fileTypesList,
                                                                 selectedFileTypes,
                                                                 onFileTypeChange,
                                                                 position = "left",
                                                             }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [popoverPosition, setPopoverPosition] = useState({ top: 0, right: 0 });
    const [searchValue, setSearchValue] = useState("");
    const triggerRef = useRef<HTMLDivElement>(null);
    const popoverRef = useRef<HTMLDivElement>(null);

    const filteredFileTypes = fileTypesList.filter((fileType) =>
        fileType.type.toLowerCase().includes(searchValue.toLowerCase())
    );

    // --- Close when clicking outside ---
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

    // --- Set Popover Position ---
    useLayoutEffect(() => {
        if (isOpen && popoverRef.current && triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect();
            const top = rect.bottom + window.scrollY + 5;
            const right = window.innerWidth - rect.right - 25;
            setPopoverPosition({ top, right });
        }
    }, [isOpen]);

    // Handle file type selection
    const handleFileTypeChange = (fileType: string) => {
        // If same file type clicked again → uncheck it
        if (selectedFileTypes === fileType) {
            onFileTypeChange("");
        } else {
            onFileTypeChange(fileType);
        }
        setIsOpen(false);
    };

    return (
        <div className="file-type-select-popover-wrapper">
            <div ref={triggerRef} onClick={() => setIsOpen((prev) => !prev)}>
                <button className="file-type-select-trigger">
                    <div className="dropdown">
                        <span style={{ whiteSpace: "nowrap" }}>
                            {selectedFileTypes 
                                ? `${fileTypesList.find(ft => ft.type === selectedFileTypes)?.type || triggerLabel}` 
                                : triggerLabel}
                        </span>
                        <span className="dropdown-arrow">
                            <img src={ArrowDown} alt="Dropdown arrow" />
                        </span>
                    </div>
                </button>
            </div>

            {isOpen &&
                createPortal(
                    <div
                        ref={popoverRef}
                        className={`file-type-select-popover-content ${position}`}
                        style={{
                            position: "absolute",
                            top: popoverPosition.top,
                            right: popoverPosition.right,
                            zIndex: 9999,
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* 🔍 Search */}
                        <div className="file-type-select-search">
                            <SearchBar
                                placeholder="Search file types..."
                                onChange={(value) => setSearchValue(value)}
                                searchValue={searchValue}
                            />
                        </div>

                        {/* 📁 File Type List */}
                        <div className="file-type-select-list">
                            {filteredFileTypes.length > 0 ? (
                                filteredFileTypes.map((fileType) => (
                                    <div key={fileType.id} style={{display: "flex", alignItems: "center", gap: "10px", padding: "10px 15px"}}>
                                        <CheckboxButton
                                            name="file-type-select"
                                            value={fileType.type}
                                            checked={selectedFileTypes === fileType.type}
                                            onChange={() => {
                                                handleFileTypeChange(fileType.type);
                                            }}
                                            label={
                                                <div className="popover-file-label-container">
                                                    <img src={fileType.icon} alt={fileType.type} className="popover-file-avatar" />
                                                    <div className="popover-file-details">
                                                        <div className="popover-file-name">{fileType.type}</div>
                                                    </div>
                                                </div>
                                            }
                                        />
                                    </div>
                                ))
                            ) : (
                                <div className="no-results">No file types found</div>
                            )}
                        </div>

                    </div>,
                    document.body
                )}
        </div>
    );
};

export default FileTypeSelectPopover;
