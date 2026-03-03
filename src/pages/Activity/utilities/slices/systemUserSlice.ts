// src/store/systemUsersSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { fetchSystemUsers } from '../services/activityService';

interface SystemUser {
  id: string;
  name: string;
  email: string;
}

interface Pagination {
  totalPage: number;
  totalRecords: number;
  currentPage: number;
  recordsPerPage: number;
}

interface SystemUsersState {
  data: SystemUser[];
  pagination: Pagination | null;
  loading: boolean;
  error: string | null;
  searchText: string;
  page: number;
}

const initialState: SystemUsersState = {
  data: [],
  pagination: null,
  loading: false,
  error: null,
  searchText: '',
  page: 1,
};

const systemUsersSlice = createSlice({
  name: 'systemUsers',
  initialState,
  reducers: {
    setSearchText: (state, action: PayloadAction<string>) => {
      state.searchText = action.payload;
      state.page = 1;
      state.data = []; 
    },
    incrementPage: (state) => {
      state.page += 1;
    },
    resetUsers: (state) => {
      state.data = [];
      state.page = 1;
      state.searchText = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSystemUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSystemUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;

      })
      .addCase(fetchSystemUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ;
      });
  },
});

export const { setSearchText, incrementPage, resetUsers } = systemUsersSlice.actions;
export default systemUsersSlice;