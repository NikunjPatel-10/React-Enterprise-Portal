// src/store/resourceTypesSlice.ts
import { createSlice } from '@reduxjs/toolkit';
import { fetchResourceTypes } from '../services/activityService';

interface ResourceType {
  resourceTypeCode: string;
  resourceTypeName: string;
  resourceTypeDescription: string;
}

interface ResourceTypesState {
  data: ResourceType[];
  loading: boolean;
  error: string | null;
}

const initialState: ResourceTypesState = {
  data: [],
  loading: false,
  error: null,
};

const resourceTypesSlice = createSlice({
  name: 'resourceTypes',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchResourceTypes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchResourceTypes.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchResourceTypes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch resource types';
      });
  },
});

export default resourceTypesSlice;