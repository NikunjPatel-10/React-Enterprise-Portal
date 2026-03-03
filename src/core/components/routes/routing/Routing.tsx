import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "../../AppLayout/AppLayout.tsx";
import Home from "../../../../pages/Home/Home";
import Activity from "../../../../pages/Activity/Activity";
import NotesDocument from "../../../../pages/NotesDocument/NotesDocument";
import SignupPage from "../../../../pages/Signup/Signup";
import LoginPage from "../../../../pages/Login/Login";
import ModuleConfig from "../../../../pages/ModuleConfig/ModuleConfig";
import VerifyOTPPage from "../../../../pages/VerifyOTP/VerifyOTP";
import Profile from "../../../../pages/Profile/Profile";
import EditProfile from "../../../../pages/Profile/Edit-Profile/EditProfile";
import ResetPasswordPage from "../../../../pages/ResetPassword/ResetPassword";
import ForgotPasswordPage from "../../../../pages/ForgotPassword/ForgotPassword";
import CreateNewPasswordPage from "../../../../pages/NewPassword/NewPassword";
import AccessDenied from "../../../../utils/AccessDenied";
import CustomerForm from "../../../../pages/Customer-Form/CustomerForm";
import FlowCreator from "../../../../shared/components/WorkFlow/FlowCreator/FlowCreator";
import WrappedFlowCreator from "../../../../shared/components/WorkFlow/FlowCreator/FlowCreator";
import DepartmentSetup from "../../../../pages/DepartmentSetup/DepartmentSetup";
import CreateDepartment from "../../../../pages/DepartmentSetup/components/DepartmentForm/CreateDepartment/CreateDepartment";
import PublicRoutes from "../PublicRoutes/PublicRoutes";
import ProtectedRoutes from "../ProtectedRoutes/ProtectedRoutes";
import CreateRoleGroup from "../../../../pages/RolesSetup/CreateRoleGroup/CreateRoleGroup";
import RoleSetup from "../../../../pages/RolesSetup/RolesSetup";
import CreateRole from "../../../../pages/RolesSetup/CreateRole/CreateRole";
import SystemUsersSetup from "../../../../pages/UserRoleSetup/SystemUsersSetup";
import CreateUserRole from "../../../../pages/UserRoleSetup/components/CreateUser/CreateUser";
import VendorForm from "../../../../pages/Vendor-Form/VendorForm.tsx";
import CreateProductForm from "../../../../pages/ProductSetup/component/CreateProduct/CreateProduct";
import ProductSetup from "../../../../pages/ProductSetup/ProductSetup";
import EmployeeForm from "../../../../pages/Employee-Form/EmployeeForm.tsx";
import BranchForm from "../../../../pages/Branch-Form/BranchForm.tsx";
import CategoryList from "../../../../pages/Category-Setup/component/CategoryList/CategoryList.tsx";
import CategorySetup from "../../../../pages/Category-Setup/CategorySetup.tsx";
import GlobalKeyCreate from "../../../../pages/Global-Key-Value/component/GlobalKeyCreate/GlobalKeyCreate.tsx";
import GlobalKeyValue from "../../../../pages/Global-Key-Value/GlobalKeyValue.tsx";
import TrialProtectedRoutes from "../TrialProtectedRoutes/TrialProtectedRoutes.tsx";
import EditModuleSelection from "../../../../pages/ModuleConfig/ModuleSelection/components/EditModuleSelection/EditModuleSelection.tsx";
import { ModuleSelectionProvider } from "../../../../pages/ModuleConfig/ModuleSelection/ModuleSelectionContext.tsx";
import UpdateModules from "../../../../pages/Payment/components/UpdateModules/UpdateModules.tsx";
import Payment from "../../../../pages/Payment/Payment.tsx";
import StaticAndDynamicForm from "../../../../pages/Static-Form/StaticForm.tsx";
import StaticDesignerForm from "../../../../pages/Static-Form/staticDesignerForm.tsx";
import ResourceEnrichmentHistory from "../../../../pages/ResourceEnrichmentHistory/ResourceEnrichmentHistory.tsx";
import ResourceEnrichmentDetails from "../../../../pages/ResourceEnrichmentDetails/ResourceEnrichmentDetails.tsx";
import { HsnSacSetup } from "../../../../pages/HsnSacSetup/HsnSacSetup.tsx";
import HsnSacForm from "../../../../pages/HsnSacSetup/component/HsnSacForm/HsnSacForm.tsx";
import { CostCenterSetup } from "../../../../pages/CostCenterSetup/CostCenterSetup.tsx";
import CreateCostCenter from "../../../../pages/CostCenterSetup/component/CreateCostCenter/CreateCostCenter.tsx";
import { TcsSetup } from "../../../../pages/TcsSetup/TcsSetup.tsx";
import CreateTcs from "../../../../pages/TcsSetup/component/CreateTcs/CreateTcs.tsx";
import { TdsSetup } from "../../../../pages/TdsSetup/TdsSetup.tsx";
import CreateTds from "../../../../pages/TdsSetup/component/CreateTds/CreateTds.tsx";
import FieldList from "../../../../pages/FieldsSetup/FieldsList/FieldsList.tsx";
import FieldCreate from "../../../../pages/FieldsSetup/CreateFields/CreateFields.tsx";
import FieldDetailsPage from "../../../../pages/FieldsSetup/FieldsList/components/FieldDetails/FieldDetails.tsx";
import { BranchDashboard } from "../../../../pages/Dashboard-Branch/Dashboard-branch.tsx";
import BranchDetailsForm from "../../../../pages/Branch-Form/BranchDetailForm.tsx";
import { EmployeeDashboard } from "../../../../pages/Dashboard-Employee/Dashboard-Employee.tsx";
import { StockCategorySetup } from "../../../../pages/StockCategorySetup/StockCategorySetup.tsx";
import CreateStockCategorySetup from "../../../../pages/StockCategorySetup/component/CreateStockCategorySetup/CreateStockCategorySetup.tsx";
import { GstCategorySetup } from "../../../../pages/GstCategorySetup/GstCategorySetup.tsx";
import CreateGstCategorySetup from "../../../../pages/GstCategorySetup/component/CreateGstCategorySetup/CreateGstCategorySetup.tsx";
import { jwtDecode } from "../../../../utils/utils.ts";
import ViewStockCategorySetup from "../../../../pages/StockCategorySetup/component/ViewStockCategorySetup/ViewStockCategorySetup.tsx";
// Import role constants
import {
    ORG_ADMIN_ROLE,
    EMPLOYEE_DRAFT_ADD_ROLE,
    EMPLOYEE_FORM_BUILDER_VIEW_ROLE,
    EMPLOYEE_VIEW_ROLE,
    VENDOR_DRAFT_ADD_ROLE,
    VENDOR_FORM_BUILDER_VIEW_ROLE,
    VENDOR_VIEW_ROLE,
    CUSTOMER_DRAFT_ADD_ROLE,
    CUSTOMER_FORM_BUILDER_VIEW_ROLE,
    CUSTOMER_VIEW_ROLE,
    BRANCH_DRAFT_ADD_ROLE,
    BRANCH_FORM_BUILDER_VIEW_ROLE,
    BRANCH_VIEW_ROLE,
    FIELD_LIST_ROLE,
    FIELD_ADD_ROLE,
    FIELD_GETBYID_ROLE,
    UNIT_LIST_ROLE,
    UNIT_ADD_ROLE,
    STOCK_CATEGORY_ADD_ROLE,
    STOCK_CATEGORY_GETBYID_ROLE,
    STOCK_CATEGORY_LIST_ROLE,
    GST_CATEGORY_LIST_ROLE,
    GST_CATEGORY_ADD_ROLE,
    GST_CATEGORY_GETBYID_ROLE,
    BRANCH_VIEW_ALL_ROLE,
    CUSTOMER_VIEW_ALL_ROLE,
    VENDOR_VIEW_ALL_ROLE,
    EMPLOYEE_VIEW_ALL_ROLE,
    UNIT_GETBYID_ROLE,
    TDS_TCS_LIST_ROLE,
    TDS_TCS_ADD_ROLE,
    TDS_TCS_GETBYID_ROLE,
    COST_CENTER_ADD_ROLE,
    COST_CENTER_GETBYID_ROLE,
    COST_CENTER_LIST_ROLE,
    HSN_SAC_CODE_ADD_ROLE,
    HSN_SAC_CODE_GETBYID_ROLE,
    HSN_SAC_CODE_LIST_ROLE,
    SYSTEM_USER_ADD_ROLE,
    SYSTEM_USER_VIEW_ALL_ROLE,
    SYSTEM_USER_VIEW_ROLE,
    SYSTEM_USER_GETBYID_ROLE, BOOK_MASTER_VIEW_ROLE, BOOK_MASTER_ADD_EDIT_ROLE, BOOK_MASTER_GETBYID_ROLE,
} from "../RoleConstants";
import { UnitSetup } from "../../../../pages/UnitSetup/UnitSetup.tsx";
import CreateUnit from "../../../../pages/UnitSetup/component/CreateUnit/CreateUnit.tsx";
import UnitDetails from "../../../../pages/UnitSetup/component/UnitDetails/UnitDetails.tsx";
import TdsDetails from "../../../../pages/TdsSetup/component/TdsDetails/TdsDetails.tsx";
import TcsDetails from "../../../../pages/TcsSetup/component/TcsDetails/TcsDetails.tsx";
import CostCenterDetails from "../../../../pages/CostCenterSetup/component/CostCenterDetails/CostCenterDetails.tsx";
import HsnSacDetails from "../../../../pages/HsnSacSetup/component/HsnSacDetails/HsnSacDetails.tsx";
import ScrollToTop from "../../ScrollToTop/ScrollToTop.tsx";
import DesignationForm from "../../../../pages/DepartmentSetup/components/Designation/DesignationForm.tsx";
import { SystemUserDashboard } from "../../../../pages/Dashboard-System-User/Dashboard-System-User.tsx";
import SystemUserDetail from "../../../../pages/SystemUserDetail/SystemUserDetail.tsx";
import NotesDetailPage from "../../../../pages/NotesDocument/components/NotesDetailPage/NotesDetailPage.tsx";
import DocumentDetailsPage from "../../../../pages/NotesDocument/components/DocumentDetailPage/DocumentDetailPage.tsx";
import CreateGstGroupSetup from "../../../../pages/GstGroupSetup/component/CreateGstGroupSetup/CreateGstGroupSetup.tsx";
import { GstGroupSetup } from "../../../../pages/GstGroupSetup/GstGroupSetup.tsx";
import ViewGstGroupSetup from "../../../../pages/GstGroupSetup/component/ViewGstGroupSetup/ViewGstGroupSetup.tsx";
import LedgerHeadSetup from "../../../../pages/LedgerHeadSetup/LedgerHeadSetup.tsx";
import LedgerHeadForm from "../../../../pages/LedgerHeadSetup/components/LedgerHeadForm/LedgerHeadForm.tsx";
import LedgerDetailsPage from "../../../../pages/Dashboard-Ledge/components/LedgerDetails/LedgerDetails.tsx";
import LedgerAccountForm from "../../../../pages/Dashboard-Ledge/components/CreateLedger/CreateLedger.tsx";
import { LedgerDashboard } from "../../../../pages/Dashboard-Ledge/Dashboard-Ledger.tsx";
import { BookSettingsDashboard } from "../../../../pages/Dashboard-BookSettings/Dashboard-Book-Settings.tsx";
import BookSettingsForm from "../../../../pages/Book-Settings-Form/Book-Settings-Form.tsx";
import { CustomerDashboard } from "../../../../pages/Dashboard-Customer/CustomerDashboard.tsx";
import CustomerDetailsForm from "../../../../pages/Customer-Form/components/CustomerDetailForm/CustomerDetailsForm.tsx";
import FormulaList from "../../../../pages/FormulaBuilder/FormulaList/FormulaList.tsx";
import FormulaCreate from "../../../../pages/FormulaBuilder/components/FormulaCreate/FormulaCreate.tsx";
import FormulaDetailsPage from "../../../../pages/FormulaBuilder/FormulaList/components/FormulaDetails/FormulaDetails.tsx";
import ViewGstCategorySetup from "../../../../pages/GstCategorySetup/component/ViewGstCategorySetup/ViewGstCategorySetup.tsx";
import VerifySignUpOTP from "../../../../pages/VerifySignupOTP/VerifySignUpOTP.tsx";
import BranchResourceDetails from "../../../../pages/BranchResourceDetails/BranchResourceDetails.tsx";
import EmployeeResourceDetails from "../../../../pages/EmployeeResourceDetails/EmployeeResourceDetails.tsx";
import EmployeeDetailsForm from "../../../../pages/Employee-Form/components/EmployeeDetailForm/EmployeeDetailsForm.tsx";
import CustomerDetailsReview
    from "../../../../pages/Customer-Form/components/CustomerDetailForm/CustomerDetailsReview.tsx";
