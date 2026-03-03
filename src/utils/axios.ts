// src/config/api.config.ts

import axios from "axios";
import {jwtDecode} from "./utils.ts";
import {ROUTES} from "../core/utilities/constants/routes.tsx";

// API base URL configuration
export const API_BASE_URL = "https://dev.clapcle.com";
// export const API_BASE_URL = "http://192.168.29.104:9999"; // bhargav
// export const API_BASE_URL = "http://192.168.29.138:9999"; // parth

const now = () => {
    const date = new Date();
    const options = {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
    };
    // Format to DD-MM-YYYY HH:mm:ss
    const formatted = date
        .toLocaleString("en-IN", options)
        .replace(/(\d+)\/(\d+)\/(\d+), (\d+:\d+:\d+)/, "$2-$1-$3 $4");
    return formatted;
};

// Function to format Unix timestamp to DD-MM-YYYY HH:mm:ss in Asia/Kolkata
const formatUnixTimestamp = (timestamp) => {
    if (!timestamp) return "unknown";
    const date = new Date(timestamp * 1000); // Convert seconds to milliseconds
    const options = {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
    };
    return date
        .toLocaleString("en-IN", options)
        .replace(/(\d+)\/(\d+)\/(\d+), (\d+:\d+:\d+)/, "$2-$1-$3 $4");
};


let globalFailureHandler: ((data: any, status: any) => void) | null = null;

export const setGlobalApiFailureHandler = (fn: (data: any) => void) => {
    globalFailureHandler = fn;
};

// Create axios instance with base URL
const axiosInstance = axios.create({ baseURL: API_BASE_URL });

axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("jwt_access_token");
        if (token) {
            const decodedToken = jwtDecode(token);
            config.headers["Accept"] = "application/json";
            config.headers["Authorization"] = `Bearer ${token}`;
            config.headers["X-TenantID"] = decodedToken?.enterpriseId;

            // Use screenName from config, fallback to 'unknown' if not provided
            const screenName = config.screenName || "unknown";
            config.headers["r-meta"] = JSON.stringify({
                screenName, // Use dynamic screenName
                url: window.location.href,
                timeStamp: now(),
                enterpriseId: decodedToken?.enterpriseId || "unknown",
                loggedIn: formatUnixTimestamp(decodedToken?.iat), // Format iat
                loggedInExpire: formatUnixTimestamp(decodedToken?.exp), // Format exp
            });
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

let toastDisplayed = false;

/** response interceptor */
axiosInstance.interceptors.response.use(
    (response) => {
        const res = response?.data;
        // Handle non-200 rcode globally
        if (!response?.config.metadata || (response?.config?.metadata?.isInterceptorErrorPopupRequired && response?.config?.metadata?.isInterceptorErrorPopupRequired === false)) {
            if (res?.rcode && res?.rcode !== 200) {
                globalFailureHandler?.(res, response?.status);
            }
        }
        return response;
    },
    (error) => {
        if (
            error.response &&
            error.response.status === 401 &&
            localStorage.getItem("jwt_access_token")
        ) {
            if (!toastDisplayed) {
                toastDisplayed = true;

                // Blur only the content behind
                document.getElementById("main-content")?.classList.add("blur-overlay");

                // Redirect after 3 seconds
                setTimeout(async () => {
                    localStorage.clear();
                    sessionStorage.clear();
                    window.location.href = "/login";
                }, 3000);
            }
        }

        // 🚨 Global API failure handler for other errors
        if (error.response && error.response.status !== 401 && error.response.status !== 403) {
            const statusCode = error?.response?.status;
            globalFailureHandler?.(error?.response?.data, statusCode);
        }

        return Promise.reject(error);
    }
);

/** redirect to access denied page if status code is 401 and 403 */
axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (
            error.response &&
            error.response.status === 401
        ) {
            window.location.href = '/unauthorized';

        } else if (error.response &&
            error.response.status === 403) {
            window.location.href = ROUTES.ACCESS_DENIED;
        }
        return Promise.reject(error);
    }
)


let activeRequests = 0;
let loaderTimeout: NodeJS.Timeout | null = null;

const startLoader = () => {
    activeRequests++;
    window.dispatchEvent(new Event("axios-start"));

};

