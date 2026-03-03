import axiosInstance, { endpoints } from "../../../../utils/axios";
import { QueryParams } from "../../../ProductSetup/models/product.model";
import { IGetAllCategoryPayload } from "../models/category.model";





export const saveCategory = (data: any) => {
    return axiosInstance.post(endpoints.category.add, data);
}

export const getAllCategory = (getAllCategoryPayload:IGetAllCategoryPayload) => {
    return axiosInstance.post(endpoints.category.getAllCategory,getAllCategoryPayload);
  };


export const getAllCategoryDDL  =  (params:QueryParams) => {
    return axiosInstance.get(`${endpoints.category.ddl}?searchParam=${params.searchParam}&page=${params.page}&pageSize=${params.pageSize}&isAllRequired=true`);
};

export const getSingleCategory = (categoryId: string) => {
    return axiosInstance.post(endpoints.category.getCategoryById, { categoryId: categoryId });
  }