import BranchDetailsReview from "../../../../pages/Branch-Form/components/BranchDetailForm/BranchDetailsReview.tsx";
import { VendorDashboard } from "../../../../pages/Dashboard-Vendor/VendorDashboard.tsx";
import VendorResourceDetails from "../../../../pages/VendorResourceDetails/VendorResourceDetails.tsx";
import VendorDetailsForm from "../../../../pages/Vendor-Form/components/VendorDetailForm/VendorDetailsForm.tsx";
import EmployeeDetailsReview from "../../../../pages/Employee-Form/components/EmployeeDetailForm/EmployeeDetailsReview.tsx";
import VendorDetailsReview from "../../../../pages/Vendor-Form/components/VendorDetailForm/VendorDetailsReview.tsx";
import TermsAndConditions from "../../../../pages/TermsAndConditions/TermsAndConditions.tsx";
import Unauthorized from "../../../../shared/components/UnauthorizedPopup/UnauthorizedPopup.tsx";
import SessionExpiredPopup from "../../../../shared/components/SessionExpiredPopup/SessionExpiredPopup.tsx";
import { ROUTES } from "../../../utilities/constants/routes.tsx";
import BookSettingsDetailsForm from "../../../../pages/Book-Settings-Form/BookSettingsDetailForm/BookSettingsDetailForm.tsx";
import { ProductDashboard } from "../../../../pages/Dashboard-Product/ProductDashboard.tsx";
import ProductResourceDetails from "../../../../pages/ProductResourceDetails/ProductResourceDetails.tsx";
import BookSettingsResourceDetails from "../../../../pages/BookSettingsResourceDetails/BookSettingsResourceDetails.tsx";
import CategorySetupForm from "../../../../pages/Category-Setup/component/CategorySetupForm/CategorySetupForm.tsx";
import ProductDetails from "../../../../pages/ProductSetup/component/ProductDetails/ProductDetails.tsx";
import CreateOpeningBalance from "../../../../pages/OpeningBills-Setup/CreateBalance/CreateBalance.tsx";
import JvForm from "../../../../pages/JvForm/JvForm.tsx";
import {JvDashboard} from "../../../../pages/Dashboard-Jv/JvDashboard.tsx";
import CategoryDetails from "../../../../pages/Category-Setup/component/CategoryDetails/CategoryDetails.tsx";
import { InvoiceDashboard } from "../../../../pages/Dashboard-Transection/InvoiceDashboard.tsx";
import InvoiceResourceDetails from "../../../../pages/InvoiceResourceDetails/InvoiceResourceDetails.tsx";
import { ProductLineItemsProvider } from "../../../../store/ProductLineItemsContext.tsx";
import SalesTransaction from "../../../../pages/SalesTransection/SalesTransaction.tsx";

