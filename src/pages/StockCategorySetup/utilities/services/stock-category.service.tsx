import axiosInstance, {endpoints} from "../../../../utils/axios";

export interface StockCategoryRequest {
  searchParam: string;
  isActive: boolean;
  page: number;
  pageSize: number;
  sortDir: string;
  sortBy: string;
}

export interface StockCategory {
  categoryId: string;
  categoryName: string;
  isLedgerAccRequired: boolean;
  isActive: boolean;
  description: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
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
  return axiosInstance.post<StockCategoryResponse>(endpoints.stockCategoriesMaster.stockCategoriesMasterList, request);
};

export interface AddStockCategoryRequest {
  categoryId: string | null;
  categoryName: string;
  isActive: boolean;
  isLedgerAccRequired: boolean;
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
  return axiosInstance.post<AddStockCategoryResponse>(endpoints.stockCategoriesMaster.add, request);
};

export const getSingleStockCategory = (categoryId: string) => {
  return axiosInstance.post(endpoints.stockCategoriesMaster.getStockCategoryId, { categoryId: categoryId });
}
