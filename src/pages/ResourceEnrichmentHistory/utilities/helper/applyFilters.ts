import { fetchActivityForResource } from "../services/activityService";
import { FilterState } from "../slices/singleResourceActivityFilterSlice";
import { buildFilterPayload } from "./filterPayload";

export function applyFilters(dispatch, filters: FilterState) {
  if (filters.selectedResourceType && filters.selectedResourceId) {
    return dispatch(fetchActivityForResource(filters));
  }
  return Promise.resolve();
}