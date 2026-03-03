
import { useState, useEffect, useCallback, useRef } from "react";
import Button from "../../../../shared/components/Buttons/Button";
import styles from "./DepartmentForm.module.css";
import axiosInstance, { endpoints } from "../../../../utils/axios";
import moment from "moment";
import { useSearchParams } from "react-router-dom";
import { DepartmentValidationMessages } from "../../utilities/constants/constant";
import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";
import { useNodeContext } from "../../../../store/NodeContexts/DepartmentNodeContext";
import DepartmentDetailsForm from "./DepartmentDetailsForm/DepartmentDetailsForm";
import ContactDetailsForm from "./ContactDetailsForm/ContactDetailsForm";
import { useKeyboardFocusNavigation } from "../../../../shared/utilities/functions/useKeyboardFocusNavigation";
import { useScrollObserver } from "../../../../shared/utilities/hooks/useScrollObserver";
import { useIsTabletView } from "../../../../shared/utilities/hooks/useIsTabletView";
import { useManualScrollDetection } from "../../../../shared/utilities/hooks/useManualScrollDetection";
import { DepartmentSuccessPopup } from "../../../../shared/components/Popups/Popups";
import { STRINGS } from "../../../../core/utilities/constants/strings";
import { ROUTES } from "../../../../core/utilities/constants/routes";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb";
import { useBreadcrumb } from "../../../../store/breadcrumbContext";
import { focusField } from "../../../../shared/utilities/functions/focusFields";

type FieldKeys =
  | "departmentTitle"
  | "departmentCode"
  | "parentDepartment"
  | "rolesAndResponsibilities"
  | "contactPersonName"
  | "emailAddress"
  | "contactNumber"
  | "workingTime";

type ErrorsType = Partial<Record<FieldKeys, string | undefined>>;
type TouchedType = Partial<Record<FieldKeys, boolean>>;
type HasHadValueType = Partial<Record<FieldKeys, boolean>>;

