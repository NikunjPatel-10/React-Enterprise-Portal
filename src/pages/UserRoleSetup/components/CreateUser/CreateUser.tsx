import React, {
  useState,
  useMemo,
  useCallback,
  useEffect,
  useRef,
} from "react";
import styles from "./CreateUser.module.css";
import Button from "../../../../shared/components/Buttons/Button.tsx";
import Input from "../../../../shared/components/Inputs/Input/Input.tsx";
import SelectInput from "../../../../shared/components/Inputs/SelectInput/SelectInput.tsx";
import {
  getAllRoleGroups,
} from "../../../../shared/utilities/services/shared.service.ts";
import { saveUserRole } from "../../utilities/services/user-role-setup-service.tsx";
import { useNavigate, useSearchParams } from "react-router-dom";
import { UserRoleValidationMessages } from "../../utilities/constants/constants.tsx";
import axiosInstance, { endpoints } from "../../../../utils/axios.ts";

import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader.tsx";
import NewTimeRangePicker from "../../../../shared/components/TimeRangePicker/NewTimeRangePicker/NewTimeRangePicker.tsx";
import {
  lockScroll,
  unlockScroll,
} from "../../../../shared/utilities/functions/scrollLock.ts";
import { STRINGS } from "../../../../core/utilities/constants/strings.tsx";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";
import { useIsTabletView } from "../../../../shared/utilities/hooks/useIsTabletView.ts";
import { useKeyboardFocusNavigation } from "../../../../shared/utilities/functions/useKeyboardFocusNavigation.ts";
import { useScrollObserver } from "../../../../shared/utilities/hooks/useScrollObserver.ts";
import RoleGroupComponent from "../RoleGroupComponent/RoleGroupComponent.tsx";
import ModuleMenuRolesComponent from "../ModuleMenuRoles/ModuleMenuRoles.tsx";
import { useManualScrollDetection } from "../../../../shared/utilities/hooks/useManualScrollDetection.ts";
import SystemUserSuccessPopup from "../../../../shared/components/Popups/SystemUserSuccessPopup/SystemUserSuccessPopup.tsx";
import PhoneInput from "../../../../shared/components/Inputs/PhoneInput/PhoneInput.tsx";
import { useBreadcrumb } from "../../../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { TabName } from "../../../../core/utilities/enums/core.enum.ts";
import { deepEqual } from "../../../../shared/utilities/functions/deepEqual.ts";
import { useUnsavedChanges } from "../../../../shared/utilities/hooks/useUnsavedChanges.tsx";
import { focusField } from "../../../../shared/utilities/functions/focusFields.ts";
import { CREATE_USER_FORM_STRINGS } from "../../utilities/constants/strings.tsx";
import CommonSearchableSelect from "../../../../shared/components/Inputs/CommonSearchableSelectInput/CommonSearchableSelect.tsx";

interface SysUserDetailDto {
  branchList: string[];
  departmentId: string;
  designationId: string;
  reportingTo: string;
  accessLevel: string;
  loginStartTime: string;
  loginEndTime: string;
  ipAddress: string | any;
}

interface FormData {
  userId: string | any;
  fullName: string;
  username: string;
  password: string;
  email: string;
  contactNumber: string;
  enterpriseId: string | null;
  keycloakOrganizationId: string | null;
  loginUserId: string | null;
  userDetailRequired: boolean;
  sysUserDetailDto: SysUserDetailDto;
  defaultRoleName: string;
  roleIdList: number[];
}

interface RoleSetupPayload extends Omit<FormData, "fullName"> {
  firstName: string;
  lastName: string;
}

