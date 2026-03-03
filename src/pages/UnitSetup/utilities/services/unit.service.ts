import axiosInstance, { endpoints } from "../../../../utils/axios";
import { IGetAllUnitPayload, IUnit } from "../models/unit.model";

export const getAllUnits = (getAllUnitsPayload:IGetAllUnitPayload) => {
  return axiosInstance.post(endpoints.unit.getAllUnits,getAllUnitsPayload);
};

export const saveUnit = (unitPayload: IUnit) => {
  return axiosInstance.post(endpoints.unit.saveAndUpdate, unitPayload)
}


export const getSingleUnit = (unitId: string) => {
  return axiosInstance.post(endpoints.unit.getSingleUnit, { unitId: unitId });
}