const DepartmentForm = () => {
  const formSections = [
    { id: "departmentDetails", title: "Department Details" },
    { id: "contactDetails", title: "Contact Details" },
  ];

  const contentRef = useRef<HTMLDivElement | null>(null);
  const { isManuallyClicked, setIsManuallyClicked, setProgrammaticScroll } =
    useManualScrollDetection({ contentRef });
  const timeoutRef = useRef<any>(null);
  const isTabletView = useIsTabletView();
  const [departmentData, setDepartmentData] = useState<any>(null);
  const editMode = !!departmentData;
  const { nodes, addNode } = useNodeContext();
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [parentOptions, setParentOptions] = useState([]);
  const [errors, setErrors] = useState<ErrorsType>({});
  const [touched, setTouched] = useState<TouchedType>({});
  const [hasHadValue, setHasHadValue] = useState<HasHadValueType>({});
  const [currentStep, setCurrentStep] = useState("departmentDetails");
  const [loading, setIsLoading] = useState(false);
  const [popupData, setPopupData] = useState({});
  const [shouldScrollToError, setShouldScrollToError] = useState(false);
  const [searchParams] = useSearchParams();
  const { setBreadcrumbs } = useBreadcrumb();

  const departmentId = searchParams.get("departmentId");

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.DEPARTMENT_SETUP],
        link: ROUTES.DEPARTMENT_SETUP,
      },
      {
        label: departmentId
          ? ROUTE_LABELS[ROUTES.EDIT_DEPARTMENT]  
          : ROUTE_LABELS[ROUTES.CREATE_DEPARTMENT],
        link: departmentId ? `${ROUTES.EDIT_DEPARTMENT}?departmentId=${departmentId}` : ROUTES.CREATE_DEPARTMENT,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs, departmentId]);

  const [formData, setFormData] = useState({
    id: null,
    departmentTitle: "",
    departmentCode: "",
    parentDepartment: "",
    rolesAndResponsibilities: "",
    contactPersonName: "",
    emailAddress: "",
    contactNumber: "",
    workingTime: {
      from: "09:00",
      to: "17:00",
    },
  });

  useEffect(() => {
    if (departmentData) {
      setFormData({
        id: departmentData?.id || null,
        departmentTitle: departmentData?.title || "",
        departmentCode: departmentData?.departmentCode || "",
        parentDepartment: departmentData?.parentDepartmentId || "",
        rolesAndResponsibilities: departmentData?.rolesResponsibilities || "",
        contactPersonName: departmentData?.contactPersonName || "",
        emailAddress: departmentData?.contactEmail || "",
        contactNumber: departmentData?.contactPhone || "",
        workingTime: {
          from: normalizeTime(departmentData.workingFromTime),
          to: normalizeTime(departmentData.workingToTime),
        },
      });
    }
  }, [departmentData]);

  const getDepartmentData = async () => {
    try {
      setIsLoading(true);
      const response = await axiosInstance.get(
        `${endpoints.departmentAndDesignationSetup.getAllDepartmentAndDesignation}?departmentId=${departmentId}`
      );
      const res = response.data.rdata;
      if (res.departmentList && res.departmentList[0]) {
        setDepartmentData(res.departmentList[0]);
      } else {
        console.error("No department data found for the given ID");
      }
    } catch (error) {
      console.error("Error fetching department data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (departmentId) {
      getDepartmentData();
    }
  }, [departmentId]);

  const normalizeTime = (time: any): string => {
    if (!time) return "00:00";
    if (typeof time === "string") {
      const [h, m] = time.split(":");
      return `${pad2(Number(h) || 0)}:${pad2(Number(m) || 0)}`;
    }
    if (typeof time === "object" && time.hour != null && time.minute != null) {
      const h24 = convertTo24Hour(time.hour, time.meridiem);
      return `${pad2(h24)}:${pad2(time.minute)}`;
    }
    return "00:00";
  };

  const pad2 = (n: number | string) => String(n).padStart(2, "0");

  const convertTo24Hour = (hour: number, meridiem?: string) => {
    if (meridiem?.toUpperCase() === "AM") {
      return hour === 12 ? 0 : hour;
    } else if (meridiem?.toUpperCase() === "PM") {
      return hour === 12 ? 12 : hour + 12;
    }
    return hour;
  };

  useEffect(() => {
    if (!isTabletView) {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  }, [isTabletView]);



  const scrollToSection = (stepId: string) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsManuallyClicked(true);
    setProgrammaticScroll(true);
    setCurrentStep(stepId);
    const element = document.getElementById(`step-${stepId}`);
    const contentContainer = document.querySelector(
      `.${styles.departmentFormContent}`
    );

    if (element && contentContainer) {
      const elementOffsetTop = element.offsetTop;
      contentContainer.scrollTo({
        top: elementOffsetTop - 200,
        behavior: "smooth",
      });
      timeoutRef.current = setTimeout(() => {
        setProgrammaticScroll(false);
      }, 1000);
    }
  };

  useEffect(() => {
    if (shouldScrollToError) {
      const errorSpans = document.querySelectorAll(".text-input-error");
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

  const { visibleSection } = useScrollObserver({
    contentRef,
    sectionSelector: ".formSectionAnchor",
    rootMargin: editMode ? "-200px 0px -35% 0px" : "-200px 0px -52% 0px",
  });

  const validateField = (field: FieldKeys, value: any) => {
    switch (field) {
      case "departmentTitle":
        if (!value?.trim())
          return DepartmentValidationMessages.DepartmentTitle_Required;
        if (value.length < 2)
          return DepartmentValidationMessages.DepartmentTitle_MinLength;
        if (value.length > 50)
          return DepartmentValidationMessages.DepartmentTitle_MaxLength;
        if (!/^[a-zA-Z0-9.,\-\s]+$/.test(value))
          return DepartmentValidationMessages.DepartmentTitle_Invalid;
        return undefined;
      case "departmentCode":
        if (!value?.trim())
          return DepartmentValidationMessages.DepartmentCode_Required;
        if (value.length < 2)
          return DepartmentValidationMessages.DepartmentCode_MinLength;
        if (value.length > 50)
          return DepartmentValidationMessages.DepartmentCode_MaxLength;
        if (!/^[a-zA-Z0-9.,_\-\s]+$/.test(value))
          return DepartmentValidationMessages.DepartmentCode_Invalid;
        return undefined;
      case "rolesAndResponsibilities":
        if (value?.trim()) {
          if (!/^[^"]*$/.test(value))
            return DepartmentValidationMessages.RolesAndResponsibilities_Invalid;
          if (value.length > 200)
            return DepartmentValidationMessages.RolesAndResponsibilities_MaxLength;
        }
        return undefined;
      case "contactPersonName":
        if (value?.trim()) {
          if (!/^[A-Za-z\s]+$/.test(value))
            return DepartmentValidationMessages.ContactPersonName_Invalid;
        }
        return undefined;
      case "contactNumber":
        if (value?.trim()) {
          if (!/^([6-9][0-9]{9})$/.test(value))
            return DepartmentValidationMessages.ContactNumber_Invalid;
        }
        return undefined;
      case "emailAddress":
        if (value?.trim()) {
          if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value))
            return DepartmentValidationMessages.EmailAddress_Invalid;
        }
        return undefined;
      default:
        return undefined;
    }
  };

  const validateForm = useCallback(() => {
    const newErrors: ErrorsType = {
      departmentTitle: validateField("departmentTitle", formData.departmentTitle),
      departmentCode: validateField("departmentCode", formData.departmentCode),
      rolesAndResponsibilities: validateField(
        "rolesAndResponsibilities",
        formData.rolesAndResponsibilities
      ),
      contactPersonName: validateField(
        "contactPersonName",
        formData.contactPersonName
      ),
      contactNumber: validateField("contactNumber", formData.contactNumber),
      emailAddress: validateField("emailAddress", formData.emailAddress),
      workingTime: validateField("workingTime", formData.workingTime),
    };
  
    setErrors(newErrors);
  
    return newErrors;
  }, [formData]);
  

  const handleChange = (field: string, value: any) => {
    if (field === "workingTime") {
      setFormData((prev) => ({
        ...prev,
        workingTime: {
          from: value.from,
          to: value.to,
        },
      }));
    } 
    else {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }

   
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // setHasSubmittedOnce(true);
    const validationErrors = validateForm();

    // keep only errors that actually have messages
    const filteredErrors = Object.fromEntries(
      Object.entries(validationErrors).filter(([_, v]) => v)
    );
  
    if (Object.keys(filteredErrors).length > 0) {
      const firstErrorField = Object.keys(filteredErrors)[0];
      setShouldScrollToError(true);
      focusField(firstErrorField);
      return;
    }
      const formattedData = {
        id: formData.id || "",
        title: formData.departmentTitle,
        code: formData.departmentCode,
        parentDepartmentId: formData.parentDepartment || "",
        rolesResponsibilities: formData.rolesAndResponsibilities,
        contactPersonName: formData.contactPersonName,
        contactEmail: formData.emailAddress,
        contactPhone: formData.contactNumber,
        workingFromTime: moment(formData.workingTime.from, "HH:mm").format(
          "HH:mm:ss"
        ),
        workingToTime: moment(formData.workingTime.to, "HH:mm").format(
          "HH:mm:ss"
        ),
      };

      try {
        const response = await axiosInstance.post(
          endpoints.departmentAndDesignationSetup.saveUpdateDepartment,
          formattedData,
          { screenName: "create-department" }
        );
        const res = response.data;
        if (res.rcode === 200) {
          setPopupData(formattedData);
          addNode("department", formattedData);
          setShowSuccessPopup(true);
        }
      } catch (error) {
        console.error("Error saving department:", error);
      }
  };

  const handleClear = () => {
    if (editMode) {
      setFormData({
        id: departmentData?.id || null,
        departmentTitle: departmentData?.title || "",
        departmentCode: departmentData?.departmentCode || "",
        parentDepartment: departmentData?.parentDepartmentId || "",
        rolesAndResponsibilities: departmentData?.rolesResponsibilities || "",
        contactPersonName: departmentData?.contactPersonName || "",
        emailAddress: departmentData?.contactEmail || "",
        contactNumber: departmentData?.contactPhone || "",
        workingTime: {
          from: normalizeTime(departmentData.workingFromTime),
          to: normalizeTime(departmentData.workingToTime),
        },
      });
    } else {
      setFormData({
        id: null,
        departmentTitle: "",
        departmentCode: "",
        parentDepartment: "",
        rolesAndResponsibilities: "",
        contactPersonName: "",
        emailAddress: "",
        contactNumber: "",
        workingTime: {
          from: "09:00",
          to: "17:00",
        },
      });
    }
    setErrors({});
    setTouched({});
    setHasHadValue({});
    setTimeout(() => {
      scrollToSection(formSections[0].id);
    }, 100);
  };

  const handleAddDepartment = () => {
    setFormData({
      id: null,
      departmentTitle: "",
      departmentCode: "",
      parentDepartment: "",
      rolesAndResponsibilities: "",
      contactPersonName: "",
      emailAddress: "",
      contactNumber: "",
      workingTime: {
        from: "09:00",
        to: "17:00",
      },
    });
    setErrors({});
    setTouched({});
    setHasHadValue({});
    setShowSuccessPopup(false);
    setTimeout(() => {
      scrollToSection(formSections[0].id);
    }, 100);
    window.location.reload();
  };

  return (
    <div className={styles.pageContainer}>
      {editMode && (
        <div className={styles.screenHeaderWrapper}>
          <ScreenHeader
            screenName="Department Update"
            itemName={formData.departmentTitle || "Department"}
          />
        </div>
      )}
      <div
        id="FormContainer"
        className={`${styles.departmentFormContainer} ${
          editMode ? styles.formContainerEdit : ""
        }`}
      >
        <div
          className={`${styles.departmentFormSidebar} ${
            editMode ? styles.formSidebarEdit : ""
          }`}
        >
          {formSections.map((section) => (
            <div key={section.id}>
              <div
                className={`vertical-sidebar-item
                  ${isTabletView && section.id === currentStep ? "active" : ""}
                  ${
                    !isTabletView &&
                    isManuallyClicked &&
                    section.id === currentStep
                      ? "active"
                      : ""
                  }
                  ${
                    !isTabletView &&
                    !isManuallyClicked &&
                    section.id === visibleSection
                      ? "active"
                      : ""
                  }
                `}
                onClick={() => scrollToSection(section.id)}
              >
                {section.title}
              </div>
              { formSections.length - 1 > formSections.indexOf(section)  && <span className="vertical-form-divider"></span>}
            </div>
          ))}
        </div>
        <div
          ref={contentRef}
          className={`${styles.departmentFormContent} ${
            editMode && styles.departmentFormContentEdit
          } ${styles.hideScrollbar}`}
        >
      
            <form onSubmit={handleSubmit}>
              <div id="step-departmentDetails" className="formSectionAnchor">
                <DepartmentDetailsForm
                  formData={formData}
                  errors={errors}
                  parentOptions={parentOptions}
                  handleChange={handleChange}
                  editMode={editMode}
                  departmentId={departmentId}
                />
              </div>
              <div id="step-contactDetails" className="formSectionAnchor">
                <ContactDetailsForm
                  formData={formData}
                  errors={errors}
                  handleChange={handleChange}
                />
              </div>
              <div className={styles.departmentFormNavigation}>
                <Button
                  type="button"
                  variant="secondary"
                  tabIndex={-1}
                  onClick={handleClear}
                >
                  {STRINGS.CLEAR_FIELD}
                </Button>
                <Button type="submit" variant="primary">
                  {editMode ? STRINGS.UPDATE_DEPARTMENT : STRINGS.CREATE_DEPARTMENT}
                </Button>
              </div>
            </form>
          <DepartmentSuccessPopup
            departmentData={popupData}
            isActive={showSuccessPopup}
            onClose={() => {
              setShowSuccessPopup(false);
              setTimeout(() => {
                scrollToSection(formSections[0].id);
              }, 100);
            }}
            onAddDepartment={handleAddDepartment}
          />
        </div>
      </div>
    </div>
  );
};

export default DepartmentForm;