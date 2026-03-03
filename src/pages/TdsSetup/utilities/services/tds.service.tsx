import axiosInstance, { endpoints } from "../../../../utils/axios";
import {  IGetAllTdsTcsPayload, ITdsTCS } from "../models/tds.model";

export const getAllTds = (getAllTdsPayload:IGetAllTdsTcsPayload) => {
  return axiosInstance.post(endpoints.tdsTcs.getAllTdsTcs,getAllTdsPayload);
};

export const saveTds = (tdsPayload: ITdsTCS) => {
  return axiosInstance.post(endpoints.tdsTcs.saveAndUpdate, tdsPayload)
}

export const getSingleTds = (tdsId: string) => {
  return axiosInstance.post(endpoints.tdsTcs.getSingleTdsTcs, { tdsTcsId: tdsId })
};