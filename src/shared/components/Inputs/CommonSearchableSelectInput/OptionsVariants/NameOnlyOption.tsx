import React from "react";

interface NameOnlyOptionProps {
    item: {
        id: string | number;
        name: string;
        [key: string]: any;
    };
    showCheckbox?: boolean;
    selectedOptions?: any[];
    value?: string | string[] | number | number[];
}

const NameOnlyOption: React.FC<NameOnlyOptionProps> = ({
                                                           item,
                                                           showCheckbox,
                                                           selectedOptions = [],
                                                           value
                                                       }) => {
    // Check if this specific item is selected via the 'value' prop (IDs)
    const isSelected = Array.isArray(value)
        ? value.map(String).includes(String(item.id))
        : String(value) === String(item.id);

    // Check if it's selected via the full objects array
    const isObjectSelected = selectedOptions?.some(
        (opt) => String(opt.id) === String(item.id)
    );

    const finalSelectedState = isSelected || isObjectSelected;

    return (
        <div className={`${finalSelectedState ? "active-color": ""} common-select-name-only-container`} style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
            <div className="common-select-name-only">
                <span>{item.name}</span>
            </div>

            {/* Render checkmark only if checkbox is hidden and item is selected */}
            {!showCheckbox && finalSelectedState && (
                <span className="select-checkmark" aria-label="selected">
          ✔
        </span>
            )}
        </div>
    );
};

export default NameOnlyOption;