import axiosInstance, { endpoints } from "../../../../utils/axios";
import { globalKeyValue } from "../models/global-key.model";

interface SystemUser {
    searchText: string,
    page: number,
    size: number
  }

export const getAllKeyValue = (moduleId:number,keyName:string)=>{
    return axiosInstance.get(`${endpoints.globalKeyManagement.getKeyValue}?moduleId=${moduleId}&keyName=${keyName}`)
}

export const saveGlobalKey = (saveGlobalKeyFormData:globalKeyValue)=>{
    return axiosInstance.post(endpoints.globalKeyManagement.saveGlobalKey,saveGlobalKeyFormData)
}

export const deleteKeyMaster = (keyMasterId:any)=>{
    return axiosInstance.delete(`${endpoints.globalKeyManagement.deleteKeyMaster}`,{data:keyMasterId})
}



