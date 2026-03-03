import { CloseCircle, SearchIcon } from "../../../../utilities/assets/shared.assets.ts";
import { useEffect } from "react";

const CustomerListDisplay = ({
                               isOpen,
                               search,
                               placeholder,
                               selectedName,
                               inputRef,
                               onSearchChange,
                               onClear,
                           }: any) => {
    const safeSelectedName = selectedName?.trim() || "";

    const inputValue = isOpen ? search : safeSelectedName;


    const inputPlaceholder =
        isOpen && !search && safeSelectedName
            ? safeSelectedName
            : !inputValue
                ? placeholder || "Select"
                : "";

    const showClear = Boolean(search || safeSelectedName);

    useEffect(() => {
        if (isOpen && inputRef?.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    const clearData = () => {
        onSearchChange("");
        onClear?.();
    };

    return (
        <div
            className="variant-container branch-list-container"
            style={{
                display: "flex",
                minWidth: "330px",
                height: "48px",
                alignItems: "center",
                gap: "16px",
            }}
        >
            <img src={SearchIcon} alt="search" />

            <input
                ref={inputRef}
                className="select-search-input"
                value={inputValue}
                placeholder={inputPlaceholder}
                onChange={(e) => onSearchChange(e.target.value)}
            />

            {/* Clear Button */}
            <button
                type="button"
                className={`clear-branch-list-btn ${showClear ? "show" : ""}`}
                onClick={(e) => {
                    e.stopPropagation();
                    clearData();
                }}
            >
                <img src={CloseCircle} alt="Clear" />
            </button>
        </div>
    );
};

export default CustomerListDisplay;