function ProtectedRoute({ allowedRoles, children }) {
  const token = localStorage.getItem("jwt_access_token");
  const decodedToken = jwtDecode(token);
  // console.log("decodedToken", JSON.stringify(decodedToken?.resource_access['clapcle-erp']['roles']));
  const user = JSON.stringify(
    decodedToken?.resource_access["clapcle-erp"]["roles"]
  );
  if (token) {
    if (!allowedRoles.some((r) => user.includes(r))) {
      return <Navigate to={ROUTES.ACCESS_DENIED} />;
    }
  }

  return children;
}

const Routing = () => {
  return (
    <>
      <ScrollToTop />

      <Routes>
        <Route path={ROUTES.ACCESS_DENIED} element={<AccessDenied />}></Route>
        <Route path={ROUTES.UNAUTHORIZED} element={<Unauthorized />}></Route>
        <Route path={ROUTES.SESSION_EXPIRED} element={<SessionExpiredPopup />}></Route>

        <Route element={<PublicRoutes />}>
          <Route path={ROUTES.SIGNUP} element={<SignupPage />}></Route>
          <Route path={ROUTES.LOGIN} element={<LoginPage />}></Route>
          <Route path={ROUTES.VERIFYOTP} element={<VerifyOTPPage />} />
          <Route path={ROUTES.VERIFY_SINGUP_OTP} element={<VerifySignUpOTP />} />
          <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />}></Route>
          <Route
            path={ROUTES.FORGET_PASSWORD}
            element={<ForgotPasswordPage />}
          ></Route>
          <Route
            path={ROUTES.NEW_PASSWORD}
            element={<CreateNewPasswordPage />}
          ></Route>
        </Route>

        <Route element={<TrialProtectedRoutes />}>
          {/* <Route path="" element={<AppLayout />}> */}
            <Route path={ROUTES.MODULE_CONFIG} element={<ModuleConfig />} />
            <Route path={ROUTES.EDIT_MODULE} element={<EditModuleSelection />} />
            <Route path={ROUTES.TERMS_AND_CONDITION}   element={<TermsAndConditions/>} />
          {/* </Route> */}
        </Route>

        <Route element={<ProtectedRoutes />}>
          <Route path="" element={<AppLayout />}>



            <Route path={ROUTES.PROFILE} element={<Profile />}></Route>
            <Route path={ROUTES.EDIT_PROFILE} element={<EditProfile />}></Route>
            <Route path={ROUTES.PAYMENT} element={<Payment />} />

            <Route path={ROUTES.WORKFLOW_SETUP} element={<FlowCreator />}></Route>
            <Route
              path={ROUTES.WORKFLOW_SETUP}
              element={<WrappedFlowCreator />}
            ></Route>
            <Route
              path={ROUTES.UPDATE_MODULE}
              element={
                <ModuleSelectionProvider>
                  <UpdateModules />
                </ModuleSelectionProvider>
              }
            />

            <Route
              path={ROUTES.DEPARTMENT_SETUP}
              element={<DepartmentSetup />}
            ></Route>
            <Route
              path={ROUTES.CREATE_DEPARTMENT}
              element={<CreateDepartment />}
            ></Route>
            <Route
              path={ROUTES.ACTIVITY}
              element={<Activity />}
            ></Route>
            <Route
              path={ROUTES.EDIT_DEPARTMENT}
              element={<CreateDepartment />}
            ></Route>
            <Route
              path={ROUTES.CREATE_DESIGNATION}
              element={<DesignationForm />}
            ></Route>
            <Route
              path={ROUTES.EDIT_DESIGNATION}
              element={<DesignationForm />}
            ></Route>

            <Route path={ROUTES.ROLES_SETUP} element={<RoleSetup />}></Route>
            <Route
              path={ROUTES.CREATE_ROLEGROUP}
              element={<CreateRoleGroup />}
            ></Route>
            <Route
              path={ROUTES.UPDATE_ROLEGROUP}
              element={<CreateRoleGroup />}
            ></Route>

            <Route path={ROUTES.CREATE_ROLE} element={<CreateRole />} />

            <Route path={ROUTES.CREATE_CATEGORY} element={<CategorySetupForm />} />
            <Route path={ROUTES.UPDATE_CATEGORY} element={<CategorySetupForm />} />
            <Route path={ROUTES.CATEGORY_DETAILS} element={<CategoryDetails />} />
            <Route path={ROUTES.CATEGORY_SETUP} element={<CategorySetup />} />
            <Route path={ROUTES.CREATE_PRODUCT} element={<CreateProductForm />} />
            <Route path={ROUTES.PRODUCT_DETAILS_FORM} element={<ProductDetails/>} />

            <Route path={ROUTES.PRODUCT_SETUP} element={<ProductSetup />} />
            <Route path="" element={<Navigate to={ROUTES.LOGIN} />}></Route>

            <Route
              path={ROUTES.STATIC_FORM}
              element={<StaticAndDynamicForm />}
            ></Route>
            <Route
              path={ROUTES.STATIC_DESIGNER_FORM}
              element={<StaticDesignerForm />}
            ></Route>

            <Route path={ROUTES.ACTIVITY} element={<Activity />}></Route>


              {/* Branch/Customer/Vendor/employee Routes*/}
            <Route
              path={ROUTES.BRANCH_DETAILS}
              element={<BranchResourceDetails />}
            />
              <Route
                  path={ROUTES.CUSTOMER_DETAILS}
                  element={<ResourceEnrichmentDetails />}
              /> <Route
                  path={ROUTES.VENDOR_DETAILS}
                  element={<VendorResourceDetails />}
              />
              <Route
                  path={ROUTES.EMPLOYEE_DETAILS}
                  element={<EmployeeResourceDetails />}
              />
              <Route
                  path={ROUTES.BOOK_SETTING_DETAIL}
                  element={<BookSettingsResourceDetails />}
              />

            <Route path={ROUTES.NOTES_DETAILS} element={<NotesDetailPage />} />
            <Route path={ROUTES.DOCUMENT_DETAILS} element={<DocumentDetailsPage />} />

            <Route
              path={ROUTES.RESOURCE_ENRICHMENT_ACTIVITY}
              element={<ResourceEnrichmentHistory />}
            />
            <Route path={ROUTES.GLOBAL_KEY_VALUE} element={<GlobalKeyValue />} />
            <Route path={ROUTES.GLOBAL_KEY_CREATE} element={<GlobalKeyCreate />} />
            <Route
              path={ROUTES.GLOBAL_KEY_UPDATE}
              element={<GlobalKeyCreate />}
            />

            <Route
              path={ROUTES.LEDGER_HEAD_SETUP}
              element={<LedgerHeadSetup />}
            ></Route>
            <Route
              path={ROUTES.CREATE_LEDGER_HEAD}
              element={<LedgerHeadForm />}
            ></Route>

            {/* BookSettings dashboard and form Routes*/}
            <Route
              path={ROUTES.BOOK_SETTINGS}
              element={
                <ProtectedRoute allowedRoles={[BOOK_MASTER_VIEW_ROLE,ORG_ADMIN_ROLE]}>
                  <BookSettingsDashboard />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.BOOKS_SETTING_FORM}
              element={
                <ProtectedRoute allowedRoles={[BOOK_MASTER_ADD_EDIT_ROLE,ORG_ADMIN_ROLE]}>
                  <BookSettingsForm />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.BOOK_SETTING_DETAILS_FORM}
              element={
                <ProtectedRoute allowedRoles={[BOOK_MASTER_GETBYID_ROLE,ORG_ADMIN_ROLE]}>
                  <BookSettingsDetailsForm />
                </ProtectedRoute>
              }
            ></Route>

            {/* System User dashboard and form Routes*/}

            <Route
              path={ROUTES.CREATE_SYSTEM_USER}
              element={
                <ProtectedRoute
                  allowedRoles={[SYSTEM_USER_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <CreateUserRole />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.EDIT_SYSTEM_USER}
              element={
                <ProtectedRoute
                  allowedRoles={[SYSTEM_USER_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <CreateUserRole />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.SYSTEM_USERS}
              element={
                <ProtectedRoute
                  allowedRoles={[SYSTEM_USER_VIEW_ROLE, ORG_ADMIN_ROLE]}
                >
                  <SystemUsersSetup />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.SYSTEM_USER_DASHBOARD}
              element={
                <ProtectedRoute
                  allowedRoles={[SYSTEM_USER_VIEW_ALL_ROLE, ORG_ADMIN_ROLE]}
                >
                  <SystemUserDashboard />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.SYSTEM_USER_DETAILS}
              element={
                <ProtectedRoute
                  allowedRoles={[SYSTEM_USER_GETBYID_ROLE, ORG_ADMIN_ROLE]}
                >
                  <SystemUserDetail />
                </ProtectedRoute>
              }
            ></Route>

            {/* Employee dashboard and form Routes*/}
            <Route
              path={ROUTES.EMPLOYEE_FORM}
              element={
                <ProtectedRoute
                  allowedRoles={[EMPLOYEE_DRAFT_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <EmployeeForm mode={false} />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.EMPLOYEE_DESIGNER_FORM}
              element={
                <ProtectedRoute
                  allowedRoles={[
                    EMPLOYEE_FORM_BUILDER_VIEW_ROLE,
                    ORG_ADMIN_ROLE,
                  ]}
                >
                  <EmployeeForm mode={true} />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.EMPLOYEE_DASHBOARD}
              element={
                <ProtectedRoute
                  allowedRoles={[EMPLOYEE_VIEW_ALL_ROLE, ORG_ADMIN_ROLE]}
                >
                  <EmployeeDashboard />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.EMPLOYEE_DETAILS_FORM}
              element={
                <ProtectedRoute
                  allowedRoles={[EMPLOYEE_VIEW_ROLE, ORG_ADMIN_ROLE]}
                >
                  <EmployeeDetailsForm />
                </ProtectedRoute>
              }
            ></Route>
              <Route
                  path={ROUTES.EMPLOYEE_DETAILS_REVIEW}
                  element={
                      <ProtectedRoute
                          allowedRoles={[EMPLOYEE_VIEW_ROLE, ORG_ADMIN_ROLE]}
                      >
                          <EmployeeDetailsReview />
                      </ProtectedRoute>
                  }
              ></Route>


            {/* Vendor dashboard and form Routes*/}
            <Route
              path={ROUTES.VENDOR_FORM}
              element={
                <ProtectedRoute
                  allowedRoles={[VENDOR_DRAFT_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <VendorForm mode={false} />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.VENDOR_DESIGNER_FORM}
              element={
                <ProtectedRoute
                  allowedRoles={[VENDOR_FORM_BUILDER_VIEW_ROLE, ORG_ADMIN_ROLE]}
                >
                  <VendorForm mode={true} />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.VENDOR_DASHBOARD}
              element={
                <ProtectedRoute
                  allowedRoles={[VENDOR_VIEW_ALL_ROLE, ORG_ADMIN_ROLE]}
                >
                  <VendorDashboard />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.VENDOR_DETAILS_FORM}
              element={
                <ProtectedRoute
                  allowedRoles={[VENDOR_VIEW_ROLE, ORG_ADMIN_ROLE]}
                >
                  <VendorDetailsForm />
                </ProtectedRoute>
              }
            ></Route>

              <Route
                  path={ROUTES.VENDOR_DETAILS_REVIEW}
                  element={
                      <ProtectedRoute
                          allowedRoles={[VENDOR_VIEW_ROLE, ORG_ADMIN_ROLE]}
                      >
                          <VendorDetailsReview />
                      </ProtectedRoute>
                  }
              ></Route>

            {/* Customer dashboard and form Routes*/}
            <Route
              path={ROUTES.CUSTOMER_FORM}
              element={
                <ProtectedRoute
                  allowedRoles={[CUSTOMER_DRAFT_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <CustomerForm mode={false} />
                </ProtectedRoute>
              }
            ></Route>
              <Route
              path={ROUTES.CUSTOMER_FORM_FROM_LIST_TAB}
              element={
                <ProtectedRoute
                  allowedRoles={[CUSTOMER_DRAFT_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <CustomerForm mode={false} />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.CUSTOMER_DESIGNER_FORM}
              element={
                <ProtectedRoute
                  allowedRoles={[
                    CUSTOMER_FORM_BUILDER_VIEW_ROLE,
                    ORG_ADMIN_ROLE,
                  ]}
                >
                  <CustomerForm mode={true} />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.HOME}
              element={<Home />}
            ></Route>
            <Route
              path={ROUTES.CUSTOMER_DASHBOARD}
              element={
                <ProtectedRoute
                  allowedRoles={[CUSTOMER_VIEW_ALL_ROLE, ORG_ADMIN_ROLE]}
                >
                  <CustomerDashboard />
                </ProtectedRoute>
              }
            ></Route>

              <Route path={ROUTES.NOTES_DOCUMENT} element={<NotesDocument />} />
              <Route path={ROUTES.CUSTOMER_NOTES_DOCUMENT} element={<NotesDocument />} />
              <Route path={ROUTES.CUSTOMER_DETAILS_NOTES_DOCUMENT} element={<NotesDocument />} />

              <Route path={ROUTES.BRANCH_NOTES_DOCUMENT} element={<NotesDocument />} />
              <Route path={ROUTES.BRANCH_DETAILS_NOTES_DOCUMENT} element={<NotesDocument />} />

              <Route path={ROUTES.VENDOR_NOTES_DOCUMENT} element={<NotesDocument />} />
              <Route path={ROUTES.VENDOR_DETAILS_NOTES_DOCUMENT} element={<NotesDocument />} />

              <Route path={ROUTES.EMPLOYEE_NOTES_DOCUMENT} element={<NotesDocument />} />
              <Route path={ROUTES.EMPLOYEE_DETAILS_NOTES_DOCUMENT} element={<NotesDocument />} />

              <Route path={ROUTES.BOOK_SETTINGS_NOTES_DOCUMENT} element={<NotesDocument />} />
              <Route path={ROUTES.BOOK_SETTINGS_DETAILS_NOTES_DOCUMENT} element={<NotesDocument />} />

              <Route
              path={ROUTES.CUSTOMER_DETAILS_FORM}
              element={
                <ProtectedRoute
                  allowedRoles={[CUSTOMER_VIEW_ROLE, ORG_ADMIN_ROLE]}
                >
                  <CustomerDetailsForm />
                </ProtectedRoute>
              }
            ></Route>

              <Route
                  path={ROUTES.CUSTOMER_DETAILS_REVIEW}
                  element={
                      <ProtectedRoute
                          allowedRoles={[CUSTOMER_VIEW_ROLE, ORG_ADMIN_ROLE]}
                      >
                          <CustomerDetailsReview />
                      </ProtectedRoute>
                  }
              ></Route>

            {/* Branch dashboard and form Routes*/}
            <Route
              path={ROUTES.BRANCH_FORM}
              element={
                <ProtectedRoute
                  allowedRoles={[BRANCH_DRAFT_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <BranchForm mode={false} />
                </ProtectedRoute>
              }
            ></Route><Route
              path={ROUTES.BRANCH_FORM_FROM_LIST_TAB}
              element={
                <ProtectedRoute
                  allowedRoles={[BRANCH_DRAFT_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <BranchForm mode={false} />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.BRANCH_DESIGNER_FORM}
              element={
                <ProtectedRoute
                  allowedRoles={[BRANCH_FORM_BUILDER_VIEW_ROLE, ORG_ADMIN_ROLE]}
                >
                  <BranchForm mode={true} />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.BRANCH_DASHBOARD}
              element={
                <ProtectedRoute
                  allowedRoles={[BRANCH_VIEW_ALL_ROLE, ORG_ADMIN_ROLE]}
                >
                  <BranchDashboard />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.BRANCH_DETAILS_FORM}
              element={
                <ProtectedRoute
                  allowedRoles={[BRANCH_VIEW_ROLE, ORG_ADMIN_ROLE]}
                >
                  <BranchDetailsForm />
                </ProtectedRoute>
              }
            ></Route>

              <Route
                  path={ROUTES.BRANCH_DETAILS_REVIEW}
                  element={
                      <ProtectedRoute
                          allowedRoles={[BRANCH_VIEW_ROLE, ORG_ADMIN_ROLE]}
                      >
                          <BranchDetailsReview />
                      </ProtectedRoute>
                  }
              ></Route>


                {/* Product Dashboard */}


              <Route
                  path={ROUTES.PRODUCT_DASHBOARD}
                  element={
                      <ProtectedRoute
                          allowedRoles={[ORG_ADMIN_ROLE]}
                      >
                    <ProductDashboard />
                      </ProtectedRoute>
                  }
              ></Route>
                <Route
                  path={ROUTES.PRODUCT_FORM}
                  element={
                      <ProtectedRoute
                          allowedRoles={[ORG_ADMIN_ROLE]}
                      >
                    <CreateProductForm />
                      </ProtectedRoute>
                  }
              ></Route>
               <Route
                  path={ROUTES.PRODUCT_DETAIL}
                  element={<ProductResourceDetails />}
              />


            {/*  */}

            <Route
              path={ROUTES.LEDGER_DASHBOARD}
              element={
                <ProtectedRoute allowedRoles={[ORG_ADMIN_ROLE]}>
                  <LedgerDashboard />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.CREATE_LEDGER}
              element={
                <ProtectedRoute allowedRoles={[ORG_ADMIN_ROLE]}>
                  <LedgerAccountForm />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.VIEW_LEDGER}
              element={
                <ProtectedRoute allowedRoles={[ORG_ADMIN_ROLE]}>
                  <LedgerDetailsPage />
                </ProtectedRoute>
              }
            ></Route>
            {/* Field Master Routes*/}
            <Route
              path={ROUTES.FIELDS_SETUP}
              element={
                <ProtectedRoute
                  allowedRoles={[FIELD_LIST_ROLE, ORG_ADMIN_ROLE]}
                >
                  <FieldList />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.CREATE_FIELD}
              element={
                <ProtectedRoute allowedRoles={[FIELD_ADD_ROLE, ORG_ADMIN_ROLE]}>
                  <FieldCreate />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.UPDATE_FIELD}
              element={
                <ProtectedRoute allowedRoles={[FIELD_ADD_ROLE, ORG_ADMIN_ROLE]}>
                  <FieldCreate />
                </ProtectedRoute>
              }
            ></Route>

            <Route
              path={ROUTES.FIELD_DETAILS}
              element={
                <ProtectedRoute
                  allowedRoles={[FIELD_GETBYID_ROLE, ORG_ADMIN_ROLE]}
                >
                  <FieldDetailsPage />
                </ProtectedRoute>
              }
            ></Route>

            {/* Stock Master Routes*/}
            <Route
              path={ROUTES.CREATE_STOCK_CATEGORY}
              element={
                <ProtectedRoute
                  allowedRoles={[STOCK_CATEGORY_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <CreateStockCategorySetup />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.UPDATE_STOCK_CATEGORY}
              element={
                <ProtectedRoute
                  allowedRoles={[STOCK_CATEGORY_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <CreateStockCategorySetup />
                </ProtectedRoute>
              }
            ></Route>

            <Route
              path={ROUTES.VIEW_STOCK_CATEGORY}
              element={
                <ProtectedRoute
                  allowedRoles={[STOCK_CATEGORY_GETBYID_ROLE, ORG_ADMIN_ROLE]}
                >
                  <ViewStockCategorySetup />
                </ProtectedRoute>
              }
            ></Route>

            <Route
              path={ROUTES.STOCK_CATEGORY_SETUP}
              element={
                <ProtectedRoute
                  allowedRoles={[STOCK_CATEGORY_LIST_ROLE, ORG_ADMIN_ROLE]}
                >
                  <StockCategorySetup />
                </ProtectedRoute>
              }
            ></Route>

            {/* Gst Group Master Routes*/}
            <Route
              path={ROUTES.CREATE_GST_GROUP_SETUP}
              element={
                <ProtectedRoute
                  allowedRoles={[STOCK_CATEGORY_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <CreateGstGroupSetup />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.UPDATE_GST_GROUP_SETUP}
              element={
                <ProtectedRoute
                  allowedRoles={[STOCK_CATEGORY_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <CreateGstGroupSetup />
                </ProtectedRoute>
              }
            ></Route>

            <Route
              path={ROUTES.VIEW_GST_GROUP_SETUP}
              element={
                <ProtectedRoute
                  allowedRoles={[STOCK_CATEGORY_GETBYID_ROLE, ORG_ADMIN_ROLE]}
                >
                  <ViewGstGroupSetup />
                </ProtectedRoute>
              }
            ></Route>

            <Route
              path={ROUTES.GST_GROUP_SETUP}
              element={
                <ProtectedRoute
                  allowedRoles={[STOCK_CATEGORY_LIST_ROLE, ORG_ADMIN_ROLE]}
                >
                  <GstGroupSetup />
                </ProtectedRoute>
              }
            ></Route>

            {/* GST Master Routes*/}
            <Route
              path={ROUTES.GST_CATEGORY_SETUP}
              element={
                <ProtectedRoute
                  allowedRoles={[GST_CATEGORY_LIST_ROLE, ORG_ADMIN_ROLE]}
                >
                  <GstCategorySetup />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.CREATE_GST_CATEGORY_SETUP}
              element={
                <ProtectedRoute
                  allowedRoles={[GST_CATEGORY_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <CreateGstCategorySetup />
                </ProtectedRoute>
              }
            ></Route>
            <Route
              path={ROUTES.UPDATE_GST_CATEGORY_SETUP}
              element={
                <ProtectedRoute
                  allowedRoles={[GST_CATEGORY_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <CreateGstCategorySetup />
                </ProtectedRoute>
              }
            ></Route>

            <Route
              path={ROUTES.VIEW_GST_CATEGORY_SETUP}
              element={
                <ProtectedRoute
                  allowedRoles={[GST_CATEGORY_GETBYID_ROLE, ORG_ADMIN_ROLE]}
                >
                  <ViewGstCategorySetup />
                </ProtectedRoute>
              }
            ></Route>

            {/* Unit setup Routes */}

            <Route
              path={ROUTES.UNIT_SETUP}
              element={
                <ProtectedRoute allowedRoles={[UNIT_LIST_ROLE, ORG_ADMIN_ROLE]}>
                  <UnitSetup />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.CREATE_UNIT_SETUP}
              element={
                <ProtectedRoute allowedRoles={[UNIT_ADD_ROLE, ORG_ADMIN_ROLE]}>
                  <CreateUnit />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.UPDATE_UNIT_SETUP}
              element={
                <ProtectedRoute allowedRoles={[UNIT_ADD_ROLE, ORG_ADMIN_ROLE]}>
                  <CreateUnit />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.UNIT_DETAILS}
              element={
                <ProtectedRoute
                  allowedRoles={[UNIT_GETBYID_ROLE, ORG_ADMIN_ROLE]}
                >
                  <UnitDetails />
                </ProtectedRoute>
              }
            />

            {/* TDS setup routes */}

            <Route
              path={ROUTES.TDS_SETUP}
              element={
                <ProtectedRoute
                  allowedRoles={[TDS_TCS_LIST_ROLE, ORG_ADMIN_ROLE]}
                >
                  <TdsSetup />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.CREATE_TDS}
              element={
                <ProtectedRoute
                  allowedRoles={[TDS_TCS_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <CreateTds />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.UPDATE_TDS}
              element={
                <ProtectedRoute
                  allowedRoles={[TDS_TCS_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <CreateTds />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.TDS_DETAILS}
              element={
                <ProtectedRoute
                  allowedRoles={[TDS_TCS_GETBYID_ROLE, ORG_ADMIN_ROLE]}
                >
                  <TdsDetails />
                </ProtectedRoute>
              }
            />
            {/* TcS setup routes */}

            <Route
              path={ROUTES.TCS_SETUP}
              element={
                <ProtectedRoute
                  allowedRoles={[TDS_TCS_LIST_ROLE, ORG_ADMIN_ROLE]}
                >
                  <TcsSetup />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.CREATE_TCS}
              element={
                <ProtectedRoute
                  allowedRoles={[TDS_TCS_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <CreateTcs />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.UPDATE_TCS}
              element={
                <ProtectedRoute
                  allowedRoles={[TDS_TCS_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <CreateTcs />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.TCS_DETAILS}
              element={
                <ProtectedRoute
                  allowedRoles={[TDS_TCS_GETBYID_ROLE, ORG_ADMIN_ROLE]}
                >
                  <TcsDetails />
                </ProtectedRoute>
              }
            />
            {/* Cost Center setup routes */}

            <Route
              path={ROUTES.COST_CENTER_SETUP}
              element={
                <ProtectedRoute
                  allowedRoles={[COST_CENTER_LIST_ROLE, ORG_ADMIN_ROLE]}
                >
                  <CostCenterSetup />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.CREATE_COST_CENTER}
              element={
                <ProtectedRoute
                  allowedRoles={[COST_CENTER_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <CreateCostCenter />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.UPDATE_COST_CENTER}
              element={
                <ProtectedRoute
                  allowedRoles={[COST_CENTER_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <CreateCostCenter />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.COST_CENTER_DETAILS}
              element={
                <ProtectedRoute
                  allowedRoles={[COST_CENTER_GETBYID_ROLE, ORG_ADMIN_ROLE]}
                >
                  <CostCenterDetails />
                </ProtectedRoute>
              }
            />

            {/* HSN-SAC setup routes */}

            <Route
              path={ROUTES.HSN_SAC_SETUP}
              element={
                <ProtectedRoute
                  allowedRoles={[HSN_SAC_CODE_LIST_ROLE, ORG_ADMIN_ROLE]}
                >
                  <HsnSacSetup />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.CREATE_HSN_SAC}
              element={
                <ProtectedRoute
                  allowedRoles={[HSN_SAC_CODE_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <HsnSacForm />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.UPDATE_HSN_SAC}
              element={
                <ProtectedRoute
                  allowedRoles={[HSN_SAC_CODE_ADD_ROLE, ORG_ADMIN_ROLE]}
                >
                  <HsnSacForm />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.HSN_SAC_DETAILS}
              element={
                <ProtectedRoute
                  allowedRoles={[HSN_SAC_CODE_GETBYID_ROLE, ORG_ADMIN_ROLE]}
                >
                  <HsnSacDetails />
                </ProtectedRoute>
              }
            />

            {/* Formula Builder routes */}

              <Route
              path={ROUTES.FORMULA_SETUP}
              element={
                <ProtectedRoute
                  allowedRoles={[ ORG_ADMIN_ROLE]}
                >
                  <FormulaList />
                </ProtectedRoute>
              }
            />

                 <Route
              path={ROUTES.CREATE_FORMULA}
              element={
                <ProtectedRoute
                  allowedRoles={[ ORG_ADMIN_ROLE]}
                >
                  <FormulaCreate />
                </ProtectedRoute>
              }
            />

            <Route
              path={ROUTES.UPDATE_FORMULA}
              element={
                <ProtectedRoute
                  allowedRoles={[ ORG_ADMIN_ROLE]}
                >
                  <FormulaCreate />
                </ProtectedRoute>
              }
            />
               <Route
              path={ROUTES.FORMULA_DETAILS}
              element={
                <ProtectedRoute
                  allowedRoles={[ ORG_ADMIN_ROLE]}
                >
                  <FormulaDetailsPage />
                </ProtectedRoute>
              }
            />


{/* Opening Balance Routes */}

            <Route
              path={ROUTES.OPENING_BALANCE_SETUP}
              element={
                <ProtectedRoute
                  allowedRoles={[ ORG_ADMIN_ROLE]}
                >
                  <CreateOpeningBalance />
                </ProtectedRoute>
              }
            />

              <Route
                  path={ROUTES.JV_FORM}
                  element={
                      <ProtectedRoute
                          allowedRoles={[ ORG_ADMIN_ROLE]}
                      >
                          <JvForm />
                      </ProtectedRoute>
                  }
              />
              <Route
                  path={ROUTES.JV_DASHBOARD}
                  element={
                      <ProtectedRoute
                          allowedRoles={[ ORG_ADMIN_ROLE]}
                      >
                          <JvDashboard />
                      </ProtectedRoute>
                  }
              />
              <Route
                  path={ROUTES.jv_NOTES_DOCUMENT}
                  element={
                      <ProtectedRoute
                          allowedRoles={[ ORG_ADMIN_ROLE]}
                      >
                          <NotesDocument />
                      </ProtectedRoute>
                  }
              />

             <Route
              path={ROUTES.CREATE_INVOICE}
              element={
                <ProtectedRoute
                  allowedRoles={[ ORG_ADMIN_ROLE]}
                >
                  <ProductLineItemsProvider>
                 <SalesTransaction/>
                 </ProductLineItemsProvider>
                </ProtectedRoute>
              }
            />
             <Route
              path={ROUTES.INVOICE_UPDATE}
              element={
                <ProtectedRoute
                  allowedRoles={[ ORG_ADMIN_ROLE]}
                >
                 <SalesTransaction/>
                </ProtectedRoute>
              }
            />

            <Route
              path={ROUTES.INVOICE_DASHBOARD}
element={
                <ProtectedRoute
                  allowedRoles={[ ORG_ADMIN_ROLE]}
                >
                 <InvoiceDashboard/>
                </ProtectedRoute>
              }
              />

    <Route
              path={ROUTES.INVOICE_DETAILS}
element={
                <ProtectedRoute
                  allowedRoles={[ ORG_ADMIN_ROLE]}
                >
                 <InvoiceResourceDetails/>
                </ProtectedRoute>
              }
              />

          </Route>
           

        </Route>
        <Route path="*" element={<Navigate to={ROUTES.LOGIN} replace />} />
          <Route path={ROUTES.LOGIN} element={<LoginPage />} ></Route>
      </Routes>
    </>
  );
};

export default Routing;
