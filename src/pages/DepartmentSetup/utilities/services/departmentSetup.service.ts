import axiosInstance, { endpoints } from "../../../../utils/axios";
import { DesignationPayload } from "../model/departmentAndDesignation.model";




export const saveUpdateDesignation = (designationFormData:DesignationPayload)=>{
  return axiosInstance.post(endpoints.departmentAndDesignationSetup.saveUpdateDesignation,designationFormData,{
    screenName: 'create-designation', // Pass the screen name here
  })
}
 