const CreateUserRole = () => {
  const steps = [
    { id: "primaryInfo", title: "Primary Information" },
    { id: "rolesResponsibility", title: "Roles & Responsibility" },
    { id: "roleAssignments", title: "Access Control" },
  ];
  const contentRef = useRef<HTMLDivElement | null>(null);
  const isTabletView = useIsTabletView();
  const navigate = useNavigate();
  const { isManuallyClicked, setIsManuallyClicked, setProgrammaticScroll } =
    useManualScrollDetection({
      contentRef,
    });
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // State for role IDs from RoleGroupComponent
  const [selectedRoleIdsFromGroups, setSelectedRoleIdsFromGroups] = useState<
    number[]
  >([]);
  const [selecetdRoles, setSelecetdRoles] = useState<number[]>([]);
  const [popupData, setPopupData] = useState({});
  const fieldRefs = useRef<Record<string, any>>({});

  // Dummy data for testing
  const [userFormData] = useState<FormData>({
    userId: "",
    username: "",
    password: "",
    email: "",
    contactNumber: "",
    enterpriseId: null,
    keycloakOrganizationId: null,
    loginUserId: null,
    userDetailRequired: true,
    sysUserDetailDto: {
      branchList: [],
      departmentId: "",
      designationId: "",
      reportingTo: "",
      accessLevel: "",
      loginStartTime: "09:00",
      loginEndTime: "17:00",
      ipAddress: "",
    },
    defaultRoleName: "",
    roleIdList: [],
    fullName: "",
  });
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get("mainTab") || "Dashboard";
  const systemUserId = searchParams.get("systemUserId");
  const editMode = systemUserId;
  const { setBreadcrumbs } = useBreadcrumb();
  const tab = searchParams.get("mainTab");
  useEffect(() => {
    setBreadcrumbs([
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      { label: ROUTE_LABELS[ROUTES.SYSTEM_USER_DASHBOARD], link: ROUTES.SYSTEM_USER_DASHBOARD },
      ...(tab === TabName.SYSTEM_USER_LIST
        ? [{ label: TabName.SYSTEM_USER_BREADCRUMB_LIST, link: `${ROUTES.SYSTEM_USER_DASHBOARD}?mainTab=${TabName.SYSTEM_USER_LIST}` }]
        : []),
      { label: systemUserId ? TabName.EDIT_SYSTEM_USER : ROUTE_LABELS[ROUTES.CREATE_SYSTEM_USER], active: true },
    ]);
  }, [tab, setBreadcrumbs]);


  // Add state for triggering scroll to error
  const [shouldScrollToError, setShouldScrollToError] = useState(false);

  // Initialize newFormData based on params.id
  const newFormData = {
    userId: "",
    fullName: "",
    username: "",
    password: "",
    email: "",
    contactNumber: "",
    enterpriseId: null,
    keycloakOrganizationId: null,
    loginUserId: null,
    userDetailRequired: true,
    sysUserDetailDto: {
      branchList: [],
      departmentId: "",
      designationId: "",
      reportingTo: "",
      accessLevel: "",
      loginStartTime: "09:00",
      loginEndTime: "17:00",
      ipAddress: "",
    },
    defaultRoleName: "USER",
    roleIdList: [],
  };
  const [formData, setFormData] = useState<FormData>(newFormData);
  const initialFormDataLoaded = useRef<FormData | null>(newFormData);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState<
    Partial<
      Record<
        | keyof FormData
        | keyof SysUserDetailDto
        | "loginEndTime"
        | "workingTime",
        string
      >
    >
  >({});

  const [hasHadValue, setHasHadValue] = useState<
    Partial<Record<keyof FormData | keyof SysUserDetailDto, boolean>>
  >({});
  const [currentStep, setCurrentStep] = useState("primaryInfo");
  const [isPopupActive, setIsPopupActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [allRoleGroupData, setAllRoleGroupData] = useState<any[]>([]);

  const [roleData, setRoleData] = useState<any[]>([]);
  const [selectedRoleGroups, setSelectedRoleGroups] = useState([]);



  // UseEffect to Lock the scroll of the body using lockscroll function
  useEffect(() => {
    lockScroll();
    return () => {
      unlockScroll();
    };
  }, []);


  // useEffect to scroll the form to app when screen size becomes greater than 1024 px to avoid overflow hidden
  useEffect(() => {
    if (!isTabletView) {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  }, [isTabletView]);

  useEffect(() => {
    if (systemUserId !== null) {
      gerSystemUserGetByIdApi();
    }
  }, []);

  useEffect(() => {
    getAllGroups();
    // getMenuRoles();

  }, []);

  // Update formData when params.id changes
  useEffect(() => {
    if (systemUserId) {
      setFormData(newFormData);
    }
  }, [systemUserId, userFormData]);

  const scrollToSection = (stepId: string) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsManuallyClicked(true);
    setProgrammaticScroll(true);
    setCurrentStep(stepId);
    const element = document.getElementById(`step-${stepId}`);
    const contentContainer = document.querySelector(
      `.${styles.verticalFormContent}`
    );
    if (element && contentContainer) {
      // Get the element's position relative to the content container
      const elementOffsetTop = element.offsetTop;

      // Scroll to the element with some padding from top
      contentContainer.scrollTo({
        top: elementOffsetTop - 50, // 20px padding from top
        behavior: "smooth",
      });
      timeoutRef.current = setTimeout(() => {
        setProgrammaticScroll(false);
      }, 1000);
    }
  };

  // Add useEffect to handle scrolling to the first error
  useEffect(() => {
    if (shouldScrollToError) {
      const errorSpans = document.querySelectorAll(`.text-input-error`);
      const firstErrorSpan = Array.from(errorSpans).find(
        (el) => el.textContent?.trim()
      );
      if (firstErrorSpan) {
        const nearestFormAnchor = firstErrorSpan.closest(".formSectionAnchor");
        const nearestFormAnchorId = nearestFormAnchor?.id;
        if (nearestFormAnchorId) {
          scrollToSection(nearestFormAnchorId.slice(5));
        }
      }
      setShouldScrollToError(false);
    }
  }, [shouldScrollToError]);

  useKeyboardFocusNavigation({
    currentSectionId: currentStep,
    onSectionChange: scrollToSection,
    contentRef,
    sectionSelector: ".formSectionAnchor",
    enabled: true,
  });

  //  scroll observer
  const { visibleSection } = useScrollObserver({
    contentRef,
    sectionSelector: ".formSectionAnchor",
    rootMargin: editMode ? "-200px 0px -35% 0px" : "0px 0px -70% 0px",
  });


  const gerSystemUserGetByIdApi = async () => {
    if (systemUserId !== null) {
      try {
        const response: any = await axiosInstance.post(
          endpoints.dashboardSystemUser.dashboardSystemUserGetById,
          {
            systemUserId: systemUserId ?? "",
          }
        );
        const res = response.data;
        if (res.rcode === 200) {
          const userData = res.rdata;
          // Convert userRoles from strings to integers
          const roleIds =
            userData.userRoles?.map((role) => parseInt(role)) || [];

          const populatedData = {
            userId: userData.id || "",
            username: userData.displayName || "",
            password: "", // Don't set password from API for security reasons
            email: userData.email || "",
            contactNumber: userData.mobileNumber || "",
            enterpriseId: userData.enterpriseId || null,
            keycloakOrganizationId: userData.keycloakOrganizationId || null,
            loginUserId: userData.loginUserId || null,
            userDetailRequired: true,
            sysUserDetailDto: {
              branchList: userData.branchList.map((branch) => branch.branchId),
              departmentId: userData.departmentId || "",
              designationId: userData.designationId || "",
              reportingTo: userData.reportingId || "",
              accessLevel: userData.accessLevel || "",
              loginStartTime: userData.loginStartTime || "",
              loginEndTime: userData.loginEndTime || "",
              ipAddress: userData.ipAddress || "",
            },
            defaultRoleName: userData.defaultRoleName || "",
            roleIdList: roleIds,
            fullName: userData.displayName || "-",
          }
          // Update formData with API response data
          setFormData(populatedData);

          initialFormDataLoaded.current = populatedData;

          // Also update selectedRoleIdsFromGroups with the role IDs
          setSelectedRoleIdsFromGroups(roleIds);
        }

      } catch (error) {
        console.log(error);
      }
    }
  };



  // Fetch role groups, departments, designations, branches, and reporting data


  const getMenuRoles = async (search: string) => {
    try {
      const response = await axiosInstance.get(
        `${endpoints.systemRoleGroup.moduleMenuRole}?searchParam=${search}`
      );
      const res = response.data;
      if (res.rcode === 200) {
        setRoleData(res.rdata);
        if (res.rdata) {
          // ✅ Find roleId for CLAPCLE_DEFAULT_ROLE
          const clapcleRole = res.rdata
            .flatMap(module => module.subModules)
            .flatMap(subModule => subModule.menus)
            .flatMap(menu => menu.subMenus)
            .flatMap(subMenu => subMenu.roles)
            .find(role => role.roleCode === "CLAPCLE_DEFAULT_ROLE");

          setSelectedRoleIdsFromGroups([clapcleRole?.roleId]);
        }
      }

    } catch (error) {
      console.log(error);
    }
  };

  const handleSearch = (query: any) => {
    getMenuRoles(query);
  };

  const getAllGroups = async () => {
    const roleGroupPayload = {
      searchText: "",
      groupId: null,
      fieldType: null,
      fieldId: null,
      level: 4,
    };
    try {
      const response = await getAllRoleGroups(roleGroupPayload);
      const res = response.data;
      if (res.rcode === 200 && res.rdata) {
        setAllRoleGroupData(res.rdata);
      }

    } catch (error) {
      console.error(error);
    }
  };


  /* ------------------------------------------------------------------
   * Memos & Handlers
   * ------------------------------------------------------------------ */

  // Check if form has changed
  const hasFormChanged = useMemo(() => {
    if (!initialFormDataLoaded.current) return false;
    const initial = initialFormDataLoaded.current;
    const current = formData;
    if (deepEqual(initial, current)) return false; //deepEqual function to check if objects are equal
    return true;
  }, [formData]);

  // Check if form has unsaved changes and show popup
  const { UnsavedChangesPopup } = useUnsavedChanges({
    hasUnsavedChanges: hasFormChanged, isFormSubmitted: isSubmitted
  });


  // Handle role group changes
  const handleRoleGroupChange = (roleIds: number[]) => {
    setSelectedRoleIdsFromGroups(roleIds);
    setFormData((prev) => ({
      ...prev,
      roleIdList: [...new Set([...prev.roleIdList, ...roleIds])],
    }));

    // Clear role error when any role is selected
    if (roleIds.length > 0) {
      setErrors((prev) => ({ ...prev, roleIdList: "" }));
    }
  };

  // Handle role changes from ModuleMenuRolesComponent
  const handleRoleChange = (updateRoleIds: number[]) => {
    setFormData((prev) => ({
      ...prev,
      roleIdList: [
        ...new Set([...selectedRoleIdsFromGroups, ...updateRoleIds]),
      ],
    }));
  };

  const validateField = (
    field: string,
    value: any,
    validations: { type: string; value: string; message: string }[]
  ) => {
    for (const validation of validations) {
      switch (validation.type) {
        case "required":
          if (
            validation.value === "true" &&
            (value === undefined ||
              value === null ||
              (typeof value === "string" && value.trim() === "") ||
              (Array.isArray(value) && value.length === 0))
          ) {
            return validation.message;
          }
          break;
        case "pattern":
          if (
            value &&
            typeof value === "string" &&
            !new RegExp(validation.value).test(value)
          ) {
            return validation.message;
          }
          break;
        case "minLength":
          if (
            value &&
            typeof value === "string" &&
            value.length < parseInt(validation.value, 10)
          ) {
            return validation.message;
          }
          break;
        default:
          break;
      }
    }
    return "";
  };

  const validateFormOnSubmit = useCallback(() => {
    const newErrors: Partial<
      Record<
        | keyof FormData
        | keyof SysUserDetailDto
        | "loginEndTime"
        | "workingTime",
        string
      >
    > = {};

    const fields = [
      {
        id: "fullName",
        validations: [
          { type: "required", value: "true", message: UserRoleValidationMessages.FullName_Required },
          { type: "pattern", value: "^[A-Za-z ]+$", message: UserRoleValidationMessages.FullName_Invalid },
        ],
      },

      {
        id: "email",
        validations: [
          { type: "required", value: "true", message: UserRoleValidationMessages.Email_Required },
          { type: "pattern", value: "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$", message: UserRoleValidationMessages.Email_Invalid },
        ],
      },
      {
        id: "password",
        validations: [
          { type: "required", value: systemUserId ? "false" : "true", message: UserRoleValidationMessages.Password_Required },
          { type: "pattern", value: "^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[!@#$%^&*]).{8,32}$", message: UserRoleValidationMessages.Password_Invalid },
        ],
      },
      {
        id: "contactNumber",
        validations: [
          { type: "required", value: "true", message: UserRoleValidationMessages.ContactNumber_Required },
          { type: "minLength", value: "10", message: UserRoleValidationMessages.ContactNumber_MinLength },
          { type: "pattern", value: "^([6-9][0-9]{9})$", message: UserRoleValidationMessages.ContactNumber_Invalid },
        ],
      },
      {
        id: "branchList",
        validations: [
          { type: "required", value: "true", message: UserRoleValidationMessages.BranchList_Required },
        ],
        nested: true,
      },
      {
        id: "departmentId",
        validations: [
          { type: "required", value: "true", message: UserRoleValidationMessages.DepartmentId_Required },
        ],
        nested: true,
      },
      {
        id: "designationId",
        validations: [
          { type: "required", value: "true", message: UserRoleValidationMessages.DesignationId_Required },
        ],
        nested: true,
      },
      {
        id: "reportingTo",
        validations: [
          { type: "required", value: "true", message: UserRoleValidationMessages.ReportingTo_Required },
        ],
        nested: true,
      },
      {
        id: "accessLevel",
        validations: [
          { type: "required", value: "true", message: UserRoleValidationMessages.AccessLevel_Required },
        ],
        nested: true,
      },
      {
        id: "workingTime",
        validations: [
          { type: "required", value: "true", message: UserRoleValidationMessages.WorkingTime_Required },
        ],
        nested: true,
      },
      {
        id: "roleIdList",
        validations: [
          { type: "required", value: "true", message: UserRoleValidationMessages.RoleIdList_Required },
        ],
      },
    ];

    fields.forEach((field) => {
      const fieldId = field.id as keyof FormData | keyof SysUserDetailDto | "workingTime";

      let value = field.nested
        ? formData.sysUserDetailDto[fieldId as keyof SysUserDetailDto]
        : formData[fieldId as keyof FormData];

      let error = validateField(fieldId, value, field.validations);
      newErrors[fieldId] = error;

      // Special case: working time (start + end)
      if (fieldId === "workingTime") {
        const startValue = formData.sysUserDetailDto.loginStartTime;
        const endValue = formData.sysUserDetailDto.loginEndTime;

        newErrors["workingTime"] = validateField("workingTime", startValue, field.validations);
        newErrors["loginEndTime"] = validateField("loginEndTime", endValue, field.validations);
      }
    });

    setErrors(newErrors);
    return newErrors; // return full error object
  }, [formData]);


  const handleTimeRangeChange = (timeRange: { from: string; to: string }) => {
    const startTime = `${timeRange.from}:00`;
    const endTime = `${timeRange.to}:00`;

    setFormData((prev) => ({
      ...prev,
      sysUserDetailDto: {
        ...prev.sysUserDetailDto,
        loginStartTime: startTime,
        loginEndTime: endTime,
      },
    }));

    // Clear working time errors immediately
    setErrors((prev) => ({
      ...prev,
      workingTime: "",
      loginEndTime: "",
    }));

    // Optional: validate again
    if (startTime && endTime) {
      setHasHadValue((prev) => ({
        ...prev,
        loginStartTime: true,
        loginEndTime: true,
      }));
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error as soon as user starts typing
    setErrors((prev) => ({
      ...prev,
      [name]: "", // Clear error immediately
    }));


  };

  const handleChange = (fieldId: string, value: any) => {
    const clearError = () => {
      setErrors((prev) => ({ ...prev, [fieldId]: "" }));
    };

    if (["branchList", "departmentId", "designationId", "reportingTo", "accessLevel"].includes(fieldId)) {
      setFormData((prev) => ({
        ...prev,
        sysUserDetailDto: {
          ...prev.sysUserDetailDto,
          [fieldId]: fieldId === "branchList" ? value : value,
        },
      }));

      clearError(); // Clear error on change

      // Re-validate
      const validations = {
        branchList: [{ type: "required", value: "true", message: UserRoleValidationMessages.BranchList_Required }],
        departmentId: [{ type: "required", value: "true", message: UserRoleValidationMessages.DepartmentId_Required }],
        designationId: [{ type: "required", value: "true", message: UserRoleValidationMessages.DesignationId_Required }],
        reportingTo: [{ type: "required", value: "true", message: UserRoleValidationMessages.ReportingTo_Required }],
        accessLevel: [{ type: "required", value: "true", message: UserRoleValidationMessages.AccessLevel_Required }],
      }[fieldId] || [];

      const error = validateField(fieldId, value, validations);
      if (error) {
        setErrors((prev) => ({ ...prev, [fieldId]: error }));
      }
    } else if (fieldId === "contactNumber") {
      setFormData((prev) => ({ ...prev, contactNumber: value }));
      clearError();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // const isValid = validateFormOnSubmit();
    // if (!isValid) {
    //   setShouldScrollToError(true);
    //   return;
    // }

    const validationErrors = validateFormOnSubmit();

    // keep only errors that actually have messages
    const filteredErrors = Object.fromEntries(
      Object.entries(validationErrors).filter(([_, v]) => v)
    );

    if (Object.keys(filteredErrors).length > 0) {
      const firstErrorField = Object.keys(filteredErrors)[0];
      console.log("firstErrorField", firstErrorField)
      focusField(firstErrorField, fieldRefs);
      setShouldScrollToError(true);
      return;
    }

    setIsSubmitted(true)

    const updatedName = formData.fullName.split(" ");
    const submitData: RoleSetupPayload | any = {
      ...formData,
      firstName: updatedName[0] || "",
      lastName: updatedName[1] || "",
      userId: systemUserId ?? null,
      enterpriseId: null,
      keycloakOrganizationId: null,
      loginUserId: null,
      branchList: formData.sysUserDetailDto.branchList,
      roleIdList: selecetdRoles, // Use only selected roles
      sysUserDetailDto: {
        ...formData.sysUserDetailDto,
        departmentId: formData.sysUserDetailDto.departmentId,
        designationId: formData.sysUserDetailDto.designationId,
        reportingTo: formData.sysUserDetailDto.reportingTo,
        ipAddress: formData.sysUserDetailDto.ipAddress || null,
      },
      password: formData.password,
      isPasswordResetRequired: true,
    };
    delete (submitData as any).fullName;

    try {
      setLoading(true);
      const response = await saveUserRole(submitData);
      const res = response.data;
      if (res.rcode === 200) {
        setPopupData(submitData);
        setLoading(false);
        setFormData(newFormData); // Reset form
        setSelectedRoleIdsFromGroups([]); // Reset role IDs
        setSelectedRoleGroups([]);
        setIsPopupActive(true);
      }
      else {
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      console.error(error);
    }
  };

  const handleAddNewSystemUser = () => {
    setFormData(newFormData); // Reset form
    setIsPopupActive(false);
    navigate(`${ROUTES.EDIT_SYSTEM_USER}?mainTab=${tab}`, { replace: true });
    window.location.reload()
  };

  const handleViewSystemUserDetails = () => {
    navigate(`${ROUTES.SYSTEM_USER_DETAILS}?mainTab=${tab}`);
  }


  const clearFields = () => {
    if (editMode) {
      setFormData({ ...newFormData, email: formData.email, password: formData.password });
    } else {
      setFormData(newFormData);
    }
    setSelectedRoleIdsFromGroups([]);
    // setFormData(newFormData);
    setSelecetdRoles([]); // Reset selecetdRoles to clear ModuleMenuRolesComponent
    setErrors({});
    setHasHadValue({});
  };

  return (
    <div className={styles.appContainer}>
      <div className={styles.pageContainer}>
        {editMode && (
          <div className={styles.screenHeaderWrapper}>
            <ScreenHeader
              screenName="User Update"
              itemName={formData.fullName}
              contact={formData.contactNumber}
              email={formData.email}
            />
          </div>
        )}
        <div id="FormContainer" className={`${styles.verticalFormContainer} ${editMode ? styles.formContainerEdit : ""}`}>
          <div className={`${styles.verticalSidebar} ${editMode ? styles.formSidebarEdit : ""}`}>
            {steps.map((step) => (
              <React.Fragment key={step.id}>
                <div
                  className={`vertical-sidebar-item
                  ${isTabletView && step.id === currentStep ? "active" : ""}
                  ${!isTabletView &&
                      isManuallyClicked &&
                      step.id === currentStep
                      ? "active"
                      : ""
                    }
                  ${!isTabletView &&
                      !isManuallyClicked &&
                      step.id === visibleSection
                      ? "active"
                      : ""
                    }
                `}
                  onClick={() => scrollToSection(step.id)}
                >
                  {step.title}
                </div>
                {steps.length - 1 > steps.indexOf(step) && <span className="vertical-form-divider"></span>}
              </React.Fragment>
            ))}
          </div>
          <div ref={contentRef} className={`${styles.verticalFormContent} ${editMode ? styles.verticalFormContentEdit : ""} ${styles.hideScrollbar}`}>
            <form onSubmit={handleSubmit}>
              {/* Primary Information Section */}
              <div id="step-primaryInfo" className="formSectionAnchor">
                <div
                  className={`${styles.userProfileFormSection} primary-info-section`}
                >
                  <div className={styles.sectionHeader}>
                    <h3>Primary Information</h3>
                  </div>
                  <div
                    className="primary-info-section"
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "24px",
                    }}
                  >
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(2, 1fr)",
                        gap: "24px",
                        alignItems: "stretch",
                        padding: "8px",
                      }}
                    >
                      <div
                        style={{
                          gridColumn: "span 1",
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <Input
                          label={CREATE_USER_FORM_STRINGS.FULL_NAME}
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleInputChange}

                          errorMessage={errors.fullName}
                          placeholder={CREATE_USER_FORM_STRINGS.FULL_NAME_PLACEHOLDER_TEXT}
                          required={true}
                          autoFocus={true}
                          toolTipText={CREATE_USER_FORM_STRINGS.FULL_NAME_TOOLTIP_TEXT}
                        />
                      </div>
                      <div
                        style={{
                          gridColumn: "span 1",
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <Input
                          label={CREATE_USER_FORM_STRINGS.EMAIL}
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          autoComplete="false"
                          errorMessage={errors.email}
                          placeholder={CREATE_USER_FORM_STRINGS.EMAIL_PLACEHOLDER_TEXT}
                          required={true}
                          disabled={!!systemUserId}
                          toolTipText={CREATE_USER_FORM_STRINGS.EMAIL_TOOLTIP_TEXT}
                        />
                      </div>
                      <div
                        style={{
                          gridColumn: "span 1",
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <Input
                          label={CREATE_USER_FORM_STRINGS.PASSWORD}
                          name="password"
                          type="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          autoComplete="false"
                          errorMessage={errors.password}
                          placeholder={CREATE_USER_FORM_STRINGS.PASSWORD_PLACEHOLDER_TEXT}
                          required={true}
                          toolTipText={CREATE_USER_FORM_STRINGS.PASSWORD_TOOLTIP_TEXT
                          }
                        />
                      </div>
                      <div
                        style={{
                          gridColumn: "span 1",
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <PhoneInput
                          label={CREATE_USER_FORM_STRINGS.CONTACT_NUMBER}
                          name="contactNumber"
                          countryCode="+91"
                          value={formData.contactNumber}
                          onChange={(phone, code) =>
                            handleChange("contactNumber", phone)
                          }

                          placeholder={CREATE_USER_FORM_STRINGS.CONTACT_NUMBER_PLACEHOLDER_TEXT}
                          required
                          errorMessage={errors.contactNumber}
                          toolTipText={CREATE_USER_FORM_STRINGS.CONTACT_NUMBER_TOOLTIP_TEXT}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Roles & Responsibility Section */}
              <div id="step-rolesResponsibility" className="formSectionAnchor">
                <div
                  className={`${styles.userProfileFormSection} roles-responsibility-section`}
                >
                  <div className={styles.sectionHeader}>
                    <h3>Roles & Responsibility</h3>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(2, 1fr)",
                        gap: "24px",
                        alignItems: "stretch",
                        padding: "8px 0px",
                      }}
                    >
                      <div
                        style={{
                          gridColumn: "span 1",
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >


                        <CommonSearchableSelect
                          label={CREATE_USER_FORM_STRINGS.BRANCH}
                          value={formData.sysUserDetailDto.branchList || []}
                          onChange={(val) => {
                            handleChange("branchList", val)
                          }}
                          behavior={"multi-select-search"}
                          showCheckbox={true}
                          placeholder={STRINGS.BRANCH_SELECT_PLACEHOLDER_TEXT}
                          optionVariant="branch"
                          showClearButton={true}
                          showAllOptionOnBranchField={true}
                          required={true}
                          errorMessage={errors.branchList}
                        />
                      </div>
                      <div
                        style={{
                          gridColumn: "span 1",
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <CommonSearchableSelect
                          label={CREATE_USER_FORM_STRINGS.DEPARTMENT}
                          value={formData.sysUserDetailDto.departmentId}
                          onChange={(val) => handleChange("departmentId", val)}
                          behavior={"single-select"}
                          showCheckbox={true}
                          placeholder={CREATE_USER_FORM_STRINGS.DEPARTMENT_PLACEHOLDERTEXT}
                          optionVariant="department"
                          showClearButton={true}
                          required={true}
                          errorMessage={errors.departmentId}
                        />
                      </div>
                      <div
                        style={{
                          gridColumn: "span 1",
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <CommonSearchableSelect
                          label={CREATE_USER_FORM_STRINGS.DESIGNATION}
                          value={formData.sysUserDetailDto.designationId}
                          onChange={(val) => handleChange("designationId", val)}
                          behavior={"single-select"}
                          showCheckbox={true}
                          placeholder={CREATE_USER_FORM_STRINGS.DESIGNATION_PLACEHOLDERTEXT}
                          optionVariant="designation"
                          showClearButton={true}
                          dependsOn={formData.sysUserDetailDto.departmentId}
                          required={true}
                          errorMessage={errors.designationId}
                        />
                      </div>
                      <div
                        style={{
                          gridColumn: "span 1",
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <CommonSearchableSelect
                          label={CREATE_USER_FORM_STRINGS.REPORTING_TO}
                          value={formData.sysUserDetailDto.reportingTo}
                          onChange={(val) => handleChange("reportingTo", val)}
                          behavior={"single-select-search"}
                          showCheckbox={true}
                          placeholder={CREATE_USER_FORM_STRINGS.REPORTING_TO_PLACEHOLDER_TEXT}
                          optionVariant="system-user"
                          showClearButton={true}
                          required={true}
                          errorMessage={errors.reportingTo}
                        />
                      </div>
                      <div
                        style={{
                          gridColumn: "span 1",
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <SelectInput
                          label={CREATE_USER_FORM_STRINGS.ACCESS_LEVEL}
                          value={formData.sysUserDetailDto.accessLevel}
                          onChange={(val) => handleChange("accessLevel", val)}

                          options={[
                            { value: "ADMIN", label: "Admin" },
                            { value: "USER", label: "User" },
                          ]}
                          errorMessage={errors.accessLevel}
                          placeholder={CREATE_USER_FORM_STRINGS.ACCESS_LEVEL_PLACEHOLDER_TEXT}
                          required={true}
                          name="accessLevel"
                        />
                      </div>
                      <div
                        style={{
                          gridColumn: "span 1",
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <div className={styles.timeRangeWrapper}>
                          <NewTimeRangePicker
                            label={CREATE_USER_FORM_STRINGS.WORKING_TIME}
                            value={{
                              from: formData.sysUserDetailDto.loginStartTime.slice(
                                0,
                                5
                              ),
                              to: formData.sysUserDetailDto.loginEndTime.slice(
                                0,
                                5
                              ),
                            }}
                            onChange={handleTimeRangeChange}
                            required={true}
                          />
                        </div>
                      </div>
                      <div
                        style={{
                          gridColumn: "span 1",
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <Input
                          label={CREATE_USER_FORM_STRINGS.IP_ADDRESS}
                          name="ipAddress"
                          value={formData.sysUserDetailDto.ipAddress}
                          onChange={(e) =>
                            handleChange({
                              target: {
                                name: "sysUserDetailDto.ipAddress",
                                value: e.target.value,
                              },
                            })
                          }
                          errorMessage={errors.ipAddress}
                          placeholder={CREATE_USER_FORM_STRINGS.IP_ADDRESS_PLACEHOLDER_TEXT}
                        />
                      </div>
                      <div
                        style={{
                          gridColumn: "span 1",
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Access Control Section */}
              <div id="step-roleAssignments" className="formSectionAnchor">
                <div
                  className={`${styles.userProfileFormSection} role-assignments-section`}
                >
                  <div className={styles.sectionHeader}>
                    <h3>Access Control</h3>
                  </div>
                  <div
                    className="role-assignments-section"
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "24px",
                    }}
                  >
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(1, 1fr)",
                        gap: "24px",
                        alignItems: "stretch",
                      }}
                    >
                      <div
                        style={{
                          gridColumn: "span 1",
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <RoleGroupComponent
                          setSelectedRoleGroups={setSelectedRoleGroups}
                          selectedRoleGroups={selectedRoleGroups}
                          data={allRoleGroupData}
                          userFormData={formData} // Pass formData instead of userFormData
                          onRoleChange={handleRoleChange}
                          onRoleGroupChange={handleRoleGroupChange} // Add callback for role group changes
                        />
                        <ModuleMenuRolesComponent
                          data={roleData}
                          onRoleChange={handleRoleChange}
                          preSelectedRoleIds={selectedRoleIdsFromGroups}
                          setSelecetdRoles={setSelecetdRoles}
                          onSearch={handleSearch} // Pass role IDs from groups
                        />
                        {errors.roleIdList && (
                          <span className={styles.fieldError}>
                            {errors.roleIdList}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.formNavigation}>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={clearFields}
                >
                  {"Clear Fields"}
                </Button>
                <Button type="submit" variant="primary">
                  {"Save User"}
                </Button>
              </div>
            </form>
          </div>


          <SystemUserSuccessPopup
            systemUserData={popupData}
            isActive={isPopupActive}
            onAddSystemUser={handleAddNewSystemUser}
            onViewDetails={handleViewSystemUserDetails}
          />
        </div>

      </div>
      {UnsavedChangesPopup}
    </div>
  );
};

export default CreateUserRole;
