import moment from "moment";
import { getActivityDateRange } from "./getActivityDataRange";

export function buildFilterPayload(filters: FilterState, page: number) {
    let startDate, endDate;
    if (filters.selectedLastActivity !== 'Custom') {
        const { startDate: start, endDate: end } = getActivityDateRange(filters.selectedLastActivity);
        startDate = start;
        endDate = end;
      } else {

        startDate = filters.customStartDate
          ? moment.utc(filters.customStartDate).startOf('day').format('YYYY-MM-DD[T]HH:mm:ss[Z]')
          : undefined;
        
        endDate = filters.customEndDate
          ? moment.utc(filters.customEndDate).endOf('day').format('YYYY-MM-DD[T]HH:mm:ss[Z]')
          : undefined;
        
      }
      
  
    return {
      resourceTypes: filters.selectedResourceType.length ? filters.selectedResourceType : [],
      userIds: filters.selectedSystemUsers.length ? filters.selectedSystemUsers : [],
      activityTypes: filters.selectedActivityTypes.length ? filters.selectedActivityTypes : [],
      fromDate:startDate,
      toDate:endDate,
      searchText: filters.searchQuery,
      page:filters.page,
      pageSize: filters.pageSize,
      sortBy:filters.sort
    };
  }