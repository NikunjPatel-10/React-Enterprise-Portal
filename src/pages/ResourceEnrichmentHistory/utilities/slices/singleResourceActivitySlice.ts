import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {  fetchActivityForResource } from '../services/activityService';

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

const singleResourceActivitySlice = createSlice({
  name: 'singleResourceActivity',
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
      .addCase(fetchActivityForResource.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchActivityForResource.fulfilled,
        (
          state,
          action: PayloadAction<{
            activities: Activity[];
            pageSize: number;
            totalCount?: number; 
          }>
        ) => {
          state.loading = false;
          state.data = action.payload.activities;
          state.hasMore =
            action.payload.activities.length === action.payload.pageSize &&
            (!action.payload.totalCount || state.data.length < action.payload.totalCount);
          state.totalCount = action.payload.totalCount;
        }
      )
      .addCase(fetchActivityForResource.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch activities';
        state.hasMore = false;
      });
  },
});

export const { resetActivities } = singleResourceActivitySlice.actions;
export default singleResourceActivitySlice;