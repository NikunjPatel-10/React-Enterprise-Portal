import axiosInstance, { endpoints } from "../../../utils/axios"
import { getAllRoleGroupPayload} from '../model/role-group.model'

interface SystemUser {
    searchText: string,
    page: number,
    size: number
  }

export const getProfileImageFile = (profileImageId:string)=> {
    return axiosInstance.get(`${endpoints.getFile}/${profileImageId}`)
}

export const getCountries = () => {
    return axiosInstance.get('/enterprise/enterprise/countries')
}

export const getStates = (countryId: string | number) => {
    return axiosInstance.get(endpoints.states,{
      params: { countryId }
    })
}

export const getCities = (stateId: string | number) => {
    return axiosInstance.get('/enterprise/enterprise/cities', {
        params: { stateId }
    })
}

export const getAllDepartmentAndDesignation = () => {
    return axiosInstance.get(endpoints.departmentAndDesignationSetup.getAllDepartmentAndDesignation,{
      screenName: 'departmentAndDesignation', // Pass the screen name here
    });
  };

  export const getAllDepartment = () => {
    return axiosInstance.get(endpoints.departmentAndDesignationSetup.getDepartmentDDL,{
      screenName: 'create-department', // Pass the screen name here
    });
  };

  export const getAllDesignation = () => {
    return axiosInstance.get(endpoints.departmentAndDesignationSetup.getDesignationDDl,{
      screenName: 'create-designation', // Pass the screen name here
    });
  };
  export const getAllBranch = () => {
    return axiosInstance.get(endpoints.branch.getBranchDDL,{
      screenName: '', // Pass the screen name here
    });
  };
  export const getAllGst = () => {
    return axiosInstance.get(endpoints.branch.getBranchDDL,{
      screenName: '', // Pass the screen name here
    });
  };

  export const getAllBooksddlApi = () => {
    return axiosInstance.get(`${endpoints.bookSetting.getAllBooksddl}?isActive=true`);
  }


export const getSystemUser = (systemUserPayload:SystemUser)=>{
    return axiosInstance.post(endpoints.systemUser.getSystemUser,systemUserPayload)
}

export const getAllRoleGroups = (getAllRoleGroupPayload:getAllRoleGroupPayload) => {
    return axiosInstance.post(endpoints.systemRoleGroup.getAllRoleGroup,getAllRoleGroupPayload);
  };

export const getModuleMenuRole = (serachParams:any) => {
  return axiosInstance.get(`${endpoints.systemRoleGroup.moduleMenuRole}?serachParams=${serachParams}`);
};

export const getSidebarOptions = () => {
  return axiosInstance.get(endpoints.sidebar.menuOptions)
}
