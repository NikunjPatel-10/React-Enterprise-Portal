import {FC, useMemo} from "react";
import {
    getInitials,
    getNameColor,
} from "../../../../../core/utilities/constants/core.constant";
import "../UserSearchableSelectInput.css";


export interface DesignationData {
    id: string;
    name: string;
    designationCode?: string;
    parentDesignationId?: string | null;
    parentDepartmentId?: string | null;
    reportingId?: string | null;
    salaryCode?: string;
    workingFromTime?: string;
    workingToTime?: string;
    workingHours?: number;
    rolesResponsibilities?: string;
    root?: boolean;
}


interface DesignationOptionProps {
    item: DesignationData;
    showCheckbox: boolean;
    selectedOptions?: DesignationData[];
    value?: string | number | Array<string | number>;
}

/* ================= Component ================= */

const DesignationOption: FC<DesignationOptionProps> = ({
                                                           item,
                                                           showCheckbox,
                                                           selectedOptions = [],
                                                           value,
                                                       }) => {
    const itemId = String(item.id);

    /* ===== Selection Logic (same pattern) ===== */

    const isValueSelected = useMemo(() => {
        if (Array.isArray(value)) {
            return value.map(String).includes(itemId);
        }
        return value !== undefined && String(value) === itemId;
    }, [value, itemId]);

    const isObjectSelected = useMemo(
        () => selectedOptions.some(opt => String(opt.id) === itemId),
        [selectedOptions, itemId]
    );

    const isSelected = isValueSelected || isObjectSelected;

    /* ================= Render ================= */

    return (
        <div className={`branch-option-wrapper ${isSelected ? "is-active" : ""}`}>
            {/* ===== Left Content ===== */}
            <div className="branch-content-left branch-options-container">
                {/* Avatar */}
                <div className="common-select-avatar-wrapper">
                    <div
                        className="stacked-avatar"
                        style={{
                            backgroundColor: getNameColor(item.name),
                        }}
                    >
                        {getInitials(item.name)}
                    </div>
                </div>

                {/* Designation Info */}
                <div className="branch-details">
                    <div className="branch-header">
                        <span className="branch-name">{item.name}</span>
                        {item.designationCode && (
                            <span className="branch-code-badge">
                                {" "}
                                ({item.designationCode})
                            </span>
                        )}
                    </div>

                    {item.rolesResponsibilities && (
                        <div className="branch-location">
                            {item.rolesResponsibilities}
                        </div>
                    )}

                    {(item.workingFromTime || item.workingToTime) && (
                        <div className="branch-location">
                            {item.workingFromTime} - {item.workingToTime}
                            {item.workingHours && ` (${item.workingHours} hrs)`}
                        </div>
                    )}
                </div>
            </div>

            {/* ===== Right Content ===== */}
            <div className="branch-content-right">
                <span
                    className={`check-icon option-variant ${
                        !showCheckbox && isSelected ? "visible" : "hidden"
                    }`}
                >
                    ✓
                </span>
            </div>
        </div>
    );
};

export default DesignationOption;
