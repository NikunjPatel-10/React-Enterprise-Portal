import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./ResourceEnrichmentActivities.module.css";
import {
  EmptyBox,
  Filter,
  sortDownArrow,
  sortUpArrow,
} from "../../../../shared/utilities/assets/shared.assets";
import SearchBar from "../../../../shared/components/Inputs/SearchBar/SearchBar";
import ActivityFilterDrawer from "../ActivityFilterDrawer/ActivityFilterDrawer";
import { useDispatch, useSelector } from "react-redux";
import { applyFilters } from "../../utilities/helper/applyFilters";
import { setPage, setSearchQuery, setSort } from "../../utilities/slices/singleResourceActivityFilterSlice";
import { getCardComponent } from "../../../Activity/components/ActivityCardComponentRegistry/ActivityCardComponentRegistry";
import { Activity, resetActivities } from "../../utilities/slices/singleResourceActivitySlice";
import { RootState } from "@reduxjs/toolkit/query";
import { GroupedVirtuoso } from "react-virtuoso";
import { SortOrder } from "../../../../core/utilities/enums/core.enum";
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";

const ResourceEnrichmentActivities = () => {

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const dispatch = useDispatch();
  const filters = useSelector((state: RootState) => state.singleResourceActivityfilters);
  const [searchValue, setSearchValue] = useState('');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  const { data: singleResourceActivityList, hasMore, loading, error } = useSelector(
    (state: RootState) => state.singleResourceActivity
  );


  useEffect(() => {
    applyFilters(dispatch, filters);
  }, [dispatch]);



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
    dispatch(resetActivities());
    const newOrder = sortOrder === 'ASC' ? 'DESC' : 'ASC';
    setSortOrder(newOrder);
    dispatch(setSort(newOrder));
    applyFilters(dispatch, { ...filters, sort: newOrder });
  };



  const getDateLabel = (dateStr: string): string => {
    const now = new Date();
    const input = new Date(dateStr);

    // Set time to midnight for day-only comparison
    const nowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const inputDate = new Date(input.getFullYear(), input.getMonth(), input.getDate());

    const diff = Math.floor((nowDate.getTime() - inputDate.getTime()) / (1000 * 60 * 60 * 24));


    if (diff === 0) return "Today";
    if (diff === 1) return "Yesterday";
    if (diff <= 3) return `${diff} Days Ago`;
    if (diff <= 7) return "Last Week";

    return input.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const groupedActivities = useMemo(() => {
    const grouped: Record<string, Activity[]> = {};
    singleResourceActivityList.forEach((activity: any) => {
      const label = getDateLabel(activity.createdAt);
      if (!grouped[label]) grouped[label] = [];
      grouped[label].push(activity);
    });
    return grouped;
  }, [singleResourceActivityList]);


  // // Extract group labels & counts for Virtuoso
  const groupLabels = useMemo(() => Object.keys(groupedActivities), [groupedActivities]);

  const groupCounts = useMemo(() =>
    groupLabels.map(label => groupedActivities[label].length),
    [groupLabels, groupedActivities]
  );

  const allItems = useMemo(() =>
    groupLabels.flatMap(label => groupedActivities[label]),
    [groupLabels, groupedActivities]
  );


  return (
    <div className={styles.resourceEnrichmentWrapper}>
      <div className={styles.resourceEnrichmentHeader}>
        <div className={styles.rightSectionWrapper}>
          <div>
            <SearchBar searchValue={searchValue} onChange={handleSearch} />
          </div>
          <button className="icon-button" onClick={() => setSidebarOpen(true)}>
            <img src={Filter}  />
          </button>
          {sidebarOpen && (<ActivityFilterDrawer
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />)}
        </div>


        <div className={styles.resourceEnrichmentFilters}>
          {/* Sort Button */}
          <p className="">{STRINGS.CREATED_AT}</p>
          <button>
            <img 
            src={sortOrder === SortOrder.DESC ? sortUpArrow : sortDownArrow}
            height={25}
             alt="Filter" 
             onClick={handleSort} />
          </button>
        </div>

      </div>

      <div >
        <div style={{ height: "calc(100vh - 350px)" }}>
          {allItems.length > 0 ?(<GroupedVirtuoso
              style={{height: "100%"}}
              groupCounts={groupCounts}
              groupContent={(index) => (
                  <div className="activity-date-label">
                    {groupLabels[index]}
                  </div>
              )}
              itemContent={(index) => {
                const activity = allItems[index];
                const CardComponent = getCardComponent(activity.eventType);
                return CardComponent ? <CardComponent activity={activity}/> : null;
              }}
              // endReached={loadMore}
              components={{
                Footer: () => (
                    <div style={{padding: "1rem", textAlign: "center"}}>
                      {loading ? "Loading…" : hasMore ? "" : ""}
                    </div>
                ),
              }}
          />):(
              <div>
                <div className="empty-state" style={{display: "flex", alignItems: "center",paddingTop: "80px"}}>
                  <div className="empty-icon">{<span><img className="empty-icon" src={EmptyBox} alt="No Data"/></span>}</div>
                  <h3 className="empty-title">{STRINGS.NO_ACTIVITIES_FOUNT}</h3>
                  <p className="empty-description">{STRINGS.NO_ACTIVITIES_FOUNT_DESC}</p>
                </div>
              </div>
          )
          }
        </div>
      </div>
    </div>
  );
};

export default ResourceEnrichmentActivities;