const stopLoader = () => {
    activeRequests = Math.max(activeRequests - 1, 0);

    if (activeRequests === 0) {
        if (loaderTimeout) {
            clearTimeout(loaderTimeout);
            loaderTimeout = null;
        }
        window.dispatchEvent(new Event("axios-stop"));
    }
};

axiosInstance.interceptors.request.use(
    (config) => {
        startLoader();
        return config;
    },
    (error) => {
        stopLoader();
        return Promise.reject(error);
    }
);

axiosInstance.interceptors.response.use(
    (response) => {
        stopLoader();
        return response;
    },
    (error) => {
        stopLoader();
        return Promise.reject(error);
    }
);

// API endpoints
export const endpoints =
    {
        auth: {
            signIn: "/user/user/sign-in",
            logout: "/user/user/keycloak/logoutUserSession",
            signUp: "/enterprise/enterprise/registration",
            verifyOTP: "/enterprise/enterprise/otp-verification",
            resendOTP: "/enterprise/enterprise/otp-resend",
            refreshToken: "/user/user/keycloak/refresh-token",
            resetPassword: "/user/user/reset-password",
            otpSend: "/user/user/otp-send",
            userValidateOtp: "/user/user/validate-otp",
            changePassword: "/user/user/change-password",
        },
        sidebar: {
            menuOptions: "/user/user/dashboard/menu",
        },

        moduleData: {
            module: "/enterprise/enterprise/module",
            moduleSelection: "/enterprise/trial/module-selection",
            businessNature: "/enterprise/business-nature/get-all",
            billingEstimation: "/enterprise/enterprise/billing-estimation",
            getEnterPriceModules: "/enterprise/enterprise/get-enterprise-modules",
            saveEnterpriseTrialProcess:
                "/enterprise/trial/save-enterprise-trial-process",
            checkTrialStatus: "/enterprise/trial/check-trial-status",
            billingSummary: "/enterprise/enterprise/bill-summary",
        },
        dynamicJson: {
            save: "enterprise/dynamic-json/save-dynamic-json",
            get: "enterprise/dynamic-json/get-dynamic-json",
        },
        bookSetting: {
            addBook: "enterprise/book/add",
            getAllBookTypes: "enterprise/book-type/ddl?searchParam=&page=1&pageSize=1000&isAllRequired=true",
            getAllBooks: "enterprise/book/list",
            changeStatus: "enterprise/book/status",
            favourite: "enterprise/book/favourite",
            getBook: "enterprise/book/get-book",
            ddl: "enterprise/book_type/ddl",
            subFlowDDl: "enterprise/book-type/sub-flow/ddl",
            getAllBooksddl: "enterprise/book/get-all-books/ddl",

        },
        profile: {
            getEnterPriceProfile:
                "/enterprise/enterprise-profile/get-enterprise-profile",
            saveEnterPriceProfile:
                "/enterprise/enterprise-profile/save-enterprise-profile",
        },
        customer: {
            saveDraft: "/enterprise/customer/save-draft",
            getDraft: "/enterprise/customer/get-customer-draft",
            submit: "/enterprise/customer/save-draft",
            ddl:"/enterprise/customer/ddl",
            quick: "/enterprise/customer/quick-add",

        },
        vendor: {
            saveDraft: "/enterprise/vendor/save-draft",
            getDraft: "/enterprise/vendor/get-vendor-draft",
            submit: "/enterprise/vendor/save-draft", // Different endpoint for final submission for vendor,
            ddl:"/enterprise/vendor/ddl",
            quick: "/enterprise/vendor/quick-add",
        },
        employee: {
            saveDraft: "/enterprise/employee/save-draft",
            getDraft: "/enterprise/employee/get-employee-draft",
            submit: "/enterprise/employee/submit", // Different endpoint for final submission for vendor
        },
        branch: {
            getBranchDDL: "/enterprise/branch/get-all-branch",
            saveDraft: "/enterprise/branch/save-draft",
            getDraft: "/enterprise/branch/get-branch-draft",
            submit: "/enterprise/branch/submit", // Different endpoint for final submission for vendor
        },
        departmentAndDesignationSetup: {
            getAllDepartmentAndDesignation:
                "/enterprise/department/get-all-department-designation",
            getDepartmentDDL: "/enterprise/department/ddl",
            getDesignationDDl: "/enterprise/designation/ddl",
            saveUpdateDepartment: "/enterprise/department/save-update-department",
            saveUpdateDesignation: "enterprise/designation/save-update-designation",
        },
        ledgerHeadSetup: {
            saveUpdateLedgerHead: "/enterprise/ledger-head/save-update",
            ledgerHeadDDL: "/enterprise/ledger-head/ddl",
            getAllLedgerHead: "/enterprise/ledger-head/get-all"
        },
        systemUser: {
            getSystemUser: "/user/system-user/get-system-user",
            saveSystemUser: "/user/system-user/save-update-system-user",
        },

        ownership: {
            saveAndUpdate: "/enterprise/ownership/save-update",
            getAllOwnershipType: "/enterprise/ownership/get-all-type",
            fetchOwnership: "/enterprise/ownership/fetch-ownership",
        },
        tag: {
            saveTag: "/enterprise/tag/save",
            mapTag: "/enterprise/tag/map",
            unmapTag: "/enterprise/tag/unmap",
            getByResource: "/enterprise/tag/get-by-resource",
            getDDl: "/enterprise/tag/ddl",
        },

        systemRoleGroup: {
            moduleMenuRole: "enterprise/enterprise/module-menu-roles",
            saveRoleGroup: "/enterprise/role-group/save-group-role",
            getAllRoleGroup: "/enterprise/role-group/get-all",
            deleteRoleGroup: "/enterprise/role-group/delete-group",
        },
        globalKeyManagement: {
            updateKeyDetails: "/enterprise/enterprise/update-key-detail",
            saveGlobalKey: "/enterprise/enterprise/save-global-key",
            getKeyValue: "/enterprise/enterprise/get-key-value",
            deleteKeyMaster: "/enterprise/enterprise/delete-key-mast",
            deleteKeyDetails: "/enterprise/enterprise/delete-key-detail",
        },
        countries: "/enterprise/enterprise/countries",
        states: "/enterprise/enterprise/states",
        cities: "/enterprise/enterprise/cities",
        inlineProcess: {
            gstVerify: "/enterprise/inline-verification/gst-verify",
            bankByIfsc: "/enterprise/bank/by-ifsc",
        },

        notes: {
            saveAndUpdate: "/enterprise/notes/save-update",
            getFilterNotes: "/enterprise/notes/get-filter-notes",
            delete: "/enterprise/notes/delete",
            getSinleNote:'enterprise/notes/get-by-id'
        },
        document: {
            saveAndUpdate: "/enterprise/documents/save-update",
            getFilterDocuments: "/enterprise/documents/get-filter-documents",
            delete: "/enterprise/documents/delete",
            getSingleDocument:'/enterprise/documents/get-by-id'
        },
        dashboardBranch: {
            dashboardBranchList: "/enterprise/branch/branch-list",
            getAllBranch: "/enterprise/branch/get-all-branch",
            dashboardBranchIsImportant: "/enterprise/branch/is-important",
            dashboardBranchStatusChange: "/enterprise/branch/change-status",
            dashboardBranchUpdateActiveStatus: "/enterprise/branch/update-active-status",
        },
        dashboardEmployee: {
            dashboardEmployeeList: "/enterprise/employee/employee-list",
            getAllEmployee: "/enterprise/employee/ddl",
            dashboardEmployeeIsImportant: "/enterprise/employee/is-important",
            dashboardEmployeeStatusChange: "/enterprise/employee/change-status",
            dashboardEmployeeUpdateActiveStatus: "/enterprise/employee/update-active-status",
        },
        dashboardCustomer: {
            dashboardCustomerList: "/enterprise/customer/customer-list",
            getAllCustomer: "/enterprise/customer/ddl",
            dashboardCustomerIsImportant: "/enterprise/customer/is-important",
            dashboardCustomerStatusChange: "/enterprise/customer/change-status",
            dashboardCustomerUpdateActiveStatus: "/enterprise/customer/update-active-status",
        },
        dashboardVendor: {
            dashboardVendorList: "/enterprise/vendor/vendor-list",
            getAllVendor: "/enterprise/vendor/ddl",
            dashboardVendorIsImportant: "/enterprise/vendor/is-important",
            dashboardVendorStatusChange: "/enterprise/vendor/change-status",
            dashboardVendorUpdateActiveStatus: "/enterprise/vendor/update-active-status",
        },
        dashboardSystemUser: {
            dashboardSystemUserList: "/user/system-user/system-user-list",
            dashboardSystemUserIsImportant: "/user/system-user/is-important",
            dashboardSystemUserUpdateActiveStatus: "/user/system-user/active-inactive",
            dashboardSystemUserGetById: "/user/system-user/get-by-id",
        },
        dashboardLedger: {
            dashboardLedgerList: "/enterprise/ledger/filter",
            dashboardLedgerIsImportant: "/enterprise/ledger/is-important",
            dashboardLedgerUpdateActiveStatus: "/enterprise/ledger/update-active-status",
            dashboardLedgerGetById: "/enterprise/ledger/get-by-id",
            createDashboardLedger: "/enterprise/ledger/save-ledger",
            addOpeningBalance: "/enterprise/ledger/update-opening-balance",
            openingBalanceList: "/enterprise/ledger/opening-balance-list",
            upsertOpeningBills: "/enterprise/ledger/upsert-opening-bills",
            openingBillsList: "/enterprise/ledger/opening-bills-list",
        },

        getLedgerHeads: {
            ddl: '/enterprise/ledger-head/ddl'
        },
        stockCategoriesMaster: {
            stockCategoriesMasterList: "/enterprise/stock_category/list",
            add: "/enterprise/stock_category/add",
            ddl: '/enterprise/stock_category/get-all-categories/ddl',
            getStockCategoryId:'/enterprise/stock_category/get-category'
        },
        gstCategoriesMaster: {
            gstCategoriesMasterList: "/enterprise/gst_category/list",
            add: "/enterprise/gst_category/add",
            getSingleGstCategory:"/enterprise/gst_category/get-category",
            ddl: '/enterprise/gst_category/get-all-categories/ddl',
            getSingleStockCategory:''

        },

        gstGroups: {
            ddl: '/enterprise/gst/get-all-groups/ddl'
        },

        fields: {
            getAllFields: "/enterprise/field/list",
            saveAndUpdate: "/enterprise/field/add",
            singleField: "/enterprise/field/get-field",
        },
        gstGroupMaster: {
            getGstList: "/enterprise/gst/list",
            addGstGroup: "/enterprise/gst/add",
            getSingleGstGroup:"/enterprise/gst/get-group",
            getAllTaxDDL: "/enterprise/gst/get-all-tax/ddl",
            getAllGroupsDDL: "/enterprise/gst/get-all-groups/ddl",
        },
        unit: {
            saveAndUpdate: "/enterprise/unit/add",
            getAllUnits: "/enterprise/unit/list",
            getSingleUnit: "/enterprise/unit/get-unit",
            ddl: "/enterprise/unit/get-all-units/ddl",
            unitIsImportant: "/enterprise/unit/is-important",
        },
        tdsTcs: {
            saveAndUpdate: "/enterprise/tds_tcs/add",
            getAllTdsTcs: "/enterprise/tds_tcs/list",
            getSingleTdsTcs: "/enterprise/tds_tcs/get-tds-tcs",
            ddl: "/enterprise/tds_tcs/get-all-tds-tcs/ddl"
        },
        costCenter: {
            saveAndUpdate: "/enterprise/cost-center/add",
            getAllCostCenter: "/enterprise/cost-center/list",
            getSinglCostCenter: "/enterprise/cost-center/get-cost-center",
            ddl: "/enterprise/cost-center/get-all-cost-centers/ddl",
            costCenterIsImportant: "/enterprise/cost-center/is-important",

        },

        hsnSac: {
            saveAndUpdate: "/enterprise/hsn_sac/add",
            getAllHsnSac: "/enterprise/hsn_sac/list",
            getSingleHsnSac: "/enterprise/hsn_sac/get-hsn-sac",
            ddl: "/enterprise/hsn_sac/get-all-hsn-sac/ddl",
            hsnIsImportant: "/enterprise/hsn_sac/is-important",
        },

    formula: {
        evaluate : "/enterprise/formula/evaluate",
        save: "/enterprise/formula/add",
        getByFormulaId: "/enterprise/formula/get-formula",
        getAll: "/enterprise/formula/list",
        ddl: "/enterprise/formula/get-all-formulas/ddl",
    }  ,
    product: {
        save: "/enterprise/product/add",
        changeStatus: "/enterprise/product/change-status",
        getSingleProduct: "/enterprise/product/get-product",
        getAllProducts: "/enterprise/product/list",
        ddl: "/enterprise/product/ddl"
    },


        activity: {
            getActivityList: '/activity/activity/get-activity-list',
            getAllResourceType: '/activity/get-all-resource-types',
            getAllActivityTypes: '/activity/get-all-activity-types',
            getActivityByResource: '/activity/activity/get-activities-for-resource',
            getActivityById: '/activity/activity/get-by-id'
        },
        

        category: {
            add: '/enterprise/category/add',
            ddl: '/enterprise/category/get-all/ddl',
            getAllCategory:'/enterprise/category/category-list',
            categoryIsImportant:'/enterprise/category/is-important',
            getCategoryById:'/enterprise/category/category-by-id'
        },
        pdfFormate: {
            getPdfFormate: "/enterprise/pdf-format/ddl",
        },
        ledgerddl: {
            getledgerddl: "/enterprise/ledger/ddl",
        },
        template: {
            emailTemplate: "/enterprise/template/email/ddl",
            smsTemplate: "/enterprise/template/sms/ddl",
        },
        formulaApis: {
            getAllFormula: "/enterprise/formula/get-all-formulas/ddl",
        },
        jvFormApis: {
            journalSaveDraft: "/enterprise/journal/save-draft",
            journalList: "/enterprise/journal/journal-list",
            journalGetById: "/enterprise/journal/get-journal-by-id",
            journalChangeStatus: "/enterprise/journal/change-status",
            jvUpdateActiveStatus: "/enterprise/journal/update-active-status",
            jvIsImportant: "/enterprise/journal/is-important",
        },
        getFinancialYear:'/enterprise/financial-year/ddl',
transaction : {
productContext: "/enterprise/transaction-document/product-context-resolver",
productTaxationCalculation: "/enterprise/transaction-document/product-calculation",
},

        getFile: "/enterprise/file/get-file",
        logout: "/user/user/keycloak/logoutUserSession",
    }

