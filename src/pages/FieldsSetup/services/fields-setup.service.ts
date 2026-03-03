import axiosInstance, { endpoints } from "../../../utils/axios";
import { IGetAllFieldsPayload, ISaveFieldPayload } from "../utilities/models/create-field.model";

export const getAllFields = (getAllFieldsPayload:IGetAllFieldsPayload) => {
  return axiosInstance.post(endpoints.fields.getAllFields,getAllFieldsPayload);
};

export const saveNotes = (fieldsPayload: ISaveFieldPayload) => {
  return axiosInstance.post(endpoints.fields.saveAndUpdate, fieldsPayload)
}

export const getSingleField = (fieldId: string) => {
  return axiosInstance.post(endpoints.fields.singleField, { fieldId: fieldId });
}