import { createSlice } from '@reduxjs/toolkit';
import {fetchActivityById } from '../services/activityService';





const initialState: any = {
  data: null,
  loading: false,
  error: null,
  hasMore: true,
  totalCount: undefined,
};

const singleActivitySlice = createSlice({
  name: 'singleActivity',
  initialState,
  reducers: {
  },
  extraReducers: (builder) => {
    builder
     .addCase(fetchActivityById.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(fetchActivityById.fulfilled, (state, action) => {
            state.loading = false;
            state.data = action.payload;
          })
          .addCase(fetchActivityById.rejected, (state, action) => {
            state.loading = false;
            state.error = action.error.message || 'Failed to fetch activity types';
          });
  },
});

export default singleActivitySlice;