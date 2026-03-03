import React from "react";

interface DetailedOptionProps {
    item: {
        id: string | number;
        name: string;
        code?: string;
        email?: string;
        [key: string]: any;
    };
    showCheckbox?: boolean;
    selectedOptions?: any[];
    value?: string | string[] | number | number[];
}

const DetailedOption: React.FC<DetailedOptionProps> = ({
                                                           item,
                                                           showCheckbox,
                                                           selectedOptions = [],
                                                           value,
                                                       }) => {
    const isSelected = Array.isArray(value)
        ? value.map(String).includes(String(item.id))
        : String(value) === String(item.id);

    // Check selection state using objects
    const isObjectSelected = selectedOptions?.some(
        (opt) => String(opt.id) === String(item.id)
    );

    const finalSelectedState = isSelected || isObjectSelected;

    return (
        <div className="detailed-option-wrapper">
            <div className="detailed-option-content">
                <div className="detailed-option-name">{item.name}</div>
                <div className="detailed-option-subtext">
                    {/* Priority order: Code > Email > ID */}
                    {item.code || item.email || `ID: ${item.id}`}
                </div>
            </div>

            {/* Render checkmark if selected and checkbox is hidden */}
            {!showCheckbox && finalSelectedState && (
                <span className="select-checkmark" aria-label="selected">
          ✔
        </span>
            )}
        </div>
    );
};

export default DetailedOption;