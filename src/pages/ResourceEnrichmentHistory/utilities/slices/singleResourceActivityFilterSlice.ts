import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface FilterState {
  selectedResourceType: string[];
  selectedResourceId:string;
  selectedSystemUsers: string[]; 
  selectedActivityTypes: string[];
  selectedActivityId:string; 
  selectedLastActivity: string; 
  customStartDate: string | null; 
  customEndDate: string | null;
  searchQuery: string; 
  sort:string
  page: number;
}

const initialState: FilterState = {
  selectedResourceType: [],
  selectedResourceId:'',
  selectedSystemUsers: [],
  selectedActivityTypes: [],
  selectedActivityId:'',
  selectedLastActivity: '', 
  customStartDate: null,
  customEndDate: null,
  searchQuery: '',
  page: 1,
  sort:'DESC'
};

const singleResourceActivityfilterSlice = createSlice({
  name: 'singleResourceActivityfilters',
  initialState,
  reducers: {
    setResourceType: (state, action: PayloadAction<string[]>) => {
      state.selectedResourceType = action.payload;
    },
    setSystemUsers: (state, action: PayloadAction<string[]>) => {
      state.selectedSystemUsers = action.payload;
    },
    setActivityTypes: (state, action: PayloadAction<string[]>) => {
      state.selectedActivityTypes = action.payload;
    },
    setActivityId: (state, action: PayloadAction<string>) => {
      state.selectedActivityId = action.payload;
    },
    setResourceId: (state, action: PayloadAction<string>) => {
      state.selectedResourceId = action.payload;
    },
    setLastActivity: (state, action: PayloadAction<string>) => {
      state.selectedLastActivity = action.payload;
      if (action.payload !== 'Custom') {
        state.customStartDate = null;
        state.customEndDate = null;
      }
    },
    setCustomStartDate: (state, action: PayloadAction<string | null>) => {
      state.customStartDate = action.payload;
    },
    setCustomEndDate: (state, action: PayloadAction<string | null>) => {
      state.customEndDate = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    resetFilters: (state) => {
      return { ...initialState };
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    setSort: (state, action: PayloadAction<string>) => {
      state.sort = action.payload;
    },

  },
});

export const {setResourceType,setResourceId,setSystemUsers,setActivityTypes,setLastActivity,setCustomStartDate,setCustomEndDate,setSearchQuery,resetFilters,setPage, setSort,setActivityId } = singleResourceActivityfilterSlice.actions;
export default singleResourceActivityfilterSlice;