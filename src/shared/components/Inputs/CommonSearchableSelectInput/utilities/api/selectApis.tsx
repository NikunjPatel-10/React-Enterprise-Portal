import {
    getAllEmployee,
    getAllBranch,
    getAllCustomer,
    getAllVendor,
    getAllDepartment,
    getAllDesignation,
    getAllSystemUser
} from "../services/apis.tsx";

/* ===================== TYPES ===================== */

export interface ApiResult<T> {
    data: T[];
    hasMore: boolean;
}

// Constant for pagination check
const PAGE_SIZE = 100;

/* ===================== HELPERS ===================== */

const isValidResponse = (res: any) => res?.data?.rcode === 200 && Array.isArray(res.data.rdata);

/* ===================== BRANCH ===================== */

export const fetchBranches = async ({
                                        search = "",
                                        page = 1,
                                        pageSize = PAGE_SIZE,
                                        showAllOptionOnBranchField = false,
                                    }: {
    search?: string;
    page?: number;
    pageSize?: number;
    showAllOptionOnBranchField?: boolean;
}): Promise<ApiResult<any>> => {
    try {

        const res = await getAllBranch(search, page,pageSize,showAllOptionOnBranchField);
        if (!isValidResponse(res)) return {data: [], hasMore: false};

        const mapped = res.data.rdata.map((b: any) => ({
            id: String(b.displayValue),
            name: b.displayName,
            branchCode: b.branchCode,
            city: b.city,
            state: b.state,
            gstNumber: b.gstNumber,
            panNumber: b.panNumber,
            pinCode: b.pinCode,
            branchType: b.branchType,
            registeredAddress: b.registeredAddress,
        }));

        return {data: mapped, hasMore: mapped.length >= PAGE_SIZE};
    } catch (error) {
        return {data: [], hasMore: false};
    }
};

/* ===================== EMPLOYEES ===================== */

export const fetchEmployees = async ({
                                         search = "",
                                         page = 1,
                                         pageSize = PAGE_SIZE,
                                     }: { search?: string; page?: number; pageSize?: number }): Promise<ApiResult<any>> => {
    try {
        const res = await getAllEmployee(search, page,pageSize);
        if (!isValidResponse(res)) return {data: [], hasMore: false};

        const mapped = res.data.rdata.map((employee: any) => ({
            id: String(employee.id),
            name: employee.employeeName,
            nickName: employee.nickName,
            aadharNumber: employee.aadharNumber,
            panNumber: employee.panNumber,
            profileImage: employee.profileImage,
            state: employee?.state || "",
            city: employee.city || "",
            pincode: employee.pincode || ""
        }));

        return {data: mapped, hasMore: mapped.length >= PAGE_SIZE};
    } catch (error) {
        return {data: [], hasMore: false};
    }
};

/* ===================== VENDORS ===================== */

export const fetchVendors = async ({
                                       search = "",
                                       page = 1,
                                       pageSize = PAGE_SIZE,
                                   }: { search?: string; page?: number; pageSize?: number }): Promise<ApiResult<any>> => {
    try {
        const res = await getAllVendor(search, page,pageSize);
        if (!isValidResponse(res)) return {data: [], hasMore: false};

        const mapped = res.data.rdata.map((vendor: any) => ({
            id: vendor.vendorId,
            name: vendor.legalName,
            nickName: vendor.nickName,
            gstNumber: vendor.gstNumber,
            panNumber: vendor.panNumber,
            profileImage: vendor.profileImage,
            zipCode: vendor.zipCode,
            cityName: vendor.cityName,
            stateName: vendor.stateName,
            countryName: vendor.countryName,
            addressName: vendor.addressName,
            branch: vendor.branch,
            isImportant: vendor.isImportant ?? null,
            status: vendor.status,
        }));

        return {data: mapped, hasMore: mapped.length >= PAGE_SIZE};
    } catch (error) {
        return {data: [], hasMore: false};
    }
};

/* ===================== DEPARTMENTS ===================== */

