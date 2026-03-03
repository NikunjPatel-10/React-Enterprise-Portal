import {useLocation, useNavigate, useSearchParams} from "react-router-dom";
import "./RecentActivity.css";
import { getCardComponent } from "../../../../Activity/components/ActivityCardComponentRegistry/ActivityCardComponentRegistry";
import { ROUTES } from "../../../../../core/utilities/constants/routes";
import { EmptyBox } from "../../../../../shared/utilities/assets/shared.assets";
import { GroupedVirtuoso } from "react-virtuoso";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { Activity } from "../../../../Activity/utilities/model/activity.model";
import {
    setPage,
    setResourceType,
} from "../../../../Activity/utilities/slices/filterSlice";
import { applyFilters } from "../../../../Activity/utilities/helper/applyFilters";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@reduxjs/toolkit/query";
import {STRINGS} from "../../../../../core/utilities/constants/strings.tsx";

interface RecentActivitiesProps {
    resourceTypes: string[];
}

type Grouped = Record<string, Activity[]>;

const RecentActivities = ({ resourceTypes }: RecentActivitiesProps) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const activeTab = searchParams.get("mainTab") || "Dashboard";
    const virtuosoRef = useRef<any>(null);
    const dispatch = useDispatch();

    const filters = useSelector((state: RootState) => state.filters);
    const { data: activityList, hasMore, loading } = useSelector(
        (state: RootState) => state.activities
    );
    /* ---------------------------------- */
    /* Apply resource type filter */
    /* ---------------------------------- */

    useEffect(() => {
        dispatch(setResourceType(resourceTypes));
        dispatch(setPage(1));

        applyFilters(dispatch, {
            ...filters,
            selectedResourceType: resourceTypes,
            page: 1,
        });
    }, []);

    /* ---------------------------------- */
    /* Grouping */
    /* ---------------------------------- */

    const getDateLabel = (dateStr: string): string => {
        const now = new Date();
        const input = new Date(dateStr);
        const diff =
            (new Date(now.toDateString()).getTime() -
                new Date(input.toDateString()).getTime()) /
            (1000 * 60 * 60 * 24);

        if (diff === 0) return "Today";
        if (diff === 1) return "Yesterday";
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
            grouped[label] = grouped[label] || [];
            grouped[label].push(activity);
        });
        return grouped;
    }, [activityList]);

    const groupLabels = Object.keys(groupedActivities);
    const groupCounts = groupLabels.map(
        (label) => groupedActivities[label].length
    );
    const allItems = groupLabels.flatMap(
        (label) => groupedActivities[label]
    );

    /* ---------------------------------- */
    /* Infinite scroll */
    /* ---------------------------------- */

    const loadMore = useCallback(() => {
        if (!hasMore || loading) return;

        const nextPage = filters.page + 1;
        dispatch(setPage(nextPage));

        applyFilters(dispatch, { ...filters, page: nextPage });
    }, [filters, hasMore, loading]);

    /* ---------------------------------- */
    /* Render */
    /* ---------------------------------- */

    return (
        <div className="recent-activity-container">
            <div className="recent-activity-header">
                <h2>Recent Activities</h2>

                {activityList.length > 0 && (
                    <p
                        style={{ cursor: "pointer" }}
                        onClick={() =>
                            navigate(
                                `${ROUTES.ACTIVITY}?mainTab=${activeTab}&resourceType=${resourceTypes.join(
                                    ","
                                )}`
                            )
                        }
                    >
                        View All
                    </p>
                )}
            </div>

            {activityList.length > 0 ? (
                <GroupedVirtuoso
                    ref={virtuosoRef}
                    style={{ height: "100%" }}
                    groupCounts={groupCounts}
                    groupContent={(index) => (
                        <div>
                        </div>
                    )}
                    itemContent={(index) => {
                        const activity = allItems[index];
                        const CardComponent = getCardComponent(activity.eventType);
                        return CardComponent ? (
                            <CardComponent activity={activity} />
                        ) : null;
                    }}
                    endReached={loadMore}
                    components={{
                        Footer: () => (
                            <div style={{ textAlign: "center", padding: "1rem" }}>
                                {loading ? "Loading…" : hasMore ? "" : "No more activities"}
                            </div>
                        ),
                    }}
                />
            ) : (
                <div className="empty-state" style={{paddingTop: "7rem"}}>
                    <img src={EmptyBox} alt="No Data" />
                    <h3>{STRINGS.NO_ACTIVITIES_FOUNT}</h3>
                    <p>{STRINGS.NO_ACTIVITIES_FOUNT_RECENT_DESC}</p>
                </div>
            )}
        </div>
    );
};

export default RecentActivities;
