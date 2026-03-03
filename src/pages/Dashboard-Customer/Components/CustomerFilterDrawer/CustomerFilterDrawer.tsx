import React, { useEffect, useState, } from "react";
import "./CustomerFilterDrawer.css";
import { STRINGS } from "../../../../core/utilities/constants/strings";
import Button from "../../../../shared/components/Buttons/Button";
import Overlay from "../../../../shared/components/Overlay/Overlay";
import { CloseCircle } from "../../../../shared/utilities/assets/shared.assets";
import CommonSearchableSelect from "../../../../shared/components/Inputs/CommonSearchableSelectInput/CommonSearchableSelect";

interface FilterSidebarProps {
    isOpen: boolean;
    onClose: () => void;
    branchId: string | null;
    createdById: string | null;
    onApplyFilters: (filters: {
        branchId: string;
        createdById: string;
    }) => void;
}


const CustomerFilterDrawer: React.FC<FilterSidebarProps> = ({
                                                                isOpen,
                                                                onClose,
                                                                onApplyFilters,
                                                                branchId,
                                                                createdById,
                                                            }) => {
    /* ------------------------------------------------------------------
     * Branch State (Internal API + Client Search)
     * ------------------------------------------------------------------ */
    const [allBranches, setAllBranches] = useState<any[]>([]);
    const [branchSearch, setBranchSearch] = useState("");
    const [selectedBranch, setSelectedBranch] = useState<string>("");



    /* ------------------------------------------------------------------
     * User State (Internal API + Server-side Pagination)
     * ------------------------------------------------------------------ */
    const [users, setUsers] = useState<any[]>([]);
    const [selectedUser, setSelectedUser] = useState<string>("");
    const [userSearch, setUserSearch] = useState("");



    useEffect(() => {
        if (branchId && allBranches.length > 0) {
            const exists = allBranches.some(b => String(b.id) === String(branchId));
            if (exists) {
                setSelectedBranch(String(branchId));
            }
        }
    }, [branchId, allBranches]);

    useEffect(() => {
        if (createdById && users.length > 0) {
            const exists = users.some(u => String(u.id) === String(createdById));
            if (exists) {
                setSelectedUser(String(createdById));
            }
        }
    }, [createdById, users]);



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
        setBranchSearch("");
        setUserSearch("");
        onApplyFilters({ branchId: "", createdById: "" });
        onClose();
    };

    return (
        <Overlay isActive={isOpen} dismisable={onClose}>
            <div className={`sidebar ${isOpen ? "open" : ""}`} onClick={(e) => e.stopPropagation()}>
                <div className="filter-header">
                    <h3 className="filter-title">{STRINGS.FILTERS}</h3>
                    <button className="close-button" onClick={onClose}>
                        <img src={CloseCircle} alt="Close" />
                    </button>
                </div>

                <span className="filter-divider" />

                <form onSubmit={handleSubmit} className="form-wrapper">
                    <div className="form-input-wrapper">
                        {/* BRANCH SELECT */}
                        <CommonSearchableSelect
                            label={STRINGS.BRANCH_SELECT_LABEL}
                            value={selectedBranch}
                            onChange={setSelectedBranch}
                            behavior={"single-select-search"}
                            variant="standard"
                            placeholder={STRINGS.BRANCH_SELECT_PLACEHOLDER_TEXT}
                            optionVariant="branch"
                        />

                        {/* USER SELECT (PAGINATED) */}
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
                        <Button variant="tertiary" type="button" onClick={()=>handleReset()}>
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

export default CustomerFilterDrawer;