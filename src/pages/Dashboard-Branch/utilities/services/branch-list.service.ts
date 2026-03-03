import axiosInstance, {endpoints} from "../../../../utils/axios.ts";

export const getAllBranch = (search = '', page = 1, limit = 10) => {
  return axiosInstance.get(
      `${endpoints.dashboardBranch.getAllBranch}?searchParam=${search}&page=${page}&limit=${limit}&isAllRequired=false`
  );
};