import React, {useEffect, useState, useCallback, useMemo} from "react";
import "./EmployeeFilterDrawer.css";
import {STRINGS} from "../../../../core/utilities/constants/strings";
import Button from "../../../../shared/components/Buttons/Button";
import Overlay from "../../../../shared/components/Overlay/Overlay";
import {CloseCircle} from "../../../../shared/utilities/assets/shared.assets";
import {
    getAllBranch,
    getSystemUser,
} from "../../../../shared/utilities/services/shared.service";
import CommonSearchableSelect
    from "../../../../shared/components/Inputs/CommonSearchableSelectInput/CommonSearchableSelect";

interface EmployeeFilterDrawerProps {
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

const EmployeeFilterDrawer: React.FC<EmployeeFilterDrawerProps> = ({
                                                                       isOpen,
                                                                       onClose,
                                                                       onApplyFilters,
                                                                       branchId,
                                                                       createdById,
                                                                   }) => {
    /* ------------------------------------------------------------------
     * Branch State (API + Client-side search)
     * ------------------------------------------------------------------ */
    const [allBranches, setAllBranches] = useState<any[]>([]);
    const [branchSearch, setBranchSearch] = useState("");
    const [selectedBranch, setSelectedBranch] = useState<string>("");

    /* ------------------------------------------------------------------
     * User State (API + Server-side pagination)
     * ------------------------------------------------------------------ */
    const [users, setUsers] = useState<any[]>([]);
    const [selectedUser, setSelectedUser] = useState<string>("");
    const [userSearch, setUserSearch] = useState("");
    const [page, setPage] = useState(1);
    const [hasMoreUsers, setHasMoreUsers] = useState(true);
    const [loadingUsers, setLoadingUsers] = useState(false);

    /* ------------------------------------------------------------------
     * Fetch Branches
     * ------------------------------------------------------------------ */
    const fetchBranches = async () => {
        try {
            const res = await getAllBranch();

            if (res?.data?.rcode === 200) {
                const mapped = res.data.rdata
                    .filter((b: any) => b.displayValue !== "ALL")
                    .map((b: any) => ({
                        id: String(b.displayValue),
                        name: b.displayName,
                        branchCode: b.branchCode,
                        city: b.city,
                        state: b.state,
                        gstNumber: b.gstNumber,
                        panNumber: b.panNumber,
                        pinCode: b.pinCode,
                        branchType: b.branchType,
                        registeredAddress: b.registeredAddress,
                    }));

                setAllBranches(mapped);
            }
        } catch (e) {
            console.error("Branch fetch failed", e);
        }
    };

    /* ------------------------------------------------------------------
     * Fetch Users (Paginated)
     * ------------------------------------------------------------------ */
    const fetchUsers = useCallback(
        async (search: string, pageNo: number, isNew: boolean) => {
            if (pageNo === 1) setLoadingUsers(true);

            try {
                const res = await getSystemUser({
                    searchText: search,
                    page: pageNo,
                    size: PAGE_SIZE,
                });

                if (res?.data?.rcode === 200) {
                    const data = res.data.rdata.map((u: any) => ({
                        id: String(u.userId),
                        name: u.name,
                        departmentName: u.departmentName,
                        designationId: u.designationId,
                        designationName: u.designationName,
                        profileImage: u.profileImage,
                    }));

                    setUsers((prev) => (isNew ? data : [...prev, ...data]));
                    setHasMoreUsers(data.length === PAGE_SIZE);
                    setPage(pageNo);
                }
            } catch (e) {
                console.error("User fetch failed", e);
            } finally {
                setLoadingUsers(false);
            }
        },
        []
    );

    /* ------------------------------------------------------------------
     * Init on Open
     * ------------------------------------------------------------------ */
    useEffect(() => {
        if (!isOpen) return;
        fetchBranches();
        fetchUsers("", 1, true);
    }, [isOpen, fetchUsers]);

    /* ------------------------------------------------------------------
     * Debounced User Search
     * ------------------------------------------------------------------ */
    useEffect(() => {
        if (!isOpen) return;
        if (userSearch === "") return;
        const t = setTimeout(() => {
            fetchUsers(userSearch, 1, true);
        }, 500);

        return () => clearTimeout(t);
    }, [userSearch, isOpen, fetchUsers]);

    /* ------------------------------------------------------------------
     * Defaults
     * ------------------------------------------------------------------ */
    useEffect(() => {
        if (branchId) setSelectedBranch(String(branchId));
        if (createdById) setSelectedUser(String(createdById));
    }, [branchId, createdById]);

    /* ------------------------------------------------------------------
     * Client-side Branch Search
     * ------------------------------------------------------------------ */
    const filteredBranches = useMemo(() => {
        if (!branchSearch) return allBranches;

        return allBranches.filter(
            (b) =>
                b.name?.toLowerCase().includes(branchSearch.toLowerCase()) ||
                b.branchCode?.toLowerCase().includes(branchSearch.toLowerCase()) ||
                b.city?.toLowerCase().includes(branchSearch.toLowerCase())
        );
    }, [branchSearch, allBranches]);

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
        setBranchSearch("");
        setUserSearch("");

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
                            labelKey={"name"}
                            onChange={setSelectedBranch}
                            items={filteredBranches}
                            onSearchChange={setBranchSearch}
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
                            labelKey={"name"}
                            onChange={setSelectedUser}
                            items={users}
                            onSearchChange={setUserSearch}
                            onLoadMore={() =>
                                hasMoreUsers &&
                                !loadingUsers &&
                                fetchUsers(userSearch, page + 1, false)
                            }
                            hasMore={hasMoreUsers}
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

export default EmployeeFilterDrawer;
