"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Button from "../../../../shared/components/Buttons/Button";
import styles from "./DesignationForm.module.css";
import SelectInput from "../../../../shared/components/Inputs/SelectInput/SelectInput";
import Input from "../../../../shared/components/Inputs/Input/Input";
import TextArea from "../../../../shared/components/Inputs/TextArea/TextArea";
import {
  DesignationFormData,
  DesignationPayload,
} from "../../utilities/model/departmentAndDesignation.model";
import { useLocation, useSearchParams } from "react-router-dom";
import moment from "moment";
import {
  getAllDepartment,
  getSystemUser,
} from "../../../../shared/utilities/services/shared.service";
import { DesignationValidationMessages } from "../../utilities/constants/constant";
import { saveUpdateDesignation } from "../../utilities/services/departmentSetup.service";

import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";
import { useNodeContext } from "../../../../store/NodeContexts/DepartmentNodeContext";
import axiosInstance, { endpoints } from "../../../../utils/axios";
import NewTimeRangePicker from "../../../../shared/components/TimeRangePicker/NewTimeRangePicker/NewTimeRangePicker";
import {
  lockScroll,
  unlockScroll,
} from "../../../../shared/utilities/functions/scrollLock";
import { useIsTabletView } from "../../../../shared/utilities/hooks/useIsTabletView";
import { useKeyboardFocusNavigation } from "../../../../shared/utilities/functions/useKeyboardFocusNavigation";
import { useScrollObserver } from "../../../../shared/utilities/hooks/useScrollObserver";
import { useManualScrollDetection } from "../../../../shared/utilities/hooks/useManualScrollDetection";
import { DesignationSuccessPopup } from "../../../../shared/components/Popups/Popups";
import { STRINGS } from "../../../../core/utilities/constants/strings";
import { ROUTES } from "../../../../core/utilities/constants/routes";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb";
import { useBreadcrumb } from "../../../../store/breadcrumbContext";
import { focusField } from "../../../../shared/utilities/functions/focusFields";
import CommonSearchableSelect from "../../../../shared/components/Inputs/CommonSearchableSelectInput/CommonSearchableSelect";
import { DESIGNATION_FORM_STRINGS } from "../../utilities/constants/strings";

