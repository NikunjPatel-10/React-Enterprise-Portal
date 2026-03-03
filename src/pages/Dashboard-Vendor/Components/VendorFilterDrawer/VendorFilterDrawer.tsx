import React, {
    useEffect,
    useState,
    useCallback,
    useMemo,
} from "react";
import "./VendorFilterDrawer.css";
import {STRINGS} from "../../../../core/utilities/constants/strings";
import Button from "../../../../shared/components/Buttons/Button";
import Overlay from "../../../../shared/components/Overlay/Overlay";
import {CloseCircle} from "../../../../shared/utilities/assets/shared.assets";
import {
    getAllBranch,
    getSystemUser,
} from "../../../../shared/utilities/services/shared.service";
import CommonSearchableSelect from
        "../../../../shared/components/Inputs/CommonSearchableSelectInput/CommonSearchableSelect";

interface VendorFilterDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    branchId: string | null;
    createdById: string | null;
    onApplyFilters: (filters: {
        branchId: string;
        createdById: string;
    }) => void;
}

const PAGE_SIZE = 5;

const VendorFilterDrawer: React.FC<VendorFilterDrawerProps> = ({
                                                                   isOpen,
                                                                   onClose,
                                                                   onApplyFilters,
                                                                   branchId,
                                                                   createdById,
                                                               }) => {
    /* ------------------------------------------------------------------
     * Branch State (API + Client-side search)
     * ------------------------------------------------------------------ */
    const [selectedBranch, setSelectedBranch] = useState<string>("");

    /* ------------------------------------------------------------------
     * User State (API + Pagination)
     * ------------------------------------------------------------------ */
    const [selectedUser, setSelectedUser] = useState<string>("");






    /* ------------------------------------------------------------------
     * Defaults
     * ------------------------------------------------------------------ */
    useEffect(() => {
        if (branchId) setSelectedBranch(String(branchId));
        if (createdById) setSelectedUser(String(createdById));
    }, [branchId, createdById]);


    /* ------------------------------------------------------------------
     * Submit / Reset
     * ------------------------------------------------------------------ */
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        onApplyFilters({
            branchId: selectedBranch,
            createdById: selectedUser,
        });

        onClose();
    };

    const handleReset = () => {
        setSelectedBranch("");
        setSelectedUser("");
        onApplyFilters({
            branchId: "",
            createdById: "",
        });

        onClose();
    };

    /* ------------------------------------------------------------------
     * UI
     * ------------------------------------------------------------------ */
    return (
        <Overlay isActive={isOpen} dismisable={onClose}>
            <div
                className={`sidebar ${isOpen ? "open" : ""}`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="filter-header">
                    <h3 className="filter-title">{STRINGS.FILTERS}</h3>
                    <button className="close-button" onClick={onClose}>
                        <img src={CloseCircle} alt="Close"/>
                    </button>
                </div>

                <span className="filter-divider"/>

                <form onSubmit={handleSubmit} className="form-wrapper">
                    <div className="form-input-wrapper">
                        {/* BRANCH */}
                        <CommonSearchableSelect
                            label={STRINGS.BRANCH_SELECT_LABEL}
                            value={selectedBranch}
                            onChange={setSelectedBranch}
                            hasMore={false}
                            behavior={"single-select-search"}
                            variant="standard"
                            placeholder={STRINGS.BRANCH_SELECT_PLACEHOLDER_TEXT}
                            optionVariant="branch"
                        />

                        {/* USER (PAGINATED) */}
                        <CommonSearchableSelect
                            label={STRINGS.SYSTEM_USER_LABEL}
                            value={selectedUser}
                            onChange={setSelectedUser}
                            behavior={"single-select-search"}
                            variant="standard"
                            placeholder={STRINGS.SYSTEM_USER_PLACEHOLDER_TEXT}
                            optionVariant="system-user"
                        />
                    </div>

                    <div className="sidebar-actions">
                        <Button variant="tertiary" type="button" onClick={handleReset}>
                            Reset
                        </Button>
                        <Button variant="primary" type="submit">
                            {STRINGS.APPLY_FILTER}
                        </Button>
                    </div>
                </form>
            </div>
        </Overlay>
    );
};

export default VendorFilterDrawer;
