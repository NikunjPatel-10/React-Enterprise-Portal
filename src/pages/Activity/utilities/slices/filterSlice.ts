import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface FilterState {
  selectedResourceType: string[];
  selectedSystemUsers: string[]; 
  selectedActivityTypes: string[]; 
  selectedLastActivity: string; 
  customStartDate: string | null; 
  customEndDate: string | null;
  searchQuery: string; 
  sort:string
  page: number;
  pageSize:number
}

const initialState: FilterState = {
  selectedResourceType: [],
  selectedSystemUsers: [],
  selectedActivityTypes: [],
  selectedLastActivity: 'Last Week', // Default
  customStartDate: null,
  customEndDate: null,
  searchQuery: '',
  page: 1,
  pageSize: 25,
  sort:'DESC'
};

const filtersSlice = createSlice({
  name: 'filters',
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
    setPageSize: (state, action: PayloadAction<number>) => {
      state.pageSize = action.payload;
    },

    // NEW – replace **all** filter fields in one go (used when restoring from URL)
    replaceAll: (state, action: PayloadAction<Partial<FilterState>>) => {
      return { ...state, ...action.payload };
    },



  },
});

export const {setResourceType,setSystemUsers,setActivityTypes,setLastActivity,setCustomStartDate,setCustomEndDate,setSearchQuery,resetFilters,setPage, setSort,setPageSize,   
  replaceAll } = filtersSlice.actions;
export default filtersSlice;