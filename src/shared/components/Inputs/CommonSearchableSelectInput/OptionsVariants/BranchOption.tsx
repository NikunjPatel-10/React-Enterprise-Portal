import {FC, useMemo} from "react";
import {
    getInitials,
    getNameColor,
} from "../../../../../core/utilities/constants/core.constant";
import "../UserSearchableSelectInput.css";

interface BranchItem {
    id: string | number;
    name: string;
    branchCode?: string;
    city?: string;
    state?: string;
    gstNumber?: string;
    panNumber?: string;
    pinCode?: string;
}

interface BranchOptionProps {
    item: BranchItem;
    showCheckbox: boolean;
    selectedOptions?: BranchItem[];
    value?: string | number | Array<string | number>;
    disabled?: boolean;
}

const BranchOption: FC<BranchOptionProps> = ({
                                                 item,
                                                 showCheckbox,
                                                 selectedOptions = [],
                                                 value,
                                             }) => {
    const itemId = String(item.id);

    /** Check selection via value prop */
    const isValueSelected = useMemo(() => {
        if (Array.isArray(value)) {
            return value.map(String).includes(itemId);
        }
        return value !== undefined && String(value) === itemId;
    }, [value, itemId]);

    /** Check selection via selectedOptions */
    const isObjectSelected = useMemo(
        () => selectedOptions.some(opt => String(opt.id) === itemId),
        [selectedOptions, itemId]
    );

    const isSelected = isValueSelected || isObjectSelected;

    return (
        <div className={`branch-option-wrapper ${isSelected ? "is-active" : ""}`}>
            {/* Left Content */}
            <div className="branch-content-left branch-options-container">
                {/* Avatar */}
                <div className="common-select-avatar-wrapper">
                    <div
                        className="stacked-avatar"
                        style={{
                            backgroundColor: getNameColor(item.branchCode ?? "BR"),
                        }}
                    >
                        {getInitials(item.branchCode ?? "BR")}
                    </div>
                </div>

                {/* Details */}
                <div className="branch-details ddl-text-wrapper ddl-flex-row">
                    <div className="branch-header ddl-truncate-text" >
                        <span className="branch-name ">{item.name}</span>
                        {item.branchCode && (
                            <span className="branch-code-badge">{" "}({item.branchCode})</span>
                        )}
                    </div>

                    {(item.city || item.state || item.pinCode) && (
                        <div className="branch-location ddl-flex-row">
                            <span className={"ddl-truncate-text"}>
                                 {[item.city, item.state]
                                     .filter(Boolean)
                                     .join(", ")}
                                {item.pinCode && ` - ${item.pinCode}`}
                            </span>

                        </div>
                    )}

                    <div className="branch-tax-info ddl-flex-row">
                        <span className="ddl-truncate-text">
                        {item.gstNumber ? (
                            <span>{item.gstNumber}</span>
                        ) : item.panNumber ? (
                            <span>{item.panNumber}</span>
                        ) : (
                            <span className="no-tax-info"/>
                        )}
                        </span>
                    </div>
                </div>


            </div>

            {/* Right Content */}
            <div className="branch-content-right">
                <span
                    className={`check-icon option-variant ${
                        !showCheckbox && isSelected ? "visible" : "hidden"
                    }`}
                >✓</span>
            </div>
        </div>
    );
};

export default BranchOption;
