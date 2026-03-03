 import {
   getAllBranchDDL,
   getAllCategoryDDL,
   getAllCostCenterDDL,
   getAllFormulaMasterDDL,
   getAllGstCategoryDDL,
   getAllGstGroupsDDL,
   getAllHSNCodeMasterDDL,
   getAllStockCategoryDDL,
   getAllTdsTcsDDL,
   getAllUnitDDL,
 } from "../services/product.service";
 import {
   HSNQueryParams,
   QueryParams,
   TDSQueryParams,
 } from "../models/product.model.ts";

  const defaultQueryParams: QueryParams = {
    searchParam: "",
    page: 1,
    pageSize: 100,
    isActive: true,
  };

  const defaultTDSQueryParams: TDSQueryParams = {
    ...defaultQueryParams,
    type: "TDS",
  };

  const defaultTCSQueryParams: TDSQueryParams = {
    ...defaultQueryParams,
    type: "TCS",
  };

  const defaultHSNQueryParams: HSNQueryParams = {
    ...defaultQueryParams,
    type: "HSN",
    isActive: true,
  };


  export const mapDDL = (response: any) =>
  (response || []).map((item: any) => ({
    value: item.displayValue,
    label: item.displayName,
  }));


  
export const TAB_API_MAP: Record<string, (() => Promise<any>)[]> = {
  "Tax Information": [
    () => getAllCategoryDDL(defaultQueryParams),
    () => getAllStockCategoryDDL(defaultQueryParams),
    () => getAllGstCategoryDDL(defaultQueryParams),
    () => getAllHSNCodeMasterDDL(defaultHSNQueryParams),
    () => getAllGstGroupsDDL(defaultQueryParams),
    () => getAllTdsTcsDDL(defaultTDSQueryParams),
    () => getAllTdsTcsDDL(defaultTCSQueryParams),
  ],
  "Unit Information": [
    () => getAllUnitDDL(defaultQueryParams),
  ],
  "Cost Information": [
    () => getAllCostCenterDDL(defaultQueryParams),
  ],
  "Inventory Configuration": [
    () => getAllBranchDDL(defaultQueryParams),
  ],
  "Trading Configuration": [
    () => getAllFormulaMasterDDL(defaultQueryParams),
  ],
};