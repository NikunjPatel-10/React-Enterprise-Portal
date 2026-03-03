import axiosInstance, {endpoints} from "../../../../utils/axios.ts";

export const getAllCustomer = (search = '', page = 1, limit = 10) => {
  return axiosInstance.get(
      `${endpoints.dashboardCustomer.getAllCustomer}?searchParam=${search}&page=${page}&limit=${limit}&includeInactive=false`
  );
};