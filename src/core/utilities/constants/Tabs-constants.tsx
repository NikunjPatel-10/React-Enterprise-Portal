import { ROUTES } from "./routes";
import {TabName} from "../enums/core.enum.ts";

// BRANCH MODULE

export const tabBreadcrumbMap: Record<string, { label: string; link?: string }> = {
    [TabName.BRANCH_LIST]: {
        label: "List",
        link: `${ROUTES.BRANCH_DASHBOARD}?mainTab=${TabName.BRANCH_LIST}`,
    },
    [TabName.DASHBOARD]: {
        label: "Dashboard",
    },
};

// 🔹 Tab configuration: label (display) vs value (query/state key)
export const tabs = [
    { label: "Dashboard", value: TabName.DASHBOARD },
    { label: "Branch List", value: TabName.BRANCH_LIST },
];

// 🔹 Breadcrumb label map
export const tabLabelMap: Record<string, string> = {
    [TabName.DASHBOARD]: "Dashboard",
    [TabName.BRANCH_LIST]: TabName.BRANCH_BREADCRUMB_LIST,
};




// CUSTOMER MODULE

export const tabBreadcrumbMapCustomer: Record<string, { label: string; link?: string }> = {
    [TabName.CUSTOMER_LIST]: {
        label: "List",
        link: `${ROUTES.CUSTOMER_DASHBOARD}?mainTab=${TabName.CUSTOMER_LIST}`,
    },
    [TabName.DASHBOARD]: {
        label: "Dashboard",
    },
};

// 🔹 Tab configuration: label (display) vs value (query/state key)
export const tabsCustomer = [
    { label: "Dashboard", value: TabName.DASHBOARD },
    { label: "Customer List", value: TabName.CUSTOMER_LIST },
];

// 🔹 Breadcrumb label map
export const tabLabelMapCustomer: Record<string, string> = {
    [TabName.DASHBOARD]: "Dashboard",
    [TabName.CUSTOMER_LIST]: TabName.CUSTOMER_BREADCRUMB_LIST,
};


// VENDOR MODULE

export const tabBreadcrumbMapVendor: Record<string, { label: string; link?: string }> = {
    [TabName.Vendor_LIST]: {
        label: "List",
        link: `${ROUTES.VENDOR_DASHBOARD}?mainTab=${TabName.Vendor_LIST}`,
    },
    [TabName.DASHBOARD]: {
        label: "Dashboard",
    },
};

// 🔹 Tab configuration: label (display) vs value (query/state key)
export const tabsVendor = [
    { label: "Dashboard", value: TabName.DASHBOARD },
    { label: "Vendor List", value: TabName.Vendor_LIST },
];

// 🔹 Breadcrumb label map
export const tabLabelMapVendor: Record<string, string> = {
    [TabName.DASHBOARD]: "Dashboard",
    [TabName.Vendor_LIST]: TabName.VENDOR_BREADCRUMB_LIST,
};


// EMPLOYEE MODULE

export const tabBreadcrumbMapEmployee: Record<string, { label: string; link?: string }> = {
    [TabName.EMPLOYEE_LIST]: {
        label: "List",
        link: `${ROUTES.EMPLOYEE_DASHBOARD}?mainTab=${TabName.EMPLOYEE_LIST}`,
    },
    [TabName.DASHBOARD]: {
        label: "Dashboard",
    },
};

// 🔹 Tab configuration: label (display) vs value (query/state key)
export const tabsEmployee = [
    { label: "Dashboard", value: TabName.DASHBOARD },
    { label: "Employee List", value: TabName.EMPLOYEE_LIST },
];

// 🔹 Breadcrumb label map
export const tabLabelMapEmployee: Record<string, string> = {
    [TabName.DASHBOARD]: "Dashboard",
    [TabName.EMPLOYEE_LIST]: TabName.EMPLOYEE_BREADCRUMB_LIST,
};


// BOOK MODULE

export const tabBreadcrumbMapBook: Record<string, { label: string; link?: string }> = {
    [TabName.BOOK_SETTING_LIST]: {
        label: "List",
        link: `${ROUTES.BOOK_SETTINGS}?mainTab=${TabName.BOOK_SETTING_LIST}`,
    },
    [TabName.DASHBOARD]: {
        label: "Dashboard",
    },
};

// 🔹 Tab configuration: label (display) vs value (query/state key)
export const tabsBook = [
    { label: "Dashboard", value: TabName.DASHBOARD },
    { label: "Book Settings List", value: TabName.BOOK_SETTING_LIST },
];

// 🔹 Breadcrumb label map
export const tabLabelMapBook: Record<string, string> = {
    [TabName.DASHBOARD]: "Dashboard",
    [TabName.BOOK_SETTING_LIST]: TabName.BOOK_SETTING_BREADCRUMB_LIST,
};


