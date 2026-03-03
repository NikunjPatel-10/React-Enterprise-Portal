import { base64ToFile } from "../../../shared/utilities/functions/base64ToFile";
import axiosInstance, { endpoints } from "../../../utils/axios";
import { getProfileImageFile } from "../../Customer-Form/utilities/services/customer-form.service";
import { HSNQueryParams, QueryParams, TDSQueryParams } from "../models/product.model";





// Create Product
export const createProduct = (data: any) => {
    return axiosInstance.post(endpoints.product.save, data),{
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    };
};

// Change Product Status
export const  changeProductStatus = (data: any) => {
    return axiosInstance.post(endpoints.product.changeStatus, data);
}

// Get Single Product
export const getSingleProduct = ({productId, draftId}: any) => {
    return axiosInstance.post(endpoints.product.getSingleProduct, {productId, draftId});
}

// Get All Products
export const getAllProducts = (data: any) => {
    return axiosInstance.post(endpoints.product.getAllProducts, data);
}


export const getAllProductDDL = (data: any) => {
    return axiosInstance.post(endpoints.product.ddl, data);
}


// GST APIs
export const getAllGstTaxDDL  =  (params:QueryParams) => {
    return axiosInstance.get(`${endpoints.gstGroupMaster.getAllTaxDDL}?searchParam=${params.searchParam}&page=${params.page}&pageSize=${params.pageSize}&isActive=${params.isActive}`);
};
export const getAllGstGroupsDDL  =  (params:QueryParams) => {
    return axiosInstance.get(`${endpoints.gstGroupMaster.getAllGroupsDDL}?searchParam=${params.searchParam}&page=${params.page}&pageSize=${params.pageSize}&isActive=${params.isActive}`);
};


export const getAllGstCategoryDDL  =  (params:QueryParams) => {
     return axiosInstance.get(`${endpoints.gstCategoriesMaster.ddl}?searchParam=${params.searchParam}&page=${params.page}&pageSize=${params.pageSize}&isActive=${params.isActive}`);
};






// TDS-TCS APIs
export const getAllTdsTcsDDL  =  (params:TDSQueryParams) => {
    return axiosInstance.get(`${endpoints.tdsTcs.ddl}?searchParam=${params.searchParam}&type=${params.type}&page=${params.page}&pageSize=${params.pageSize}&isActive=${params.isActive}`);
};


//Formula Master DDl APIs
export const getAllFormulaMasterDDL  =  (params:QueryParams) => {
    return axiosInstance.get(`${endpoints.formula.ddl}?searchParam=${params.searchParam}&page=${params.page}&pageSize=${params.pageSize}&isActive=${params.isActive}`);
};



//HSN Code Master DDl APIs
export const getAllHSNCodeMasterDDL  =  (params:HSNQueryParams) => {
    return axiosInstance.get(`${endpoints.hsnSac.ddl}?searchParam=${params.searchParam}&type=${params.type}&page=${params.page}&pageSize=${params.pageSize}&isActive=${params.isActive}`);
};

//Stock Category APIs
export const getAllStockCategoryDDL  =  (params:QueryParams) => {
    return axiosInstance.get(`${endpoints.stockCategoriesMaster.ddl}?searchParam=${params.searchParam}&page=${params.page}&pageSize=${params.pageSize}&isActive=${params.isActive}`);
};

// Category APIs
export const getAllCategoryDDL  =  (params:QueryParams) => {
    return axiosInstance.get(`${endpoints.category.ddl}?searchParam=${params.searchParam}&page=${params.page}&pageSize=${params.pageSize}&isAllRequired=true`);
};


//Cost Center
export const getAllCostCenterDDL  =  (params:QueryParams) => {
    return axiosInstance.get(`${endpoints.costCenter.ddl}?searchParam=${params.searchParam}&page=${params.page}&pageSize=${params.pageSize}&isActive=${params.isActive}`);
};


//Unit DDL
export const getAllUnitDDL  =  (params:QueryParams) => {
    return axiosInstance.get(`${endpoints.unit.ddl}?searchParam=${params.searchParam}&page=${params.page}&pageSize=${params.pageSize}&isActive=${params.isActive}`);
};

//Branch DDL

export const getAllBranchDDL  =  (params:QueryParams) => {
    return axiosInstance.get(`${endpoints.branch.getBranchDDL}?searchParam=${params.searchParam}&page=${params.page}&pageSize=${params.pageSize}&isActive=${params.isActive}`);
};

export const getFileApi = async (val: string): Promise<File | null> => {
  if (val && typeof val === "string" && val !== "null") {
    try {
      const response = await getProfileImageFile(val);
      const res = response.data;
      if (res.rcode === 200) {
        return base64ToFile(
          res?.rdata?.fileBase64,
          res?.rdata?.fileName,
          res?.rdata?.fileType || "image/jpeg"
        );
      }
    } catch (error) {
      console.error("Error fetching image:", error);
    }
  }
  return null;
};