import axiosInstance, {endpoints} from "../../../../utils/axios.ts";

export const getAllVendor = (search = '', page = 1, limit = 50) => {
  return axiosInstance.get(`${endpoints.vendor.ddl}?searchParam=${search}&page=${page}&limit=${limit}&includeInactive=false`);
};