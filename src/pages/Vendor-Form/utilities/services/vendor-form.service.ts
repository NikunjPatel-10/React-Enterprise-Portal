import axiosInstance, { endpoints } from "../../../../utils/axios";

interface DynamicFormSchema {
  screenName: string;
}
interface VendorFormDraft {
  vendorId: string;
  draftId: string;
}

export const saveCustomerSchema = (customerSchema: any) => {
  return axiosInstance.post(endpoints.dynamicJson.save + '/' + customerSchema.screenName, customerSchema);
};

export const getVendorSchema = (DynamicFormSchema: DynamicFormSchema) => {
  return axiosInstance.post(endpoints.dynamicJson.get + '/' + DynamicFormSchema.screenName);

};

export const getVendorFormDraft = (VendorFormDraft:VendorFormDraft) => {
  return axiosInstance.post(endpoints.vendor.getDraft,VendorFormDraft);
};
