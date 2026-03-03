/* Activities.tsx */
import { useMemo, useRef, useState, useCallback, useEffect } from "react";
import "./Activities.css";
import SearchBar from "../../../../shared/components/Inputs/SearchBar/SearchBar";
import { useDispatch, useSelector } from "react-redux";
import { GroupedVirtuoso } from "react-virtuoso";
import { getCardComponent } from "../ActivityCardComponentRegistry/ActivityCardComponentRegistry";
import {
  setPage,
  setSearchQuery,
  setSort,
} from "../../utilities/slices/filterSlice";
import {
  sortDownArrow,
  sortUpArrow,
} from "../../../../shared/utilities/assets/shared.assets";
import { applyFilters } from "../../utilities/helper/applyFilters";
import { Activity } from "../../utilities/model/activity.model";
import { resetActivities } from "../../utilities/slices/activitiesSlice";
import { SortOrder } from "../../../../core/utilities/enums/core.enum";
import { RootState } from "@reduxjs/toolkit/query";
import { useActivityUrlSync } from "../../utilities/hooks/useActivityUrlSync";

type Grouped = Record<string, Activity[]>;

const Activities = ({ onPageChange }: any) => {
  const dispatch = useDispatch();


  const filters = useSelector((state: RootState) => state.filters);
  const { data: activityList, hasMore, loading } = useSelector(
    (state: RootState) => state.activities
  );
    // ---- URL ↔ Redux sync (handles back/forward) ----
    const { handlePageChange, handlePageSizeChange,isRestored } =
    useActivityUrlSync();

  // Local UI state synced from Redux state
  const [searchValue, setSearchValue] = useState(filters.searchQuery);
  const [sortOrder, setSortOrder] = useState(filters.sort);
  const virtuosoRef = useRef<any>(null);



  


  // Sync when Redux state changes (back/forward, direct URL change)
  useEffect(() => {
    setSearchValue(filters.searchQuery);
  }, [filters.searchQuery]);

  useEffect(() => {
    setSortOrder(filters.sort);
  }, [filters.sort]);

  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);
  const handleSearch = (value: string) => {
    setSearchValue(value);
    dispatch(setSearchQuery(value));

    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

    debounceTimeout.current = setTimeout(() => {
      dispatch(resetActivities());
      dispatch(setPage(1));
      applyFilters(dispatch, { ...filters, searchQuery: value, page: 1 });
    }, 300);
  };

  const handleSort = () => {
    const newOrder = sortOrder === "ASC" ? "DESC" : "ASC";
    setSortOrder(newOrder);
    dispatch(resetActivities());
    dispatch(setSort(newOrder));
    dispatch(setPage(1));
    applyFilters(dispatch, { ...filters, sort: newOrder, page: 1 });
  };


  const getDateLabel = (dateStr: string): string => {
    const now = new Date();
    const input = new Date(dateStr);

    const nowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const inputDate = new Date(
      input.getFullYear(),
      input.getMonth(),
      input.getDate()
    );

    const diff = Math.floor(
      (nowDate.getTime() - inputDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diff === 0) return "Today";
    if (diff === 1) return "Yesterday";
    if (diff <= 3) return `${diff} Days Ago`;
    if (diff <= 7) return "Last Week";

    return input.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const groupedActivities = useMemo<Grouped>(() => {
    const grouped: Grouped = {};
    activityList.forEach((activity: Activity) => {
      const label = getDateLabel(activity.createdAt);
      if (!grouped[label]) grouped[label] = [];
      grouped[label].push(activity);
    });
    return grouped;
  }, [activityList]);

  // Extract group labels & counts for Virtuoso
  const groupLabels = useMemo(() => Object.keys(groupedActivities), [groupedActivities]);

  const groupCounts = useMemo(() =>
    groupLabels.map(label => groupedActivities[label].length),
    [groupLabels, groupedActivities]
  );

  const allItems = useMemo(() =>
    groupLabels.flatMap(label => groupedActivities[label]),
    [groupLabels, groupedActivities]
  );

  const loadMore = useCallback(() => {
    if (hasMore && !loading) {
      const nextPage = filters.page + 1;
      console.log("nextPage", nextPage)
      dispatch(setPage(nextPage));
      // onPageChange(nextPage);
      applyFilters(dispatch, { ...filters, page: nextPage });
    }
  }, [hasMore, loading, filters]);

    useEffect(() => {
    if (!isRestored) return;
  
    const page = filters.page;
    const pageSize = filters.pageSize;
    const expectedItems = page * pageSize;
  
    console.log("RESTORE → expecting items:", expectedItems);
    console.log("Current allItems:", allItems.length);
  
    // Wait until Redux has loaded all pages (1..page)
    if (allItems.length < expectedItems) {
      return; // wait — effect will run again when allItems updates
    }
  
    const index = (page - 1) * pageSize;
  
    const scrollNow = () => {
      const ref = virtuosoRef.current;
      if (!ref) return false;
  
      try {
        // Try object API first
        ref.scrollToIndex?.({
          index,
          align: "start",
          behavior: "auto",
        });
        return true;
      } catch {
        // Try numeric API fallback
        ref.scrollToIndex?.(index);
        return true;
      }
    };
  
    // 3-stage scroll retry (Virtuoso sometimes isn't ready yet)
    if (!scrollNow()) {
      requestAnimationFrame(() => {
        if (!scrollNow()) {
          setTimeout(() => scrollNow(), 50);
        }
      });
    }
  }, [
    isRestored,
    allItems.length,  
    filters.page,
    filters.pageSize
  ]);
  
  const updatePageFromScroll = useCallback((startIndex: number) => {
    if (!isRestored) return;  // prevent override during restoration
  
    const pageSize = filters.pageSize;
    const newPage = Math.floor(startIndex / pageSize) + 1;
  
    if (newPage !== filters.page) {
      dispatch(setPage(newPage));
    }
  }, [isRestored, filters.pageSize, filters.page]);
  



  return (
    <div className="recent-activities-container">
      <div className="recent-activities-header">
        <div className="searchbar-wrapper">
          <SearchBar searchValue={searchValue} onChange={handleSearch} />
        </div>
        <button onClick={handleSort} title="Toggle sort order">
          <img
            src={sortOrder === SortOrder.DESC ? sortUpArrow : sortDownArrow}
            height={25}
            alt="Sort"
          />
        </button>
      </div>

      {/* ✅ STICKY DATE LABELS via GroupedVirtuoso */}
        <GroupedVirtuoso
        ref={virtuosoRef}
          style={{ height: "100%" }}
          groupCounts={groupCounts}
          groupContent={(index) => (
            <div className="activity-date-label">
              {groupLabels[index]}
            </div>
          )}
          itemContent={(index) => {
            const activity = allItems[index];
            const CardComponent = getCardComponent(activity.eventType);
            return CardComponent ? <CardComponent activity={activity} /> : null;
          }}
          endReached={loadMore}
          
          components={{
            Footer: () => (
              <div style={{ padding: "1rem", textAlign: "center" }}>
                {loading ? "Loading…" : hasMore ? "" : "No more activities"}
              </div>
            ),
         
          }}
        />
      </div>
  );
};

export default Activities;