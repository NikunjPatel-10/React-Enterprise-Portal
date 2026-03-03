import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance, { endpoints } from '../../../../utils/axios';
import { Activity } from '../slices/activitiesSlice';
import { buildFilterPayload } from '../helper/filterPayload';
import { FilterState } from '../slices/filterSlice';





export const fetchActivities = createAsyncThunk(
    'activities/fetch',
    async (filters: FilterState) => {
        try {
            const payload = buildFilterPayload(filters, filters.page);
            const response = await axiosInstance.post(endpoints.activity.getActivityList,payload);
            const { rdata } = response.data; 
      return {
        activities: rdata as Activity[],
        pageSize: payload.pageSize,
          page: payload.page,
        totalCount:response.data.pagination.totalRecords
      };
        } catch (error) {

            throw error;
        }
    }
);

export const fetchActivityById = createAsyncThunk(
    'singleActivities/fetch',
    async (activityId: string) => {
        try {
            const response = await axiosInstance.post(endpoints.activity.getActivityById,{
                activityId : activityId
            });
      return response.data.rdata; 
        } catch (error) {

            throw error;
        }
    }
);

export const fetchResourceTypes = createAsyncThunk(
    'resourceTypes/fetch',
    async () => {
        const response = await axiosInstance.post(endpoints.activity.getAllResourceType);
       
        return response.data.rdata;
    }
);

export const fetchActivityTypes = createAsyncThunk(
    'activityTypes/fetch',
    async () => {
        const response = await axiosInstance.post(endpoints.activity.getAllActivityTypes);
        return response.data.rdata;
    }
);

// fetchSystemUsers already exists, but ensuring it's there (with pagination support)
export const fetchSystemUsers = createAsyncThunk(
    'systemUsers/fetch',
    async () => {
        const response = await axiosInstance.post(endpoints.systemUser.getSystemUser, {
            isActive: 'INACTIVE',
            isImportant: '',
            searchText: '',
            createdBy: '',
            designationId: '',
            departmentId: '',
            branchId: '',
            page: '',
            pageSize: '',
        });
        return response.data.rdata; 
    })