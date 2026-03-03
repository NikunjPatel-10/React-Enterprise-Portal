import { createSlice } from '@reduxjs/toolkit';
import { fetchActivities } from '../services/activityService';

export interface Activity {
  activityId: string;
  enterpriseId: string;
  eventType: string;
  message: string;
  userInfo: {
    userId: string;
    userName: string;
    email: string;
  };
  resourceId: string;
  resourceType: string;
  resourceInfoForCard: {
    gst: string;
    pan: string;
    legalName: string;
    activeStatus?: string;
  };
  metaInfo: {
    ip: string;
    location: string;
  };
  moduleId: number;
  subModuleId: number;
  menuId: number;
  subMenuId: number;
  createdAt: string;
  updatedAt: string;
}

interface ActivitiesState {
  data: Activity[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  totalCount?: number;
}

const initialState: ActivitiesState = {
  data: [],
  loading: false,
  error: null,
  hasMore: true,
  totalCount: undefined,
};

const activitiesSlice = createSlice({
  name: 'activities',
  initialState,
  reducers: {
    resetActivities(state) {
      state.data = [];
      state.hasMore = true;
      state.totalCount = undefined;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
        .addCase(fetchActivities.pending, (state) => {
          state.loading = true;
          state.error = null;
        })

        .addCase(fetchActivities.fulfilled, (state, action) => {
          state.loading = false;

          const {
            activities,
            totalCount,
            page,
            pageSize,
          } = action.payload;

          /* ===============================
           * 🔥 IMPORTANT FIX
           * =============================== */

          if (page === 1) {
            // 🔁 First page OR filter change
            state.data = activities;
          } else {
            // 🔁 Infinite scroll
            state.data = [...state.data, ...activities];
          }

          const totalFetched = state.data.length;

          state.hasMore = totalCount
              ? totalFetched < totalCount
              : activities.length === pageSize;

          state.totalCount = totalCount;
        })

        .addCase(fetchActivities.rejected, (state, action) => {
          state.loading = false;
          state.error = action.error.message || 'Failed to fetch activities';
          state.hasMore = false;
        });
  },
});

export const { resetActivities } = activitiesSlice.actions;
export default activitiesSlice;
