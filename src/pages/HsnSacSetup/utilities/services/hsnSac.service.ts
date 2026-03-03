import axiosInstance, { endpoints } from "../../../../utils/axios";
import { IGetAllHsnSacPayload, IHsnSac } from "../models/hsnSac.model";

export const getAllHsnSac = (getAllHsnSacPayload:IGetAllHsnSacPayload) => {
  return axiosInstance.post(endpoints.hsnSac.getAllHsnSac,getAllHsnSacPayload);
};

export const saveHsnSac = (hsnSacPayload: IHsnSac) => {
  return axiosInstance.post(endpoints.hsnSac.saveAndUpdate, hsnSacPayload)
}

export const getSingleHsnSac = (hsnSacId: string) => {
  return axiosInstance.post(endpoints.hsnSac.getSingleHsnSac, { hsnSacId: hsnSacId });
}