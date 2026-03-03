import React, {useEffect, useMemo, useState} from "react";
import "./SystemUserFilterDrawer.css";
import {STRINGS} from "../../../../core/utilities/constants/strings";
import Button from "../../../../shared/components/Buttons/Button";
import Overlay from "../../../../shared/components/Overlay/Overlay";
import {CloseCircle} from "../../../../shared/utilities/assets/shared.assets";
import CommonSearchableSelect
    from "../../../../shared/components/Inputs/CommonSearchableSelectInput/CommonSearchableSelect.tsx";

interface FilterSidebarProps {
    isOpen: boolean;
    onClose: () => void;
    branchId: string;
    onApplyFilters: (filters: { branchNames: string }) => void;
    branchList: any
}

const SystemUserFilterDrawer: React.FC<FilterSidebarProps> = ({
                                                                  isOpen,
                                                                  onClose,
                                                                  onApplyFilters,
                                                                  branchId,
                                                                  branchList}) => {
    const [allBranches, setAllBranches] = useState<any[]>([]);
    const [branchSearch, setBranchSearch] = useState("");
    const [selectedBranch, setSelectedBranch] = useState<string>("");

    useEffect(() => {
        if (!branchList?.length) return;
        const mapped = branchList.map((b:any) => ({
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
    }, [branchList]);


    useEffect(() => {
        if (branchId) {
            setSelectedBranch(String(branchId));
        }
    }, [branchId]);


    const filteredBranches = useMemo(() => {
        if (!branchSearch) return allBranches;

        return allBranches.filter(
            (b) =>
                b.name.toLowerCase().includes(branchSearch.toLowerCase()) ||
                b.branchCode?.toLowerCase().includes(branchSearch.toLowerCase()) ||
                b.city?.toLowerCase().includes(branchSearch.toLowerCase())
        );
    }, [branchSearch, allBranches]);



    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const branch = allBranches.find((b) => b.id === selectedBranch);

        onApplyFilters({
            branchNames: branch?.name || "",
        });
        onClose();
    };

    const handleReset = () => {
        setSelectedBranch("");
        setBranchSearch("");
        onApplyFilters({
            branchNames: "",
        });
        onClose();
    };

    return (
        <Overlay isActive={isOpen} dismisable={onClose}>
            <div className={`sidebar ${isOpen ? "open" : ""}`} onClick={(e) => e.stopPropagation()}>
                <div className="filter-header">
                    <h3 className="filter-title">{STRINGS.FILTERS}</h3>
                    <button className="close-button" onClick={onClose}>
                        <img src={CloseCircle}/>
                    </button>
                </div>

                <span className="filter-divider"></span>
                <form onSubmit={handleSubmit} className="form-wrapper">
                    <div className="form-input-wrapper">

                        {/* BRANCH */}
                        <CommonSearchableSelect
                            label="Branch"
                            value={selectedBranch}
                            labelKey={"name"}
                            onChange={setSelectedBranch}
                            items={filteredBranches}
                            onSearchChange={setBranchSearch}
                            hasMore={false}
                            behavior={"single-select-search"}
                            variant="standard"
                            placeholder={"Select Branch"}
                            optionVariant="branch"
                        />

                    </div>

                    <div className="sidebar-actions">
                        <Button variant="tertiary" onClick={handleReset}>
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

export default SystemUserFilterDrawer;