// SYSTEM USER MODULE

export const tabBreadcrumbMapSystemUser: Record<string, { label: string; link?: string }> = {
    [TabName.SYSTEM_USER_LIST]: {
        label: "List",
        link: `${ROUTES.SYSTEM_USER_DASHBOARD}?mainTab=${TabName.SYSTEM_USER_LIST}`,
    },
    [TabName.DASHBOARD]: {
        label: "Dashboard",
    },
};

// 🔹 Tab configuration: label (display) vs value (query/state key)
export const tabsSystemUser = [
    { label: "Dashboard", value: TabName.DASHBOARD },
    { label: "System Users List", value: TabName.SYSTEM_USER_LIST },
];

// 🔹 Breadcrumb label map
export const tabLabelMapSystemUser: Record<string, string> = {
    [TabName.DASHBOARD]: "Dashboard",
    [TabName.SYSTEM_USER_LIST]: TabName.SYSTEM_USER_BREADCRUMB_LIST,
};


// LEDGER MODULE

export const tabBreadcrumbMapLedger: Record<string, { label: string; link?: string }> = {
    [TabName.LEDGER_LIST]: {
        label: "List",
        link: `${ROUTES.SYSTEM_USER_DASHBOARD}?mainTab=${TabName.LEDGER_LIST}`,
    },
    [TabName.DASHBOARD]: {
        label: "Dashboard",
    },
};

// 🔹 Tab configuration: label (display) vs value (query/state key)
export const tabsLedger = [
    { label: "Dashboard", value: TabName.DASHBOARD },
    { label: "Ledger List", value: TabName.LEDGER_LIST },
];

// 🔹 Breadcrumb label map
export const tabLabelMapLedger: Record<string, string> = {
    [TabName.DASHBOARD]: "Dashboard",
    [TabName.LEDGER_LIST]: TabName.SYSTEM_USER_BREADCRUMB_LIST,
};


// PRODUCT MODULE

export const tabBreadcrumbMapProduct: Record<string, { label: string; link?: string }> = {
    [TabName.PRODUCT_LIST]: {
        label: "List",
        link: `${ROUTES.PRODUCT_DASHBOARD}?mainTab=${TabName.PRODUCT_LIST}`,
    },
    [TabName.DASHBOARD]: {
        label: "Dashboard",
    },
};

// 🔹 Tab configuration: label (display) vs value (query/state key)
export const tabsProduct = [
    { label: "Dashboard", value: TabName.DASHBOARD },
    { label: "Product List", value: TabName.PRODUCT_LIST },
];

// 🔹 Breadcrumb label map
export const tabLabelMapProduct: Record<string, string> = {
    [TabName.DASHBOARD]: "Dashboard",
    [TabName.PRODUCT_LIST]: TabName.PRODUCT_BREADCRUMB_LIST,
};


// JV MODULE

export const tabBreadcrumbMapJv: Record<string, { label: string; link?: string }> = {
    [TabName.Jv_LIST]: {
        label: "List",
        link: `${ROUTES.JV_DASHBOARD}?mainTab=${TabName.Jv_LIST}`,
    },
    [TabName.DASHBOARD]: {
        label: "Dashboard",
    },
};

// 🔹 Tab configuration: label (display) vs value (query/state key)
export const tabsJv = [
    { label: "Dashboard", value: TabName.DASHBOARD },
    { label: "Jv List", value: TabName.Jv_LIST },
];

// 🔹 Breadcrumb label map
export const tabLabelMapJv: Record<string, string> = {
    [TabName.DASHBOARD]: "Dashboard",
    [TabName.Jv_LIST]: TabName.Jv_BREADCRUMB_LIST,
};

// Invoice Dashboard
export const tabBreadcrumbMapInvoice: Record<string, { label: string; link?: string }> = {
    [TabName.INVOICE_LIST]: {
        label: "List",
        link: `${ROUTES.INVOICE_DASHBOARD}?mainTab=${TabName.INVOICE_LIST}`,
    },
    [TabName.DASHBOARD]: {
        label: "Dashboard",
    },
};

// 🔹 Tab configuration: label (display) vs value (query/state key)
export const tabsInvoice = [
    { label: "Dashboard", value: TabName.DASHBOARD },
    { label: "Invoice List", value: TabName.INVOICE_LIST },
];

// 🔹 Breadcrumb label map
export const tabLabelMapInvoice: Record<string, string> = {
    [TabName.DASHBOARD]: "Dashboard",
    [TabName.INVOICE_LIST]: TabName.INVOICE_BREADCRUMB_LIST,
};