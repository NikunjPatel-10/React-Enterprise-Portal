import axiosInstance, { endpoints } from "../../../../utils/axios";
import { fetchOwnershipPayload, ownershipPayload } from "../model/ownership.model";




 
export const getAllOwnershipType = () => {
  return axiosInstance.post(endpoints.ownership.getAllOwnershipType);
};


export const saveUpdateOwnership = (ownershipPayload:ownershipPayload)=>{
  return axiosInstance.post(endpoints.ownership.saveAndUpdate,ownershipPayload)
}

export const fetchOwnership = (fetchOwnershipPayload:fetchOwnershipPayload)=>{
  return axiosInstance.post(endpoints.ownership.fetchOwnership,fetchOwnershipPayload)
}


export const saveTagApi = (data:any)=>{
  return axiosInstance.post(endpoints.tag.saveTag,data)
}

export const mapTagApi = (data:any)=>{
  return axiosInstance.post(endpoints.tag.mapTag,data)
}

export const unmapTagApi = (data:any)=>{
  return axiosInstance.post(endpoints.tag.unmapTag,data)
}




export const getTagListApi = ()=>{
  return axiosInstance.get(endpoints.tag.getDDl+ '?searchParam=&includeInactive=true')
}

export const getTagByResourceListApi = (data:any)=>{
  return axiosInstance.post(endpoints.tag.getByResource,data)
}