export const fetchDepartments = async ({
                                           search = "",
                                           page = 1,
                                           pageSize = PAGE_SIZE,
                                           parentDepartmentId,
                                           designationToExclude,
                                       }: {
                                           search?: string;
                                           page?: number;
                                           pageSize?: number;
                                           parentDepartmentId?: string;
                                           designationToExclude?: string;
                                       }
): Promise<ApiResult<any>> => {
    try {
        const res = await getAllDepartment(search, page,pageSize,parentDepartmentId,designationToExclude);
        if (!isValidResponse(res)) return {data: [], hasMore: false};

        // IMPROVED: Mapped correctly to department fields instead of vendor fields
        const mapped = res.data.rdata.map((dept: any) => ({
            id: dept.id,
            name: dept.title,
            departmentCode: dept.departmentCode,
            workingFromTime: dept.workingFromTime,
            workingToTime: dept.workingToTime,
            workingHours: dept.workingHours,
            rolesResponsibilities: dept.rolesResponsibilities,
            contactPersonName: dept.contactPersonName,
            contactPhone: dept.contactPhone,
            contactEmail: dept.contactEmail,
            parentDepartmentId: dept.parentDepartmentId ?? null,
            root: Boolean(dept.root),
        }));

        return {data: mapped, hasMore: mapped.length >= PAGE_SIZE};
    } catch (error) {
        return {data: [], hasMore: false};
    }
};

/* ===================== DESIGNATIONS ===================== */

export const fetchDesignations = async (
    {
        search = "",
        page = 1,
        pageSize = PAGE_SIZE,
        parentDepartmentId,
        designationToExclude,
    }: {
        search?: string;
        page?: number;
        pageSize?: number;
        parentDepartmentId?: string;
        designationToExclude?: string;
    }
): Promise<ApiResult<any>> => {

    // ⭐ If department not selected → return empty list immediately
    if (!parentDepartmentId) {
        return { data: [], hasMore: false };
    }

    try {
        const res = await getAllDesignation(
            search,
            page,
            pageSize,
            parentDepartmentId,
            designationToExclude
        );

        if (!isValidResponse(res)) return { data: [], hasMore: false };

        const mapped = res.data.rdata.map((desig: any) => ({
            id: desig.id,
            name: desig.name,
            designationCode: desig.designationCode,
            parentDesignationId: desig.parentDesignationId ?? null,
            parentDepartmentId: desig.parentDepartmentId ?? null,
            reportingId: desig.reportingId ?? null,
            salaryCode: desig.salaryCode ?? null,
            workingFromTime: desig.workingFromTime,
            workingToTime: desig.workingToTime,
            workingHours: desig.workingHours,
            rolesResponsibilities: desig.rolesResponsibilities,
            root: Boolean(desig.root),
        }));

        return {
            data: mapped,
            hasMore: mapped.length >= PAGE_SIZE
        };

    } catch (error) {
        return { data: [], hasMore: false };
    }
};

/* ===================== CUSTOMERS ===================== */

export const fetchCustomers = async ({
                                         search = "",
                                         page = 1,
                                         pageSize = PAGE_SIZE,
                                     }: { search?: string; page?: number; pageSize?: number }): Promise<ApiResult<any>> => {
    try {
        const res = await getAllCustomer(search, page,pageSize);
        if (!isValidResponse(res)) return {data: [], hasMore: false};

        const mapped = res.data.rdata.map((customer: any) => ({
            addressName: customer.addressName || "",
            city: customer.city || "",
            cityName: customer.cityName || "",
            country: customer.country || "",
            countryName: customer.countryName || "",
            id: customer.customerId || "",
            gstNumber: customer.gstNumber || "",
            name: customer.legalName || "",
            nickName: customer.nickName || "",
            panNumber: customer.panNumber || "",
            profileImage: customer.profileImage || "",
            state: customer.state || "",
            stateName: customer.stateName || "",
            zipCode: customer.zipCode || "",
        }));

        return {data: mapped, hasMore: mapped.length >= PAGE_SIZE};
    } catch (error) {
        return {data: [], hasMore: false};
    }
};

/* ===================== SYSTEM USER ===================== */

export const fetchSystemUser = async (
    {
        search = "",
        page = 1,
        pageSize = PAGE_SIZE,
    }: { search?: string; page?: number; pageSize?: number }
): Promise<ApiResult<any>> => {
    try {
        const res = await getAllSystemUser({
            searchText: search,
            page,
            size: pageSize,
        });

        if (!isValidResponse(res)) return {data: [], hasMore: false};

        const mapped = res.data.rdata.map((u: any) => ({
            id: String(u.userId),
            name: u.name,
            departmentName: u.departmentName,
            designationId: u.designationId,
            designationName: u.designationName,
            profileImage: u.profileImage,
        }));

        return {
            data: mapped,
            hasMore: mapped.length === pageSize,
        };
    } catch (error) {
        console.error("Error fetching system users:", error);
        return {data: [], hasMore: false};
    }
};