export default axiosInstance;

// Helper function for GET requests
export const fetcher = async (args: string | [string, object]) => {
    try {
        const [url, config] = Array.isArray(args) ? args : [args, {}];
        const res = await axiosInstance.get(url, { ...config });
        return res.data;
    } catch (error) {
        console.error("Failed to fetch:", error);
        throw error;
    }
};

const mockFile = (name: string, type: string): File => {
    const blob = new Blob([""], { type });
    return new File([blob], name, { type });
};

// services/mockApi.ts
export const fetchDefaultFormData = async (
    profileData: any
): Promise<Record<string, any>> => {
    // Mock data that matches your form schema
    return {
        gstRegistrationType: profileData.gstRegistrationType ?? "Regular",
        gstNumber: profileData.gstNumber,
        panNumber: profileData.panNumber,
        msmeNumber: profileData.msmeNumber,
        legalName: profileData.legalName,
        businessNature: profileData.businessNature,
        businessDescription: profileData.businessDescription,
        companyName: profileData.legalName,
        contactPersonName: profileData.contactPersonName,
        contactNumber: profileData.contactNumber,
        email: profileData.email,
        registeredAddress: profileData.registeredAddress,
        country: profileData.country, // Assuming this matches an ID from your country data source
        state: profileData.state, // Assuming this matches an ID from your state data source
        city: profileData.city, // Assuming this matches an ID from your city data source
        pin: profileData.pin,
        gstCertificate: mockFile("gst-certificate.jpg", "image/jpeg"),
        panCardImage: mockFile("pan-card.jpg", "image/jpeg"),
        companyIncorporationCertificate: mockFile(
            "incorporation-cert.pdf",
            "application/pdf"
        ),
    };
};
