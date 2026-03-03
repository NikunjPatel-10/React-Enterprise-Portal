import { createAsyncThunk } from '@reduxjs/toolkit';
import { buildFilterPayload } from '../helper/filterPayload';
import { FilterState } from '../slices/singleResourceActivityFilterSlice';
import { Activity } from '../slices/singleResourceActivitySlice';
import axiosInstance, { endpoints } from '../../../../utils/axios';





export const fetchActivityForResource = createAsyncThunk(
    'activities/fetch',
    async (filters: FilterState) => {
        try {
            const payload = buildFilterPayload(filters, filters.page);
            const response = await axiosInstance.post(endpoints.activity.getActivityByResource,payload);
            const { rdata, totalCount } = response.data; 
      return {
        activities: rdata as Activity[],
        pageSize: payload.pageSize,
        totalCount, 
      };
        } catch (error) {

            throw error;
        }
    }
);

