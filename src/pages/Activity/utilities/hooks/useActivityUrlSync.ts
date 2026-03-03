import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { RootState } from "@reduxjs/toolkit/query";
import { applyFilters } from "../helper/applyFilters";
import { resetActivities } from "../slices/activitiesSlice";
import { replaceAll, setPage, setPageSize } from "../slices/filterSlice";

export const useActivityUrlSync = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useDispatch();
  const filters = useSelector((state: RootState) => state.filters);

  const [isRestored, setIsRestored] = useState(false);
  const hasRestored = useRef(false);

  /* ============================================================
   * 1️⃣ RESTORE REDUX STATE FROM URL (ON FIRST LOAD / BACK)
   * ============================================================
   */


  useEffect(() => {
    const restored = {
      selectedResourceType:
          searchParams.get("resourceType")?.split(",") || [],
      selectedSystemUsers:
          searchParams.get("systemUsers")?.split(",").filter(Boolean) || [],
      selectedActivityTypes:
          searchParams.get("activityTypes")?.split(",").filter(Boolean) || [],
      selectedLastActivity:
          searchParams.get("lastActivity") || "Last Week",
      customStartDate: searchParams.get("startDate") || null,
      customEndDate: searchParams.get("endDate") || null,
      searchQuery: searchParams.get("search") || "",
      sort: searchParams.get("sort") || "DESC",

      // 🔥 ACTIVITIES PAGINATION (NAMESPACED)
      page: Number(searchParams.get("activityPage") || 1),
      pageSize: Number(searchParams.get("activityPageSize") || 25),
    };

    dispatch(replaceAll(restored));
    dispatch(resetActivities());

    applyFilters(dispatch, restored).then(() => {
      hasRestored.current = true;
      setIsRestored(true);
      console.log("selectedResourceType",restored.selectedResourceType);

      // 🔥 FORCE URL SYNC (ACTIVITY PAGINATION ONLY)
      const params: Record<string, string> = {
        resourceType: restored.selectedResourceType.join(","),
        activityPage: String(restored.page),
        activityPageSize: String(restored.pageSize),
        sort: restored.sort,
      };

      if (restored.selectedSystemUsers.length)
        params.systemUsers = restored.selectedSystemUsers.join(",");

      if (restored.selectedActivityTypes.length)
        params.activityTypes = restored.selectedActivityTypes.join(",");

      if (restored.selectedLastActivity !== "Last Week")
        params.lastActivity = restored.selectedLastActivity;

      if (restored.customStartDate)
        params.startDate = restored.customStartDate;

      if (restored.customEndDate)
        params.endDate = restored.customEndDate;

      if (restored.searchQuery)
        params.search = restored.searchQuery;

      setSearchParams(params, { replace: true });
    });
  }, []);

  /* ============================================================
   * 2️⃣ SYNC REDUX → URL (AFTER RESTORE ONLY)
   * ============================================================
   */
  useEffect(() => {
    if (!hasRestored.current) return;

     console.log(filters.selectedResourceType,"filters.selectedResourceType",String(filters.page))
    const params: Record<string, string> = {
      resourceType: filters.selectedResourceType.join(","),
      activityPage: String(filters.page),
      activityPageSize: String(filters.pageSize),
      sort: filters.sort,
    };

    if (filters.selectedSystemUsers.length)
      params.systemUsers = filters.selectedSystemUsers.join(",");

    if (filters.selectedActivityTypes.length)
      params.activityTypes = filters.selectedActivityTypes.join(",");

    if (filters.selectedLastActivity !== "Last Week")
      params.lastActivity = filters.selectedLastActivity;

    if (filters.customStartDate)
      params.startDate = filters.customStartDate;

    if (filters.customEndDate)
      params.endDate = filters.customEndDate;

    if (filters.searchQuery)
      params.search = filters.searchQuery;

    setSearchParams(params, { replace: true });
  }, [filters]);

  /* ============================================================
   * 3️⃣ PAGINATION HANDLERS (ACTIVITIES ONLY)
   * ============================================================
   */
  const handlePageChange = (page: number) => {
    dispatch(setPage(page));
    dispatch(resetActivities());
    applyFilters(dispatch, { ...filters, page });
  };

  const handlePageSizeChange = (size: number) => {
    dispatch(setPageSize(size));
    dispatch(setPage(1));
    dispatch(resetActivities());
    applyFilters(dispatch, { ...filters, page: 1, pageSize: size });
  };

  return {
    handlePageChange,
    handlePageSizeChange,
    isRestored,
  };
};
