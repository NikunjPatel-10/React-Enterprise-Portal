import React from "react";
import {
    getInitials,
    getNameColor
} from "../../../../../core/utilities/constants/core.constant.ts";

export interface SystemUser {
    id: string | number;
    name: string;
    departmentId?: string;
    departmentName?: string;
    designationId?: string;
    designationName?: string;
    profileImage?: string | null;
    [key: string]: any;
}

interface SystemUserOptionProps {
    item: SystemUser;
    showCheckbox: boolean;
    selectedOptions?: SystemUser[];
    value?: string | string[] | number | number[];
}

const SystemUserOption: React.FC<SystemUserOptionProps> = ({
                                                               item,
                                                               showCheckbox,
                                                               selectedOptions = [],
                                                               value
                                                           }) => {
    const id = String(item.id);

    const isSelectedByValue = Array.isArray(value)
        ? value.map(String).includes(id)
        : String(value) === id;

    const isSelectedByObject = selectedOptions.some(
        opt => String(opt.id) === id
    );

    const isSelected = isSelectedByValue || isSelectedByObject;

    return (
        <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
            <div
                className={`common-select-item-container ${
                    isSelected ? "is-active" : ""
                }`}
            >
                {/* Avatar */}
                <div className="common-select-avatar-wrapper">
                    {item.profileImage ? (
                        <img
                            src={item.profileImage}
                            alt={item.name}
                            className="stacked-avatar-image"
                        />
                    ) : (
                        <div
                            className="stacked-avatar"
                            style={{ backgroundColor: getNameColor(item.name) }}
                        >
                            {getInitials(item.name)}
                        </div>
                    )}
                </div>

                {/* Details */}
                <div className="common-select-details">
                    <div className="common-select-title">
                        {item.name?.trim()}
                    </div>
                    <div className="common-select-subtitle">
                        {item.designationName ||
                            item.departmentName ||
                            "No Department"}
                    </div>
                </div>
            </div>

            {/* ✔ Checkmark */}
            {!showCheckbox && isSelected && (
                <span className="select-checkmark" aria-label="selected">
          ✔
        </span>
            )}
        </div>
    );
};

export default SystemUserOption;
