import React from "react";
import { getInitials, getNameColor } from "../../../../../core/utilities/constants/core.constant.ts";

interface RichOptionProps {
    item: {
        id: string | number;
        name: string;
        avatar?: string;
        profileImage?: string;
        image?: string;
        role?: string;
        designationName?: string;
        category?: string;
        [key: string]: any;
    };
    showCheckbox:boolean;
    // Correctly defining props
    selectedOptions?: any[];
    value?: string | string[] | number | number[];
}

const RichOption: React.FC<RichOptionProps> = ({ item, showCheckbox,selectedOptions = [], value }) => {

    // Check if this specific item is selected
    // Handles both single value and array of values
    const isSelected = Array.isArray(value)
        ? value.map(String).includes(String(item.id))
        : String(value) === String(item.id);

    // Alternative: if you pass the full selectedOptions objects
    const isObjectSelected = selectedOptions?.some(opt => String(opt.id) === String(item.id));

    const finalSelectedState = isSelected || isObjectSelected;

    return (
        <div style={{display:"flex",justifyContent:'space-between',width:"100%"}}>
            <div className={`common-select-item-container ${finalSelectedState ? 'is-active' : ''}`}>

                <div className="common-select-avatar-wrapper">
                    <div
                        className="stacked-avatar"
                        style={{ backgroundColor: getNameColor(item.name) }}
                    >
                        {getInitials(item.name)}
                    </div>
                </div>

                <div className="common-select-details">
                    <div className="common-select-title">{item.name}</div>
                    <div className="common-select-subtitle">
                        {item.designationName || item.role || item.category || 'No Department'}
                    </div>
                </div>

            </div>
            {/* Render checkmark if selected */}
            {!showCheckbox && finalSelectedState && (
                <span className="select-checkmark" aria-label="selected">
                    ✔
                </span>
            )}
        </div>

    );
};

export default RichOption;