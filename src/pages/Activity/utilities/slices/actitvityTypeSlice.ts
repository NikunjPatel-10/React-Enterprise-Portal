// src/store/activityTypesSlice.ts
import { createSlice } from '@reduxjs/toolkit';
import { fetchActivityTypes } from '../services/activityService';

interface ActivityType {
  activityTypeCode: string;
  activityTypeName: string;
  activityTypeDescription: string;
}

interface ActivityTypesState {
  data: ActivityType[];
  loading: boolean;
  error: string | null;
}

const initialState: ActivityTypesState = {
  data: [],
  loading: false,
  error: null,
};

const activityTypesSlice = createSlice({
  name: 'activityTypes',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchActivityTypes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchActivityTypes.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchActivityTypes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch activity types';
      });
  },
});

export default activityTypesSlice;