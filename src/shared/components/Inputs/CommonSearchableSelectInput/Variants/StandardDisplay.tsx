import {CloseCircle, SearchIcon} from "../../../../utilities/assets/shared.assets.ts";
import React, {useEffect} from "react";

interface StandardDisplayProps {
    isOpen: boolean;
    search: string;
    selectedName: string;
    placeholder?: string;
    disabled?: boolean;
    errorMessage?: string;
    showClearButton?: boolean;
    showSearchInput: boolean;
    inputRef: React.RefObject<HTMLInputElement | null>;
    onSearchChange: (value: string) => void;
    onClear: () => void;
}

const StandardDisplay: React.FC<StandardDisplayProps> = ({
                                                             isOpen,
                                                             search,
                                                             selectedName,
                                                             placeholder = 'Select',
                                                             disabled = false,
                                                             errorMessage,
                                                             showClearButton = true,
                                                             showSearchInput,
                                                             inputRef,
                                                             onSearchChange,
                                                             onClear,
                                                         }) => {
    const safeSelectedName = selectedName?.trim() || '';
    const showClear = !disabled && (Boolean(search) || Boolean(safeSelectedName));

    // Autofocus when dropdown opens (only if search is enabled)
    useEffect(() => {
        if (!disabled && isOpen && showSearchInput && inputRef?.current) {
            inputRef.current.focus();
        }
    }, [isOpen, disabled, showSearchInput, inputRef]);

    // When search is disabled, show selected value or placeholder
    if (!showSearchInput) {
        return (
            <div
                className={`variant-container branch-list-container standard-container ${errorMessage ? 'error' : ''}`}

            >

                <div
                    className="select-display-text"
                    title={safeSelectedName}
                    style={{flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}
                >
                    {safeSelectedName || placeholder}
                </div>

                {showClearButton && showClear && (
                    <button
                        type="button"
                        className={`clear-list-btn ${showClear ? 'show' : ''}`}
                        onClick={(e) => {
                            e.stopPropagation();
                            onClear();
                        }}
                        aria-label="Clear selection"
                    >
                        <img src={CloseCircle} alt="Clear"/>
                    </button>
                )}
            </div>
        );
    }

    // When search is enabled
    const inputValue = isOpen ? search : safeSelectedName;

    const getPlaceholder = (): string => {
        if (isOpen && !search && safeSelectedName) return safeSelectedName;
        if (!inputValue) return placeholder;
        return '';
    };

    return (
        <div
            className={`variant-container branch-list-container ${errorMessage ? 'error' : ''}`}
            
        >
            <img src={SearchIcon} alt="search"/>

            <input
                ref={inputRef}
                className="select-search-input"
                value={inputValue}
                placeholder={getPlaceholder()}
                onChange={(e) => onSearchChange(e.target.value)}
                title={safeSelectedName}
                disabled={disabled}
                autoComplete="off"
            />

            {showClearButton && showClear && (
                <button
                    type="button"
                    className={`clear-list-btn ${showClear ? 'show' : ''}`}
                    onClick={(e) => {
                        e.stopPropagation();
                        onClear();
                    }}
                    aria-label="Clear selection"
                >
                    <img src={CloseCircle} alt="Clear"/>
                </button>
            )}
        </div>
    );
};

export default StandardDisplay;