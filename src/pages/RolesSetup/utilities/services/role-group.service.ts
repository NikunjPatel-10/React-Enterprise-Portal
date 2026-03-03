import axiosInstance, { endpoints } from "../../../../utils/axios";
import {roleGroup, getAllRoleGroupPayload} from '../model/role-group.model'






export const saveRoleGroup = (roleGroup:roleGroup) => {
  return axiosInstance.post(endpoints.systemRoleGroup.saveRoleGroup, roleGroup)
}


