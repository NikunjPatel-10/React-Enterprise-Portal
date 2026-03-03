import {CloseCircle, SearchIcon} from "../../../../utilities/assets/shared.assets.ts";
import {useEffect} from "react";

interface BranchDisplayProps {
    isOpen: boolean;
    search: string;
    placeholder?: string;
    selectedName?: string;
    inputRef?: React.RefObject<HTMLInputElement | null>;
    onSearchChange: (value: string) => void;
    onClear: () => void;
    showClearButton?: boolean;
    disabled?: boolean;
    errorMessage?: string;
}


const BranchListDisplay = ({
                               isOpen,
                               search,
                               placeholder,
                               selectedName,
                               inputRef,
                               onSearchChange,
                               onClear,
                               showClearButton = true,
                               disabled,
                               errorMessage="dkfgkj"
                           }: BranchDisplayProps) => {
    const safeSelectedName = selectedName?.trim() || "";

    const inputValue = isOpen ? search : safeSelectedName;


    const inputPlaceholder =
        isOpen && !search && safeSelectedName
            ? safeSelectedName
            : !inputValue
                ? placeholder || "Select"
                : "";


    useEffect(() => {
        if (!disabled && isOpen && inputRef?.current) {
            inputRef.current.focus();
        }
    }, [isOpen, disabled]);

    const showClear =
        !disabled && (Boolean(search) || Boolean(safeSelectedName));

    return (
        <div
            className={`variant-container branch-list-container error" ${errorMessage && "error"}`}
            style={{
                display: "flex",
                minWidth: "330px",
                height: "48px",
                alignItems: "center",
                gap: "16px",
            }}
        >
            <img src={SearchIcon} alt="search"/>

            <input
                ref={inputRef}
                className="select-search-input"
                value={inputValue}
                placeholder={inputPlaceholder}
                onChange={(e) => onSearchChange(e.target.value)}
                title={safeSelectedName}
                disabled={disabled}
            />

            {/* ✅ Clear Button */}
            {showClearButton && showClear && (
                <button
                    type="button"
                    className={`clear-list-btn ${showClear ? "show" : ""}`}
                    onClick={(e) => {
                        e.stopPropagation();
                        onClear();
                    }}
                >
                    <img src={CloseCircle} alt="Clear"/>
                </button>
            )}
        </div>
    );
};

export default BranchListDisplay;
