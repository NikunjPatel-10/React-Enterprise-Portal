import React from "react";
import "./BreadCrumb.css";
import { ArrowLeft, ArrowRight } from "../../utilities/assets/shared.assets";
import { ROUTES } from "../../../core/utilities/constants/routes";
import { Link } from "react-router-dom";

export interface BreadcrumbItem {
  label: string;
  link?: string;
  active?: boolean;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export const ROUTE_LABELS = {
  [ROUTES.HOME]: "Home",
  [ROUTES.LOGIN]: "Login",
  [ROUTES.SIGNUP]: "Sign Up",
  [ROUTES.MODULE_CONFIG]: "Module Config",
  [ROUTES.EDIT_MODULE]: "Edit Module",
  [ROUTES.PROFILE]: "Profile",
  [ROUTES.PAYMENT]: "Payment",
  [ROUTES.DEPARTMENT_SETUP]: "Department & Designation Setup",
  [ROUTES.CREATE_DEPARTMENT]: "Create Department",
  [ROUTES.EDIT_DEPARTMENT]: "Edit Department",
  [ROUTES.CREATE_DESIGNATION]: "Create Designation",
  [ROUTES.EDIT_DESIGNATION]: "Edit Designation",
  [ROUTES.ROLES_SETUP]: "Roles Setup",
  [ROUTES.CREATE_ROLE]: "Create Role",
  [ROUTES.CREATE_ROLEGROUP]: "Create Role Group",
  [ROUTES.UPDATE_ROLEGROUP]: "Update Role Group",
  [ROUTES.CATEGORY_SETUP]: "Category Setup",
  [ROUTES.CREATE_CATEGORY]:'Create Category',
  [ROUTES.UPDATE_CATEGORY]:'Update Category',
  [ROUTES.CATEGORY_DETAILS]: 'Category Details',
  [ROUTES.CREATE_PRODUCT]: "Create Product",
  [ROUTES.PRODUCT_SETUP]: "Product Setup",
  [ROUTES.CUSTOMER_DASHBOARD]: "Customer",
  [ROUTES.CUSTOMER_LIST]: "Customer List",
  [ROUTES.CUSTOMER_FORM]: "Add Customer",
  [ROUTES.CUSTOMER_DETAILS]: "Customer Profile Details",
  [ROUTES.EMPLOYEE_DETAILS]: "Employee Profile Details",
  [ROUTES.CUSTOMER_DETAILS_FORM]: "Customer Detail",
  [ROUTES.EMPLOYEE_DETAILS_FORM]: "Employee Detail",
  [ROUTES.CUSTOMER_DETAILS_REVIEW]: "Customer Detail Review",
  [ROUTES.EMPLOYEE_DETAILS_REVIEW]: "Employee Detail Review",
  [ROUTES.BRANCH_DASHBOARD]: "Branch",
  [ROUTES.VENDOR_DASHBOARD]: "Vendor",
  [ROUTES.EMPLOYEE_DASHBOARD]: "Employee",
  [ROUTES.BRANCH_LIST]: "Branch List",
  [ROUTES.BRANCH_FORM]: "Add Branch",
  [ROUTES.EMPLOYEE_FORM]: "Add Employee",
  [ROUTES.VENDOR_FORM]: "Add Vendor",
  [ROUTES.BRANCH_DETAILS]: "Branch Profile Detail",
  [ROUTES.VENDOR_DETAILS]: "Vendor Profile Detail",
  [ROUTES.BRANCH_DETAILS_FORM]: "Branch Detail",
  [ROUTES.VENDOR_DETAILS_FORM]: "Vendor Detail",
  [ROUTES.BRANCH_DETAILS_REVIEW]: "Branch Detail Review",
  [ROUTES.VENDOR_DETAILS_REVIEW]: "Vendor Detail Review",
  [ROUTES.BRANCH_NOTES_DOCUMENT]: "Notes & Documents",
  [ROUTES.CUSTOMER_NOTES_DOCUMENT]: "Notes & Documents",
  [ROUTES.EMPLOYEE_NOTES_DOCUMENT]: "Notes & Documents",
  [ROUTES.VENDOR_NOTES_DOCUMENT]: "Notes & Documents",
  [ROUTES.BOOK_SETTINGS_NOTES_DOCUMENT]: "Notes & Documents",
  [ROUTES.BOOK_SETTINGS]: "Book Settings",
  [ROUTES.BOOKS_SETTING_FORM]: "Add Book Settings",
  [ROUTES.BOOK_SETTING_DETAIL]: "Book Settings Profile Details",
  [ROUTES.BOOK_SETTING_DETAILS_FORM]: "Book Settings Detail",
  [ROUTES.BOOK_SETTINGS_DETAILS_NOTES_DOCUMENT]: "Notes & Documents",
  [ROUTES.SYSTEM_USER_DASHBOARD]: "System User",
  [ROUTES.CREATE_SYSTEM_USER]: "Create System User",
  [ROUTES.SYSTEM_USER_DETAILS]: "System User Details",
  [ROUTES.BRANCH_DETAILS]: "Branch Details",
  [ROUTES.BRANCH_DETAILS_FORM]: "Branch Detail Form",
  [ROUTES.UNIT_SETUP]: 'Unit Setup',
  [ROUTES.CREATE_UNIT_SETUP]: 'Create Unit',
  [ROUTES.UPDATE_UNIT_SETUP]: 'Edit Unit',
  [ROUTES.UNIT_DETAILS]: 'Unit Details',
  [ROUTES.HSN_SAC_SETUP]: 'HSN SAC Setup',
  [ROUTES.CREATE_HSN_SAC]: 'Create HSN SAC',
  [ROUTES.UPDATE_HSN_SAC]: 'Edit HSN SAC',
  [ROUTES.HSN_SAC_DETAILS]: 'HSN SAC Details',
  [ROUTES.STOCK_CATEGORY_SETUP]: 'Stock Category Setup',
  [ROUTES.CREATE_STOCK_CATEGORY]: 'Create Stock Category',
  [ROUTES.UPDATE_STOCK_CATEGORY]: 'Edit Stock Category',
  [ROUTES.VIEW_STOCK_CATEGORY]: 'Stock Category Details',
  [ROUTES.FORMULA_SETUP]:'Formula Setup',
  [ROUTES.FORMULA_DETAILS]:'Formula Details',
  [ROUTES.CREATE_FORMULA]:'Create Formula',
  [ROUTES.UPDATE_FORMULA]:'Update Setup',
  [ROUTES.FIELDS_SETUP] : 'Field Setup',
  [ROUTES.CREATE_FIELD] : 'Create Field',
  [ROUTES.UPDATE_FIELD] : 'Update Setup',
  [ROUTES.FIELD_DETAILS] : 'Field Details',
  [ROUTES.TDS_SETUP]:'Tds Setup',
  [ROUTES.CREATE_TDS]:'Create Tds',
  [ROUTES.UPDATE_TDS]:'Update Tds',
  [ROUTES.TDS_DETAILS]:'Tds Details',
  [ROUTES.TCS_SETUP]:'Tcs Setup',
  [ROUTES.CREATE_TCS]:'Create Tcs',
  [ROUTES.UPDATE_TCS]:'Update Tcs',
  [ROUTES.TCS_DETAILS]:'Tcs Details',
  [ROUTES.COST_CENTER_SETUP]:'Cost Center Setup',
  [ROUTES.CREATE_COST_CENTER]:'Create Cost Center',
  [ROUTES.UPDATE_COST_CENTER]:'Edit Cost Center',
  [ROUTES.COST_CENTER_DETAILS]:'Cost Center Details',
  [ROUTES.LEDGER_HEAD_SETUP]:'Ledger Head Setup',
  [ROUTES.CREATE_LEDGER_HEAD]:'Create Ledger Head',
  [ROUTES.LEDGER_DASHBOARD]:'Ledger',
  [ROUTES.CREATE_LEDGER]:'Create Ledger',
  [ROUTES.VIEW_LEDGER]:'Ledger Details',
  [ROUTES.PRODUCT_DASHBOARD]:'Product',
  [ROUTES.PRODUCT_FORM]:'Add Product',
  [ROUTES.PRODUCT_NOTES_DOCUMENT]:'Notes & Documents',
  [ROUTES.jv_NOTES_DOCUMENT]:'Notes & Documents',
  [ROUTES.PRODUCT_DETAIL]:'Product Profile Details',
  [ROUTES.PRODUCT_DETAILS_FORM]:'Product Details',
  [ROUTES.GST_GROUP_SETUP]:'Gst Group Setup',
  [ROUTES.CREATE_GST_GROUP_SETUP]:'Create Gst Group',
  [ROUTES.UPDATE_GST_GROUP_SETUP]:'Update Gst Group',
  [ROUTES.VIEW_GST_GROUP_SETUP]:'Gst Group Details',
  [ROUTES.GST_CATEGORY_SETUP]:'Gst Category Setup',
  [ROUTES.CREATE_GST_CATEGORY_SETUP]:'Create Gst Category',
  [ROUTES.UPDATE_GST_CATEGORY_SETUP]:'Edit Gst Category',
  [ROUTES.VIEW_GST_CATEGORY_SETUP] : 'Gst Category Details',
  [ROUTES.RESOURCE_ENRICHMENT_ACTIVITY] : 'Activities',
  [ROUTES.ACTIVITY] : 'Activities',
  [ROUTES.OPENING_BALANCE_SETUP]:'Create Opening Balance',
  [ROUTES.INVOICE_DASHBOARD]:'Invoice',
  [ROUTES.INVOICE_DETAILS]:'Invoice Details',
  [ROUTES.CREATE_INVOICE]:'Create Invoice',
  [ROUTES.INVOICE_NOTES_DOCUMENT]:'Notes & Documents',
  [ROUTES.INVOICE_UPDATE]:'Edit Invoice',
  [ROUTES.JV_FORM]:'Jv',
  [ROUTES.JV_DASHBOARD]:'Jv Entries',
  [ROUTES.jv_DETAILS_FORM]:'Jv Details',
};

const Breadcrumb: React.FC<BreadcrumbProps> = ({ items }) => {
  return (
    <div className="breadcrumb">
      {items.map((item, index) => (
        <React.Fragment key={index}>
          {item.active ? (
            <span className="breadcrumb-item active">{item.label}</span>
          ) : (
           <Link
                to={item.link || "#"}
                className="breadcrumb-item"
                title={`Go to ${item.label}`}
                // Prevent navigation if link is missing/invalid
                onClick={(e) => !item.link && e.preventDefault()}
              >
                {index === 0 && <img src={ArrowLeft} alt="previous" />}
                {item.label}
              </Link>
          )}
          {index < items.length - 1 && <span className="breadcrumb-separator">
            <img src={ArrowRight} alt="arrow" /></span>}
        </React.Fragment>
      ))}
    </div>
  );
};

export default Breadcrumb;
