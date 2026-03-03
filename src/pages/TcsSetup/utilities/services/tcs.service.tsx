import axiosInstance, { endpoints } from "../../../../utils/axios";
import { IGetAllTdsTcsPayload, ITdsTCS } from "../../../TdsSetup/utilities/models/tds.model";

export const getAllTcs = (getAllTdsPayload:IGetAllTdsTcsPayload) => {
  return axiosInstance.post(endpoints.tdsTcs.getAllTdsTcs,getAllTdsPayload);
};

export const saveTcs = (tdsPayload: ITdsTCS) => {
  return axiosInstance.post(endpoints.tdsTcs.saveAndUpdate, tdsPayload)
}

export const getSingleTcs = (tdsId: string) => {
  return axiosInstance.post(endpoints.tdsTcs.getSingleTdsTcs, { tdsTcsId: tdsId })
};