const DesignationForm: React.FC = () => {
  // Normalize time to HH:mm format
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

  // Helper function to pad numbers
  const pad2 = (n: number | string) => String(n).padStart(2, "0");

  // Helper function to convert 12h to 24h
  const convertTo24Hour = (hour: number, meridiem?: string) => {
    if (meridiem?.toUpperCase() === "AM") {
      return hour === 12 ? 0 : hour;
    } else if (meridiem?.toUpperCase() === "PM") {
      return hour === 12 ? 12 : hour + 12;
    }
    return hour;
  };

  const contentRef = useRef<HTMLDivElement | null>(null);
  const isTabletView = useIsTabletView();
  const { isManuallyClicked, setIsManuallyClicked, setProgrammaticScroll } = useManualScrollDetection({
    contentRef,
  });
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [designationFormData, setDesignationFormData] = useState<any>(null);
  const editMode = !!designationFormData;
  const { nodes, addNode } = useNodeContext();

  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [loading, setLoading] = useState(!!designationFormData);
  const [loadingButton, setLoadingButton] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [currentStep, setCurrentStep] = useState("basicInfo");
  const [successPopupData, setSuccessPopData] = useState({});
  const [shouldScrollToError, setShouldScrollToError] = useState(false);

  const [searchParams] = useSearchParams();
  const { setBreadcrumbs } = useBreadcrumb();

  const designationId = searchParams.get("designationId");
  const [errors, setErrors] = useState<
    Partial<Record<keyof DesignationFormData, string>>
  >({});

  // Define form sections for the sidebar
  const formSections = [
    { id: "basicInfo", title: "Basic Information" },
    { id: "jobDescription", title: "Job Description" },
  ];



  const [formData, setFormData] = useState<DesignationFormData>({
    id: null,
    designationName: "",
    designationCode: "",
    parentDepartment: "",
    parentDesignation:
      "",
    reportingTo: "",
    hrSalaryCode: "",
    jobDescription: "",
    workingTime: {
      from: "09:00",
      to: "17:00",
    },
  });

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.DEPARTMENT_SETUP],
        link: ROUTES.DEPARTMENT_SETUP,
      },
      {
        label: designationId
          ? ROUTE_LABELS[ROUTES.EDIT_DESIGNATION]
          : ROUTE_LABELS[ROUTES.CREATE_DESIGNATION],
        link: designationId ? `${ROUTES.EDIT_DESIGNATION}?designationId=${designationId}` : ROUTES.CREATE_DESIGNATION,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs, designationId]);

  useEffect(() => {
    if (designationFormData) {
      setFormData({
        id: designationFormData?.id || null,
        designationName: designationFormData?.name || "",
        designationCode: designationFormData?.designationCode || "",
        parentDepartment: designationFormData?.parentDepartmentId || "",
        parentDesignation: designationFormData?.parentDesignationId || "",
        reportingTo: designationFormData?.reportingId || "",
        hrSalaryCode: designationFormData?.salaryCode || "",
        jobDescription: designationFormData?.emailAddress || "",
        workingTime: {
          from: normalizeTime(designationFormData.workingFromTime),
          to: normalizeTime(designationFormData.workingToTime),
        },
      });
    }
  }, [designationFormData]);



  const getDesignationFormData = async () => {
    try {
      const response = await axiosInstance.get(
        `${endpoints.departmentAndDesignationSetup.getAllDepartmentAndDesignation}?designationId=${designationId}`
      );
      const res = response.data.rdata;
      if (res.departmentList && res.designationList[0]) {
        setDesignationFormData(res.designationList[0]);
      } else {
        console.error("No department data found for the given ID");
      }
    } catch (error) {
      console.error("Error fetching department data:", error);
    } finally {
    }
  };

  useEffect(() => {
    if (designationId) {
      getDesignationFormData();
    }
  }, [designationId]);







  useEffect(() => {
    if (formData.parentDepartment) {
    } else {
      setFormData((prev) => ({ ...prev, parentDesignation: "" }));
    }
  }, [formData.parentDepartment]);

  // UseEffect to Lock the scroll of the body using lockscroll function
  useEffect(() => {
    lockScroll();

    return () => {
      unlockScroll();
    };
  }, []);




  useEffect(() => {
    scrollToSection(formSections[0].id);
  }, []);


  const scrollToSection = (stepId: string) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsManuallyClicked(true);
    setProgrammaticScroll(true);
    setCurrentStep(stepId);
    const element = document.getElementById(`step-${stepId}`);
    const contentContainer = document.querySelector(
      `.${styles.designationFormContent}`
    );

    if (element && contentContainer) {
      // Get the element's position relative to the content container
      const elementOffsetTop = element.offsetTop;

      // Scroll to the element with some padding from top
      contentContainer.scrollTo({
        top: elementOffsetTop - 200, // 20px padding from top
        behavior: "smooth",
      });
      timeoutRef.current = setTimeout(() => {
        setProgrammaticScroll(false)
      }, 1000);
    }
  };

  useEffect(() => {
    if (shouldScrollToError) {
      const errorSpans = document.querySelectorAll('.text-input-error');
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

  // useKeyboardFocusNavigation to handle keyboard navigation
  useKeyboardFocusNavigation({
    currentSectionId: currentStep,
    onSectionChange: scrollToSection,
    contentRef,
    sectionSelector: '.formSectionAnchor',
    enabled: true,
  })

  //  scroll observer
  const { visibleSection } = useScrollObserver({
    contentRef,
    sectionSelector: '.formSectionAnchor',
    rootMargin: editMode ? "-200px 0px -35% 0px" : "-200px 0px -45% 0px",
  });



  const validateField = (
    fieldId: keyof DesignationFormData,
    value: any
  ): string | undefined => {
    const validationRules: Partial<
      Record<
        keyof DesignationFormData,
        { required: boolean; minLength?: number; maxLength?: number }
      >
    > = {
      designationName: { required: true, minLength: 2, maxLength: 50 },
      designationCode: { required: true, minLength: 2, maxLength: 20 },
      parentDepartment: { required: true },
      parentDesignation: { required: false },
      reportingTo: { required: false },
      hrSalaryCode: { required: false, minLength: 3, maxLength: 20 },
      workingTime: { required: false },
      jobDescription: { required: false, maxLength: 200 },
    };

    const rules = validationRules[fieldId];
    if (!rules) return undefined;

    // Handle required field validation
    if (rules.required) {
      if (!value || (typeof value === "string" && value.trim() === "")) {
        return (
          DesignationValidationMessages[
          `${fieldId.charAt(0).toUpperCase() + fieldId.slice(1)
          }_Required` as keyof typeof DesignationValidationMessages
          ] || "This field is required"
        );
      }
      if (fieldId === "workingTime" && (!value.from || !value.to)) {
        return (
          DesignationValidationMessages.WorkingTime_Required ||
          "Please select a valid time range"
        );
      }
    }

    // Handle string-specific validations
    if (typeof value === "string" && value.trim() !== "") {
      if (rules.minLength && value.length < rules.minLength) {
        return (
          DesignationValidationMessages[
          `${fieldId.charAt(0).toUpperCase() + fieldId.slice(1)
          }_MinLength` as keyof typeof DesignationValidationMessages
          ] || `Must be at least ${rules.minLength} characters`
        );
      }
      if (rules.maxLength && value.length > rules.maxLength) {
        return (
          DesignationValidationMessages[
          `${fieldId.charAt(0).toUpperCase() + fieldId.slice(1)
          }_MaxLength` as keyof typeof DesignationValidationMessages
          ] || `Must not exceed ${rules.maxLength} characters`
        );
      }
      if (fieldId === "jobDescription") {
        if (!/^[^"]*$/.test(value)) {
          return "Please enter a valid job description.";
        }
      }
      if (fieldId === "hrSalaryCode") {
        if (!/^[a-zA-Z0-9\-_]*$/.test(value)) {
          return "Please enter a valid HR salary code.";
        }
      }
      if (fieldId === "designationName") {
        if (!/^[a-zA-Z0-9.,\-\s]+$/.test(value)) {
          return DesignationValidationMessages.DepartmentTitle_Invalid;
        }
      }
      if (fieldId === "designationCode") {
        if (!/^[a-zA-Z0-9.,_\-\s]+$/.test(value)) {
          return DesignationValidationMessages.DepartmentCode_Invalid;
        }
      }
    }

    return undefined;
  };

  const validateForm = useCallback(() => {
    const newErrors: Partial<Record<keyof DesignationFormData, string>> = {};
    let isValid = true;

    Object.entries(formData).forEach(([key, value]) => {
      const fieldKey = key as keyof DesignationFormData;
      const error = validateField(fieldKey, value);
      if (error) {
        newErrors[fieldKey] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return newErrors;
  }, [formData]);

  const handleChange = (field: keyof DesignationFormData, value: any) => {
    console.log("field", field)
    console.log("value", value)
    if (field === "workingTime") {
      setFormData((prev) => ({
        ...prev,
        workingTime: {
          from: value.from,
          to: value.to,
        },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }

    // if (hasSubmitted) {
    //   const error = validateField(
    //     field,
    //     field === "workingTime" ? value : value
    //   );
    //   setErrors((prev) => ({
    //     ...prev,
    //     [field]: error,
    //   }));
    // }
  };

  const handleClear = () => {
    if (editMode) {
      setFormData({
        id: designationFormData?.id || null,
        designationName: designationFormData?.name || "",
        designationCode: designationFormData?.designationCode || "",
        parentDepartment: designationFormData?.parentDepartmentId || "",
        parentDesignation: designationFormData?.parentDesignationId || "",
        reportingTo: designationFormData?.reportingId || "",
        hrSalaryCode: designationFormData?.salaryCode || "",
        jobDescription: designationFormData?.emailAddress || "",
        workingTime: {
          from: normalizeTime(designationFormData.workingFromTime),
          to: normalizeTime(designationFormData.workingToTime),
        },
      });
    } else {
      setFormData({
        id: null,
        designationName: "",
        designationCode: "",
        parentDepartment: "",
        parentDesignation: "",
        reportingTo: "",
        hrSalaryCode: "",
        jobDescription: "",
        workingTime: {
          from: "09:00",
          to: "17:00",
        },
      });
    }
    setErrors({});
    setTouched({});
    setHasHadValue({});
    setHasSubmittedOnce(false);
    setUserSearch("");
    setTimeout(() => {
      scrollToSection(formSections[0].id);
    }, 100);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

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

    setHasSubmitted(true);

    const formattedData: DesignationPayload = {
      id: designationFormData?.id || null,
      name: formData.designationName,
      code: formData.designationCode,
      parentDepartmentId: formData.parentDepartment,
      parentDesignationId: formData.parentDesignation,
      reportingId: formData.reportingTo,
      salaryCode: formData.hrSalaryCode,
      rolesResponsibilities: formData.jobDescription,
      workingFromTime: moment(formData.workingTime.from, "HH:mm").format(
        "HH:mm:ss"
      ),
      workingToTime: moment(formData.workingTime.to, "HH:mm").format(
        "HH:mm:ss"
      ),
    };

    try {
      setLoadingButton(true);
      const response = await saveUpdateDesignation(formattedData);
      const res = response.data;
      if (res.rcode === 200) {
        setSuccessPopData(formattedData);
        setLoadingButton(false);
        addNode("designation", formattedData);
        setShowSuccessPopup(true);
      }
    } catch (error) {
      console.error("Error saving designation:", error);
    } finally {
      setLoadingButton(false);
    }
  };

  const handleAddDesignation = () => {
    setFormData({
      id: null,
      designationName: "",
      designationCode: "",
      parentDepartment: "",
      parentDesignation: "",
      reportingTo: "",
      hrSalaryCode: "",
      jobDescription: "",
      workingTime: { from: "10:00", to: "19:00" },
    });
    setErrors({});
    setHasSubmitted(false);
    setShowSuccessPopup(false);
    window.location.reload();

  };
  return (
    <div className="app-container">
      <div className={styles.pageContainer}>
        {editMode && (
          <div className={styles.screenHeaderWrapper}>
            <ScreenHeader
              screenName={formData.designationName || ""}
              itemName={formData.designationCode || ""}
            />
          </div>
        )}
        <div
          id="FormContainer"
          className={`${styles.designationFormContainer} ${editMode ? styles.formContainerEdit : ""
            }`}
        >
          <div
            className={`${styles.designationFormSidebar} ${editMode ? styles.formSidebarEdit : ""
              }`}
          >
            {formSections.map((step) => (
              <div key={step.id}>
                <div
                  className={`vertical-sidebar-item
                  ${isTabletView && step.id === currentStep ? "active" : ""}
                  ${!isTabletView && isManuallyClicked && step.id === currentStep ? "active" : ""}
                  ${!isTabletView && !isManuallyClicked && step.id === visibleSection ? "active" : ""}
                `}
                  onClick={() => scrollToSection(step.id)}
                >
                  {step.title}
                </div>
                {formSections.length - 1 > formSections.indexOf(step) && <span className="vertical-form-divider"></span>}
              </div>

            ))

            }

          </div>

          <div
            ref={contentRef}
            className={`${styles.designationFormContent}  ${styles.hideScrollbar
              }  ${editMode ? styles.designationFormContentEdit : ""}`}
          >
            <form onSubmit={handleSubmit}>
              {/* Basic Information Section */}
              <div
                id="step-basicInfo"
                className="formSectionAnchor"
              >
                <div className={styles.designationFormSectionWrapper}>
                  <div className={styles.sectionHeader}>
                    <h3>Basic Information</h3>
                  </div>
                  <div className={styles.designationFormSection}>
                    <div className={styles.fieldsContainer}>
                      <div className={styles.fieldRow}>
                        <div className={styles.fieldColumn}>
                          <Input
                            label={DESIGNATION_FORM_STRINGS.DESIGNATION_NAME}
                            name="designationName"
                            value={formData.designationName}
                            toolTipText={[
                              STRINGS.ENTER_A_DESIGNATION_NAME,
                              STRINGS.MUST_BE_TWO_TO_FIFTY_CHAR,
                              STRINGS.CAN_INCLUDE_LETTERS_NUMBERS_COMMAS_SPACE,
                              STRINGS.EXAMPLE_HUMAN_RESOURCES_MANAGER,
                            ]}
                            onChange={(e) =>
                              handleChange("designationName", e.target.value)
                            }
                            required={true}
                            errorMessage={
                              errors.designationName
                            }
                            placeholder={STRINGS.SOFTWARE_EMPLOYEE}
                            autoFocus={true}
                          />
                        </div>
                        <div className={styles.fieldColumn}>
                          <Input
                            label={DESIGNATION_FORM_STRINGS.DESIGNATION_CODE}
                            name="designationCode"
                            disabled={editMode}
                            toolTipText={[
                              STRINGS.ENTER_A_DESIGNATION_CODE,
                              STRINGS.MUST_BE_TWO_TO_FIFTY_CHAR,
                              STRINGS.CAN_INCLUDE_LETTERS_NUMBERS_COMMAS_SPACE_PERIODS_UNDERSCORE_HYPHENS,
                              STRINGS.THE_DESIGNATION_CODE_CANNOT,
                              STRINGS.EXAMPLE_DESIGNATION_CODE,
                            ]}
                            value={formData.designationCode}
                            onChange={(e) =>
                              handleChange("designationCode", e.target.value)
                            }
                            required={true}
                            errorMessage={
                              errors.designationCode
                            }
                            placeholder={DESIGNATION_FORM_STRINGS.DESIGNATION_CODE_PLACEHOLDER_TEXT}
                          />
                        </div>
                      </div>
                      <div className={styles.fieldRow}>
                        <div className={styles.fieldColumn}>
                          <CommonSearchableSelect
                            label={DESIGNATION_FORM_STRINGS.PARENT_DEPARTMENT}
                            value={formData.parentDepartment}
                            onChange={
                              (value) => {
                                handleChange("parentDepartment", value)
                              }}
                            behavior={"single-select"}
                            showCheckbox={true}
                            placeholder={DESIGNATION_FORM_STRINGS.PARENT_DEPARTMENT_PLACEHOLDER_TEXT}
                            optionVariant="department"
                            showClearButton={true}
                            required={true}
                            errorMessage={
                              errors.parentDepartment
                            }
                          />
                        </div>
                        <div className={styles.fieldColumn}>
                          <CommonSearchableSelect
                            label={DESIGNATION_FORM_STRINGS.PARENT_DESIGNATION}
                            value={formData.parentDesignation}
                            onChange={
                              (value) => {
                                handleChange("parentDesignation", value)
                              }}
                            behavior={"single-select"}
                            showCheckbox={true}
                            placeholder={DESIGNATION_FORM_STRINGS.PARENT_DESIGNATION_PLACEHOLDER_TEXT}
                            optionVariant="designation"
                            showClearButton={true}
                            dependsOn={formData.parentDepartment}
                            designationToExclude={designationId}
                            errorMessage={
                              errors.parentDesignation
                            }
                          />
                        </div>
                      </div>


                      <div className={styles.fieldRow}>
                        <div className={styles.fieldColumn}>
                          <CommonSearchableSelect
                            label={DESIGNATION_FORM_STRINGS.REPORTING_TO}
                            value={formData.reportingTo}
                            onChange={
                              (value) => {
                                handleChange("reportingTo", value)
                              }}
                            behavior={"single-select-search"}
                            showCheckbox={true}
                            placeholder={DESIGNATION_FORM_STRINGS.REPORTING_TO_PLACEHOLDER_TEXT}
                            optionVariant="system-user"
                            showClearButton={true}
                            errorMessage={
                              errors.reportingTo
                            }
                          />

                        </div>
                        <div className={styles.fieldColumn}>
                          <Input
                            label={DESIGNATION_FORM_STRINGS.HR_SALARY_CODE}
                            value={formData.hrSalaryCode}
                            onChange={(e) =>
                              handleChange("hrSalaryCode", e.target.value)
                            }
                            required={false}
                            errorMessage={
                              errors.hrSalaryCode
                            }
                            placeholder={DESIGNATION_FORM_STRINGS.HR_SALARY_CODE_PLACEHOLDER_TEXT}
                            toolTipText={[
                              STRINGS.MUST_BE_THREE_TO_TWENTY_CHAR,
                              STRINGS.ONLY_LETTERS_NUMBER,
                              STRINGS.EXAMPLE_HR_SALRY_CODE,
                            ]}
                          />
                        </div>
                      </div>
                      <div className={styles.fieldRow}>
                        <div className={styles.fieldColumn}>
                          <NewTimeRangePicker
                            onChange={(value: any) =>
                              handleChange("workingTime", value)
                            }
                            value={formData.workingTime}
                            required={false}
                            label={DESIGNATION_FORM_STRINGS.WORKING_TIME}
                          />
                          {errors.workingTime && (
                            <div className={styles.designationFormFieldError}>
                              {errors.workingTime}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Job Description Section */}
              <div
                id="step-jobDescription"
                className="formSectionAnchor"
              >
                <div className={styles.designationFormSectionWrapper}>
                  <div className={styles.sectionHeader}>
                    <h3>Job Description</h3>
                  </div>
                  <div className={styles.designationFormSection}>
                    <div className={styles.fieldsContainer}>
                      <div className={styles.fieldRowSingle}>
                        <div
                          className={styles.fieldColumn}
                          style={{ gridColumn: "span 2" }}
                        >
                          <TextArea
                            label={STRINGS.JOB_DESCRIPTION}
                            value={formData.jobDescription}
                            onChange={(e) =>
                              handleChange("jobDescription", e.target.value)
                            }
                            required={false}
                            errorMessage={
                              errors.jobDescription
                            }
                            rows={4}
                            placeholder={STRINGS.DEVELOP_AND_MAINTAIN_SOFTWARE_APPLICATION}
                            toolTipText={[STRINGS.DO_NOT_INCLUDE_DOUBLE_QUOTES]}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.designationFormNavigation}>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleClear}
                  tabIndex={-1}
                >
                  {STRINGS.CLEAR_FIELD}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  className={styles.submitButton}
                  aria-busy={loading}
                  disabled={loading}
                >
                  {designationFormData ? STRINGS.UPDATE_DESIGNATIONS : STRINGS.CREATE_DESIGNATIONS}
                </Button>
              </div>
            </form>
            <DesignationSuccessPopup
              designationData={successPopupData}
              isActive={showSuccessPopup}
              onClose={() => setShowSuccessPopup(false)}
              onAddDesignation={handleAddDesignation}
            />

          </div>
        </div>
      </div>
    </div>
  );
};

export default DesignationForm;
