import axiosInstance, {endpoints} from "../../../../utils/axios";

export interface StockCategoryRequest {
  searchParam: string;
  isActive: boolean;
  page: number;
  pageSize: number;
  sort: string;
}

export interface StockCategory {
  categoryId: string;
  categoryName: string;
  isLedgerAccRequired: boolean;
  isActive: boolean;
  description: string;
  createdBy: string;
  createdAt: string;
  updatedBy: string;
  updatedAt: string;
}

export interface StockCategoryResponse {
  displayMessage: string | null;
  pagination: {
    totalPage: number;
    totalRecords: number;
    currentPage: number;
    recordsPerPage: number;
  };
  rdata: StockCategory[];
  rcode: number;
  rstatus: string;
  rmsg: string;
}

export const getStockCategories = (request: StockCategoryRequest) => {
  return axiosInstance.post<StockCategoryResponse>(endpoints.gstCategoriesMaster.gstCategoriesMasterList, request);
};

export interface AddStockCategoryRequest {
  categoryId: string | null;
  categoryName: string;
  isActive: boolean;
  isLedgerAccRequired?: boolean;
  description: string;
}

export interface AddStockCategoryResponse {
  displayMessage: string | null;
  rdata: StockCategory | null;
  rcode: number;
  rstatus: string;
  rmsg: string;
}

export const addStockCategory = (request: AddStockCategoryRequest) => {
  return axiosInstance.post<AddStockCategoryResponse>(endpoints.gstCategoriesMaster.add, request);
};


export const getSingleGstCategory = (gstCategoryId: number) => {
  return axiosInstance.post(endpoints.gstCategoriesMaster.getSingleGstCategory, { categoryId: gstCategoryId });
}
