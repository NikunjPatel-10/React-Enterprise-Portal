import axiosInstance, { endpoints } from "../../../../utils/axios";

interface DynamicFormSchema {
  screenName: string;
}
interface EmployeeFormDraft {
  employeeId: string;
  draftId: string;
}

export const saveEmployeeSchema = (employeeSchema: any) => {
  return axiosInstance.post(endpoints.dynamicJson.save, employeeSchema);
};

export const getEmployeeSchema = (DynamicFormSchema: DynamicFormSchema) => {
  return axiosInstance.post(endpoints.dynamicJson.get + '/' + DynamicFormSchema.screenName);
};

export const saveEmployeeFormDraft = (formSchema: any) => {
  return axiosInstance.post(endpoints.employee.saveDraft, formSchema);
};

export const submitEmployeeForm = (formSchema: any) => {
  return axiosInstance.post(endpoints.employee.submit, formSchema);
};

export const getEmployeeFormDraft = (EmployeeFormDraft:EmployeeFormDraft) => {
  return axiosInstance.post(endpoints.employee.getDraft,EmployeeFormDraft);
};


export const getProfileImageFile = (profileImageId:string)=> {
    return axiosInstance.get(`${endpoints.getFile}/${profileImageId}`)
}
