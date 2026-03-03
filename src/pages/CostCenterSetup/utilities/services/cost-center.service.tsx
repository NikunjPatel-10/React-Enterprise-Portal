import axiosInstance, { endpoints } from "../../../../utils/axios";
import { IGetAllTdsTcsPayload, ITdsTCS } from "../../../TdsSetup/utilities/models/tds.model";
import { ICostCenter, IGetAllCostCenterPayload } from "../models/cost-center.model";

export const getAllCostCenter = (getAllCostCenterPayload:IGetAllCostCenterPayload) => {
  return axiosInstance.post(endpoints.costCenter.getAllCostCenter,getAllCostCenterPayload);
};

export const saveCostCenter = (costCenterPayload:ICostCenter ) => {
  return axiosInstance.post(endpoints.costCenter.saveAndUpdate, costCenterPayload)
}

export const getSingleCostCenter = (costCenterId: string) => {
  return axiosInstance.post(endpoints.costCenter.getSinglCostCenter, { costCenterId: costCenterId })
};