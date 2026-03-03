import axiosInstance, {endpoints} from "../../../../utils/axios";

export interface GstGroupRequest {
  searchParam: string;
  isActive: boolean;
  page: number;
  pageSize: number;
  sortDir: string;
  sortBy: string;
}

export interface GstGroupModelList {
  groupId: string;
  groupName: string;
  isLedgerAccRequired: boolean;
  isActive: boolean;
  description: string;
  systemGroup: any;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

export interface GstGroupResponse {
  displayMessage: string | null;
  pagination: {
    totalPage: number;
    totalRecords: number;
    currentPage: number;
    recordsPerPage: number;
  };
  rdata: GstGroupModelList[];
  rcode: number;
  rstatus: string;
  rmsg: string;
}

export const getGstGroupListApi = (request: GstGroupRequest) => {
  return axiosInstance.post<GstGroupResponse>(endpoints.gstGroupMaster.getGstList, request);
};

export interface AddGstGroupRequest {
  groupId: string | null;
  groupName: string;
  isActive: boolean;
  description: string;
  conditions: any[];
}

export interface AddGstGroupResponse {
  displayMessage: string | null;
  rdata: GstGroupModelList | null;
  rcode: number;
  rstatus: string;
  rmsg: string;
}

export const addGstGroup = (request: AddGstGroupRequest) => {
  return axiosInstance.post<AddGstGroupResponse>(endpoints.gstGroupMaster.addGstGroup, request);
};
export const getAllTaxApi = (request: any) => {
  return axiosInstance.get<AddGstGroupResponse>(endpoints.gstGroupMaster.getAllTaxDDL + `?searchParam=${request}&isActive=true`);
};

export const getSingleGstGroup = (groupId: number) => {
  return axiosInstance.post(endpoints.gstGroupMaster.getSingleGstGroup, { groupId: groupId });
}
