import axiosInstance, { endpoints } from "../../../../utils/axios"
import { roleRoleSetupPayload } from "../model/user-role-setup.model"



export const saveUserRole = (roleRoleSetupPayload:roleRoleSetupPayload) => {
    return axiosInstance.post(endpoints.systemUser.saveSystemUser, roleRoleSetupPayload)
  }