import axiosInstance, { endpoints } from "../../../../../../utils/axios";

// Utility: always convert search to a safe string
const normalizeSearch = (search: any) =>
    encodeURIComponent(typeof search === "string" ? search.trim() : "");

export const getAllEmployee = (search = "", page = 1, limit = 100) => {
    const searchText = normalizeSearch(search);

    return axiosInstance.get(
        `${endpoints.dashboardEmployee.getAllEmployee}?searchParam=${searchText}&page=${page}&limit=${limit}&includeInactive=false`
    );
};

export const getAllBranch = (search = "", page = 1, limit = 100,showAllOptionOnBranchField = false) => {
    const searchText = normalizeSearch(search);

    return axiosInstance.get(
        `${endpoints.dashboardBranch.getAllBranch}?searchParam=${searchText}&isAllRequired=${showAllOptionOnBranchField}&page=${page}&limit=${limit}&includeInactive=false`
    );
};

export const getAllCustomer = (search = "", page = 1, limit = 100) => {
    const searchText = normalizeSearch(search);

    return axiosInstance.get(
        `${endpoints.dashboardCustomer.getAllCustomer}?searchParam=${searchText}&page=${page}&limit=${limit}&includeInactive=false`
    );
};

export const getAllVendor = (search = "", page = 1, limit = 100) => {
    const searchText = normalizeSearch(search);

    return axiosInstance.get(
        `${endpoints.dashboardVendor.getAllVendor}?searchParam=${searchText}&page=${page}&limit=${limit}&includeInactive=false`
    );
};

export const getAllDepartment = (
    search = "",
    page = 1,
    limit = 100,
    parentDepartmentId = "",
    departmentToExclude = ""
) => {
    const searchText = normalizeSearch(search);
    const base = endpoints.departmentAndDesignationSetup.getDepartmentDDL;

    const url =
        `${base}?searchParam=${searchText}` +
        `&page=${page}` +
        `&limit=${limit}` +
        `&includeInactive=false` +
        (departmentToExclude ? `&departmentToExclude=${departmentToExclude}` : "");

    return axiosInstance.get(url);
};

export const getAllDesignation = (
    search = "",
    page = 1,
    limit = 100,
    parentDepartmentId = "",
    designationToExclude = ""
) => {
    const searchText = normalizeSearch(search);
    const base = endpoints.departmentAndDesignationSetup.getDesignationDDl;

    // ⭐ Prevent undesired API call when no department selected
    if (!parentDepartmentId) {
        return Promise.resolve({ data: { rdata: [] } });
    }

    const url =
        `${base}?searchParam=${searchText}` +
        `&page=${page}` +
        `&limit=${limit}` +
        `&includeInactive=false` +
        `&departmentId=${parentDepartmentId}` +
        (designationToExclude ? `&designationToExclude=${designationToExclude}` : "");

    return axiosInstance.get(url);
};

export const getAllSystemUser = (systemUserPayload: any) => {
    return axiosInstance.post(endpoints.systemUser.getSystemUser, systemUserPayload);
};
