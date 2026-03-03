import axiosInstance, { endpoints } from "../../../../utils/axios";

interface DynamicFormSchema {
  screenName: string;
}
interface CustomerFormDraft {
  customerId: string;
  draftId: string;
}

export const saveCustomerSchema = (customerSchema: any) => {
  return axiosInstance.post(endpoints.dynamicJson.save + '/' + customerSchema.screenName, customerSchema);
};

export const getCustomerSchema = (DynamicFormSchema: DynamicFormSchema) => {
  return axiosInstance.post(endpoints.dynamicJson.get + '/' + DynamicFormSchema.screenName);
};

export const saveCustomerFormDraft = (formSchema: any) => {
  return axiosInstance.post(endpoints.customer.saveDraft, formSchema);
};

export const submitCustomerForm = (formSchema: any) => {
  return axiosInstance.post(endpoints.customer.submit, formSchema);
};

export const getCustomerFormDraft = (CustomerFormDraft: any) => {
  return axiosInstance.post(endpoints.customer.getDraft,CustomerFormDraft);
};


export const getProfileImageFile = (profileImageId:string)=> {
    return axiosInstance.get(`${endpoints.getFile}/${profileImageId}`)
}


export const getAllCustomer = () => {
  return axiosInstance.get(endpoints.customer.ddl+'?includeInactive=false');
};