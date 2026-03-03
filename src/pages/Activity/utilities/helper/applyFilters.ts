import { fetchActivities } from "../services/activityService";
import { FilterState } from "../slices/filterSlice";

export async function applyFilters(dispatch, filters: FilterState | any) {
     dispatch(fetchActivities(filters));
  
  }