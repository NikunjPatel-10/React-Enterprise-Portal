import axiosInstance, {endpoints} from "../../../../utils/axios.ts";

export const getAllEmployee = (search = '', page = 1, limit = 10) => {
  return axiosInstance.get(
      `${endpoints.dashboardEmployee.getAllEmployee}?searchParam=${search}&page=${page}&limit=${limit}&includeInactive=false`
  );
};
