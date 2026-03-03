import { useCallback, useEffect, useState } from "react";
import {
    fetchBranches,
    fetchCustomers,
    fetchDepartments,
    fetchDesignations,
    fetchEmployees,
    fetchVendors,
    fetchSystemUser,
} from "../api/selectApis.tsx";
import { OptionVariant } from "../model/user-role-setup.model.ts";

const apiMap: Record<OptionVariant, Function | null> = {
    branch: fetchBranches,
    employee: fetchEmployees,
    customer: fetchCustomers,
    vendor: fetchVendors,
    department: fetchDepartments,
    designation: fetchDesignations,
    rich: null,
    "name-only": null,
    detailed: null,
    "system-user": fetchSystemUser,
};

export const useAutoSelectData = (
    optionVariant: OptionVariant,
    enableSearch: boolean,
    paginationEnabled: boolean = false,
    pageSize: number = 100,
    dependsOn: string,   // ⭐ changed name for clarity
    designationToExclude: string,
    showAllOptionOnBranchField: boolean,
) => {


    const [items, setItems] = useState<any[]>([]);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const [hasMore, setHasMore] = useState(paginationEnabled);
    const [loading, setLoading] = useState(false);

    /** ================== MAIN FETCH ================== **/
    const fetchData = useCallback(
        async (isNew: boolean) => {
            const apiFn = apiMap[optionVariant];
            if (!apiFn) return;

            // ⛔ Stop designation call if department not loaded yet
            if (optionVariant === "designation" && !dependsOn) {
                return;
            }


            setLoading(true);

            const currentPage = paginationEnabled
                ? (isNew ? 1 : page)
                : 1;

            const res = await apiFn({
                search,
                page: currentPage,
                pageSize: paginationEnabled ? pageSize : undefined,
                parentDepartmentId: dependsOn,
                designationToExclude,
                showAllOptionOnBranchField,
            });

            const newList = res?.data || [];

            setItems(prev => (isNew ? newList : [...prev, ...newList]));

            if (paginationEnabled) {
                setHasMore(Boolean(res?.hasMore));
                setPage(currentPage + 1);
            } else {
                setHasMore(false);
            }

            setLoading(false);
        },
        [optionVariant, search, page, paginationEnabled, pageSize, dependsOn, designationToExclude]
    );

    /** ================== RESET WHEN PARENT CLEARS ================== **/
    useEffect(() => {
        if (!dependsOn) {
            // parent not selected → clear options
            setItems([]);
            setPage(1);
            return;
        }

        // parent changed → refetch
        setPage(1);
        fetchData(true);

    }, [dependsOn]);


    /** ================== INITIAL LOAD ================== **/
    useEffect(() => {
        if (!dependsOn && optionVariant === "designation") return; // prevent auto-load
        fetchData(true);
    }, [optionVariant, paginationEnabled]);


    /** ================== SEARCH DEBOUNCE ================== **/
    useEffect(() => {
        if (!enableSearch) return;

        const timer = setTimeout(() => {
            setPage(1);
            fetchData(true);
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    /** ================== API RETURN ================== **/
    return {
        items,
        hasMore,
        loading,
        setSearch,
        loadMore: paginationEnabled ? () => fetchData(false) : undefined,

        /** helper functions (optional) */
        reset: () => {
            setItems([]);
            setPage(1);
        },
        refresh: () => {
            setPage(1);
            fetchData(true);
        }
    };
};
