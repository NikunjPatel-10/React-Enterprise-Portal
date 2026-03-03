import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./CreateFields.module.css";
import { IFields, ISaveFieldPayload } from "../utilities/models/create-field.model";
import Input from "../../../shared/components/Inputs/Input/Input";
import SelectInput from "../../../shared/components/Inputs/SelectInput/SelectInput";
import TextArea from "../../../shared/components/Inputs/TextArea/TextArea";
import Button from "../../../shared/components/Buttons/Button";
import axiosInstance, { endpoints } from "../../../utils/axios";
import ScreenHeader from "../../../shared/components/ScreenHeader/ScreenHeader";
import { useNavigate, useSearchParams } from "react-router-dom";
import { lockScroll, unlockScroll } from "../../../shared/utilities/functions/scrollLock";
import { useKeyboardFocusNavigation } from "../../../shared/utilities/functions/useKeyboardFocusNavigation";
import { useScrollObserver } from "../../../shared/utilities/hooks/useScrollObserver";
import { useIsTabletView } from "../../../shared/utilities/hooks/useIsTabletView";
import { useManualScrollDetection } from "../../../shared/utilities/hooks/useManualScrollDetection";
import { STRINGS } from "../../../core/utilities/constants/strings.tsx";
import { ROUTES } from "../../../core/utilities/constants/routes.tsx";
import { ROUTE_LABELS } from "../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { useBreadcrumb } from "../../../store/breadcrumbContext.tsx";
import { getSingleField } from "../services/fields-setup.service.ts";
import { deepEqual } from "../../../shared/utilities/functions/deepEqual.ts";
import { useUnsavedChanges } from "../../../shared/utilities/hooks/useUnsavedChanges.tsx";
import { focusField } from "../../../shared/utilities/functions/focusFields.ts";

export const typeOptions = [
  { label: "Text", value: "TEXT" },
  { label: "Integer", value: "INTEGER" },
  { label: "Decimal", value: "DECIMAL" },
  { label: "Date", value: "DATE" },
  { label: "Date & Time", value: "DATETIME" },
  { label: "Time", value: "TIME" },
];

const activeOptions = [
  { label: "Active", value: "true" },
  { label: "In Active", value: "false" },
];

const FieldsValidationMessages = {
  FieldName_Required: "A field name is required to proceed.",
  FieldName_TooShort: "Field name must be at least 2 characters.",
  FieldName_TooLong: "Field name cannot exceed 50 characters.",
  FieldName_Invalid: "Please enter a valid field name.",
  FieldName_Duplicate: "This field name already exists.",
  Type_Required: "Please select a type.",
  sequence_Invalid: "Please enter a valid sequence number.",
  DefaultValue_Required: "A default value is required to proceed.",
  DefaultValue_Format_Date: "Default value must be in the format yyyy-MM-dd.",
  DefaultValue_Format_DateTime: "Default value must be in the format yyyy-MM-dd HH:mm:ss.",
  DefaultValue_Format_Time: "Default value must be in the format HH:mm:ss.",
  DefaultValue_Format_Integer: "Default value must be a valid integer.",
  DefaultValue_Format_Decimal: "Default value must be a valid decimal number.",
  Description_TooLong: "Description cannot exceed 200 characters.",
  Description_Invalid: "Please enter a valid description."
};

export const saveNotes = (fieldsPayload: ISaveFieldPayload) => {
  return axiosInstance.post(endpoints.fields.saveAndUpdate, fieldsPayload);
};

const FieldCreate: React.FC = () => {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const isTabletView = useIsTabletView();
  const { isManuallyClicked, setIsManuallyClicked, setProgrammaticScroll } = useManualScrollDetection({
    contentRef,
  });
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navigate = useNavigate();
  const [fieldData, setFieldData] = useState<any>(null)
  const editMode = fieldData !== null;
  const [initialFormData] = useState<IFields>({
    fieldId: null,
    fieldName: "",
    type: "TEXT",
    isActive: true,
    defaultValue: null,
    description: "",
    sequenceNo: null,
  });
  const [formData, setFormData] = useState<IFields>(initialFormData);
  const initialFormDataLoaded = useRef<IFields | null>(initialFormData);
  const [errors, setErrors] = useState<Partial<IFields>>({});
  const [loading, setLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [currentStep, setCurrentStep] = useState("fieldDetails");
  const [shouldScrollToError, setShouldScrollToError] = useState(false);
  const [searchParams] = useSearchParams();
  const fieldId: any = searchParams.get("fieldId");

  const { setBreadcrumbs } = useBreadcrumb();

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.FIELDS_SETUP],
        link: ROUTES.FIELDS_SETUP,
      },
      {
        label: fieldId
          ? ROUTE_LABELS[ROUTES.UPDATE_FIELD]
          : ROUTE_LABELS[ROUTES.CREATE_FIELD],
        link: fieldId ? `${ROUTES.UPDATE_FIELD}?fieldId=${fieldId}` : ROUTES.CREATE_FIELD,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);



  // UseEffect to Lock the scroll of the body using lockscroll function
  useEffect(() => {
    lockScroll();
    return () => {
      unlockScroll();
    };
  }, []);

  useEffect(() => {
    if (!isTabletView) {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  }, [isTabletView]);

  useEffect(() => {
    if (fieldData) {
      const populatedData = {
        fieldId: fieldData.fieldId || null,
        fieldName: fieldData.fieldName || "",
        type: fieldData.type,
        isActive: fieldData.isActive ?? true,
        defaultValue: fieldData.defaultValue != null ? fieldData.defaultValue : null,
        description: fieldData.description || "",
        sequenceNo: fieldData.sequenceNo || "",
      }
      setFormData(populatedData);
      initialFormDataLoaded.current = populatedData;
    }
    // Scroll to the first section on mount
    scrollToSection(formSections[0].id);
  }, [fieldData]);

  // Set appropriate default values when type changes
  useEffect(() => {
    // Only set default values for new fields or when type changes in create mode
    if (editMode) {
      return; // Don't override existing defaultValue in edit mode
    }

    // Set default values when type changes to ensure proper format
    let defaultValue = null;

    switch (formData.type) {
      case "TEXT":
        defaultValue = "";
        break;
      case "INTEGER":
        defaultValue = "0";
        break;
      case "DECIMAL":
        defaultValue = "0.0";
        break;
      case "DATE": {
        // Current date in yyyy-MM-dd format
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        defaultValue = `${year}-${month}-${day}`;
        break;
      }
      case "DATETIME": {
        // Current date and time in yyyy-MM-dd HH:mm:ss format
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        defaultValue = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
        break;
      }
      case "TIME": {
        // Current time in HH:mm:ss format
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        defaultValue = `${hours}:${minutes}:${seconds}`;
        break;
      }
      default:
        defaultValue = null;
    }

    if (defaultValue !== null) {
      setFormData(prev => ({ ...prev, defaultValue }));
    }
  }, [formData.type, fieldData]);


  useEffect(() => {
    if (!fieldId) return;

    const fetchData = async () => {
      try {
        const response = await getSingleField(fieldId);
        setFieldData(response.data.rdata);
      } catch (error) {
        console.error("Failed to fetch HSN/SAC:", error);
      }
    };

    fetchData();
  }, [fieldId]);


  // Define form sections
  const formSections = [
    { id: "fieldDetails", title: "Field Details" },
    { id: "additionalDetails", title: "Additional Details" },
  ];



  const scrollToSection = (stepId: string) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsManuallyClicked(true);
    setProgrammaticScroll(true);
    setCurrentStep(stepId);
    const element = document.getElementById(`step-${stepId}`);
    const contentContainer = document.querySelector(`.${styles.formContent}`);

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
    rootMargin: editMode ? "-200px 0px -35% 0px" : "-200px 0px -52% 0px",
  });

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

  const handleChange = (key: keyof IFields, value: any) => {
    if (key === "isActive") {
      setFormData((prev) => ({ ...prev, isActive: value === "true" }));
    } else if (key === "type") {
      // When type changes, reset the default value to ensure it matches the new type
      // But preserve the defaultValue in edit mode if it exists
      const isEditMode = !!fieldData?.fieldData;
      const hasExistingDefaultValue = formData.defaultValue !== null && formData.defaultValue !== undefined;

      if (isEditMode && hasExistingDefaultValue && value === fieldData.fieldData.type) {
        // If in edit mode and changing back to the original type, preserve the original defaultValue
        setFormData((prev) => ({
          ...prev,
          [key]: value,
          defaultValue: fieldData.fieldData.defaultValue
        }));
      } else {
        // Otherwise, reset defaultValue to null and let the useEffect set an appropriate default
        setFormData((prev) => ({ ...prev, [key]: value, defaultValue: null }));
      }
    } else {
      setFormData((prev) => ({ ...prev, [key]: value }));
    }
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const validate = (): Partial<IFields> => {
    const newErrors: Partial<IFields> = {};

    // Field Name Validations
    if (!formData.fieldName || formData.fieldName.trim() === "") {
      newErrors.fieldName = FieldsValidationMessages.FieldName_Required;
    }
    else if (formData.fieldName.length < 2) {
      newErrors.fieldName = FieldsValidationMessages.FieldName_TooShort;
    }
    else if (formData.fieldName.length > 50) {
      newErrors.fieldName = FieldsValidationMessages.FieldName_TooLong;
    }
    else if (!/^[a-zA-Z0-9\s.,'()-]*$/.test(formData.fieldName.trim())) {
      newErrors.fieldName = FieldsValidationMessages.FieldName_Invalid;
    }

    // Type Validation
    // Field Type Validation
    if (!formData.type) {
      newErrors.type = FieldsValidationMessages.Type_Required;
    }
    if (!formData.sequenceNo) {
      newErrors.sequenceNo = FieldsValidationMessages.sequence_Invalid;
    }
    if (/["]/.test(formData.description)) {
      newErrors.description = FieldsValidationMessages.Description_Invalid;
    }

    // Default Value Validations
    // For all types, ensure a default value is provided
    if (formData.defaultValue === null || formData.defaultValue === undefined || formData.defaultValue === "") {
      // Default value is required for all types
      newErrors.defaultValue = FieldsValidationMessages.DefaultValue_Required;
    } else {
      // Validate format based on type
      if (formData.type === "DATE") {
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(formData.defaultValue)) {
          newErrors.defaultValue = FieldsValidationMessages.DefaultValue_Format_Date;
        } else {
          // Additional validation to ensure the date is valid
          const [year, month, day] = formData.defaultValue.split('-').map(Number);
          const date = new Date(year, month - 1, day);
          if (
            date.getFullYear() !== year ||
            date.getMonth() !== month - 1 ||
            date.getDate() !== day
          ) {
            newErrors.defaultValue = FieldsValidationMessages.DefaultValue_Format_Date;
          }
        }
      } else if (formData.type === "DATETIME") {
        const dateTimeRegex = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;
        if (!dateTimeRegex.test(formData.defaultValue)) {
          newErrors.defaultValue = FieldsValidationMessages.DefaultValue_Format_DateTime;
        } else {
          // Additional validation to ensure the datetime is valid
          const [datePart, timePart] = formData.defaultValue.split(' ');
          const [year, month, day] = datePart.split('-').map(Number);
          const [hours, minutes, seconds] = timePart.split(':').map(Number);

          const date = new Date(year, month - 1, day, hours, minutes, seconds);
          if (
            date.getFullYear() !== year ||
            date.getMonth() !== month - 1 ||
            date.getDate() !== day ||
            date.getHours() !== hours ||
            date.getMinutes() !== minutes ||
            date.getSeconds() !== seconds
          ) {
            newErrors.defaultValue = FieldsValidationMessages.DefaultValue_Format_DateTime;
          }
        }
      } else if (formData.type === "TIME") {
        const timeRegex = /^\d{2}:\d{2}:\d{2}$/;
        if (!timeRegex.test(formData.defaultValue)) {
          newErrors.defaultValue = FieldsValidationMessages.DefaultValue_Format_Time;
        } else {
          // Additional validation to ensure the time is valid
          const [hours, minutes, seconds] = formData.defaultValue.split(':').map(Number);
          if (
            hours < 0 || hours > 23 ||
            minutes < 0 || minutes > 59 ||
            seconds < 0 || seconds > 59
          ) {
            newErrors.defaultValue = FieldsValidationMessages.DefaultValue_Format_Time;
          }
        }
      } else if (formData.type === "INTEGER") {
        const integerRegex = /^-?\d+$/;
        if (!integerRegex.test(formData.defaultValue)) {
          newErrors.defaultValue = FieldsValidationMessages.DefaultValue_Format_Integer;
        }
      } else if (formData.type === "DECIMAL") {
        const decimalRegex = /^-?\d*\.?\d+$/;
        if (!decimalRegex.test(formData.defaultValue)) {
          newErrors.defaultValue = FieldsValidationMessages.DefaultValue_Format_Decimal;
        }
      }
    }

    // Description Validation
    if (formData.description && formData.description.length > 500) {
      newErrors.description = FieldsValidationMessages.Description_TooLong;
    }

    setErrors(newErrors);
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      const firstErrorField = Object.keys(validationErrors)[0];
      setShouldScrollToError(true)
      focusField(firstErrorField);
      return;
    }

    setIsSubmitted(true)

    try {
      setLoading(true);
      let payloadDefaultValue: string | number | null = formData.defaultValue;

      // Convert defaultValue to number for INTEGER and DECIMAL types
      if (formData.defaultValue && formData.type === "INTEGER") {
        payloadDefaultValue = parseInt(formData.defaultValue, 10);
      } else if (formData.defaultValue && formData.type === "DECIMAL") {
        payloadDefaultValue = parseFloat(formData.defaultValue);
      }

      const payload: ISaveFieldPayload = {
        fieldId: formData.fieldId,
        fieldName: formData.fieldName,
        type: formData.type,
        isActive: formData.isActive,
        defaultValue: payloadDefaultValue,
        description: formData.description,
        sequenceNo: formData.sequenceNo,
      };

      const response = await saveNotes(payload);
      const res = response.data;

      if (res.rcode === 200) {
        navigate(ROUTES.FIELD_SETUP);
        setLoading(false);
      }
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  const onChangeDefaultValueTime = (e) => {
    if (e.target.value) {
      // Ensure time has seconds
      let timePart = e.target.value;
      if (timePart.split(':').length === 2) {
        timePart = `${timePart}:00`;
      }

      // Preserve the date part if it exists
      const datePart = formData.defaultValue && formData.defaultValue.includes(' ')
        ? formData.defaultValue.split(' ')[0]
        : new Date().toISOString().split('T')[0]; // Current date as fallback

      handleChange("defaultValue", `${datePart} ${timePart}`);
    }
  }
  const onChangeDefaultValue = (e) => {
    let value = e.target.value;

    // Format the value based on the type if needed
    if (formData.type === "DATE" && e.target.valueAsDate) {
      const date = e.target.valueAsDate;
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      value = `${year}-${month}-${day}`;
    } else if (formData.type === "TIME" && e.target.value) {
      // Ensure time has seconds if not provided
      if (e.target.value.split(':').length === 2) {
        value = `${e.target.value}:00`;
      }
    }

    handleChange("defaultValue", value);
  }
  const onChangeDefaultValueDate = (e) => {
    if (e.target.valueAsDate) {
      const date = e.target.valueAsDate;
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const datePart = `${year}-${month}-${day}`;

      // Preserve the time part if it exists
      const timePart = formData.defaultValue && formData.defaultValue.includes(' ')
        ? formData.defaultValue.split(' ')[1]
        : "00:00:00";

      handleChange("defaultValue", `${datePart} ${timePart}`);
    }
  }

  const clearField = async () => {
    setFormData(prev => ({
      ...prev,
      fieldName: "",
      type: "TEXT",
      isActive: true,
      defaultValue: null,
      description: "",
    }));
    setErrors(prev => ({
      ...prev,
      fieldName: undefined,
      defaultValue: undefined
    }));
  }


  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (["e", "E", "+", "-"].includes(e.key)) {
      e.preventDefault();
    }
  };

  return (
    <div className={styles.appContainer}>

      <div className={styles.pageContainer}>
        {editMode && (
          <div className={styles.screenHeaderWrapper}>
            <ScreenHeader
              screenName="Field Update"
              itemName={formData.fieldName || "Field"}
              status={formData.isActive ? "Active" : "Inactive"}
            />
          </div>
        )}
        <div id="FormContainer" className={`${styles.formContainer} ${editMode ? styles.formContainerEdit : ""}`}>
          {/* Side Menu */}
          <div className={`${styles.formSidebar} ${editMode ? styles.formSidebarEdit : ""}`}>
            {formSections.map((section) => (
              <div key={section.id}>
                <div
                  className={`vertical-sidebar-item
                  ${isTabletView && section.id === currentStep ? "active" : ""}
                  ${!isTabletView && isManuallyClicked && section.id === currentStep ? "active" : ""}
                  ${!isTabletView && !isManuallyClicked && section.id === visibleSection ? "active" : ""}
                `}
                  onClick={() => scrollToSection(section.id)}
                >
                  {section.title}
                </div>
                {formSections.length - 1 > formSections.indexOf(section) && <span className="vertical-form-divider"></span>}
              </div>
            ))}
          </div>

          {/* Form Content */}
          <div
            ref={contentRef}
            className={`${styles.formContent} ${editMode ? styles.formContentEdit : ""
              } ${styles.hideScrollbar}`}
          >
            <form onSubmit={handleSubmit}>
              {/* Field Details Section */}
              <div id="step-fieldDetails" className="formSectionAnchor">
                <div className={styles.formSectionWrapper}>
                  <h3>Field Details</h3>
                  <div className={styles.gridFormSection}>
                    <Input
                      label="Field Name"
                      name="fieldName"
                      value={formData.fieldName}
                      onChange={(e) => handleChange("fieldName", e.target.value)}
                      placeholder="Enter field name"
                      errorMessage={errors.fieldName}
                      required
                      autoFocus={true}
                      toolTipText={[
                        STRINGS.FIELD_NAME_LENGTH,
                        STRINGS.FIELD_NAME_SPECIAL_CHARS
                      ]}
                    />
                    <SelectInput
                      label="Type"
                      options={typeOptions}
                      value={formData.type}
                      onChange={(val) => handleChange("type", val)}
                      placeholder="Select type"
                      errorMessage={errors.type}
                      required
                      disabled={editMode}
                      toolTipText={[
                        STRINGS.WHILE_EDITING_A_FIELD
                      ]}
                    />
                    <SelectInput
                      label="Status"
                      options={activeOptions}
                      value={formData.isActive ? "true" : "false"}
                      onChange={(val) => {
                        if (val) {
                          handleChange("isActive", val)
                        }
                      }}
                      placeholder="Select status"
                      required
                    />
                    <Input
                        label="Sequence Number"
                        name="sequenceNo"
                        type='number'
                        value={formData.sequenceNo}
                        onChange={(e) => handleChange("sequenceNo", e.target.value)}
                        onKeyDown={handleKeyDown}
                        onWheel={(e) => e.target.blur()}
                        placeholder="Enter sequence number"
                        errorMessage={errors.sequenceNo}
                        required
                        toolTipText={[
                          STRINGS.FIELD_SEQUENCE,
                        ]}
                    />
                  </div>
                </div>
              </div>

              {/* Additional Details Section */}
              <div id="step-additionalDetails" className="formSectionAnchor">
                <div className={styles.formSectionWrapper}>
                  <h3>Additional Details</h3>
                  <div className={styles.formSection}>
                    {formData.type === "DATETIME" ? (
                      <div className={styles.datetimeContainer}>
                        <div className={styles.formSectionLabel}>Default Value</div>
                        <div className={styles.datetimeInputs}>
                          <Input
                            label="Date"
                            name="defaultValueDate"
                            type="date"
                            value={formData.defaultValue ? formData.defaultValue.split(' ')[0] : ""}
                            onChange={(e) => {
                              onChangeDefaultValueDate(e);
                            }}
                            required
                          />
                          <Input
                            label="Time"
                            name="defaultValueTime"
                            type="time"
                            value={formData.defaultValue && formData.defaultValue.includes(' ')
                              ? formData.defaultValue.split(' ')[1].substring(0, 5) // HH:mm part
                              : ""}
                            onChange={(e) => {
                              onChangeDefaultValueTime(e);
                            }}
                            required
                          />
                        </div>
                        {errors.defaultValue && (
                          <div className={styles.errorMessage}>{errors.defaultValue}</div>
                        )}
                      </div>
                    ) : (
                      <Input
                        label="Default Value"
                        name="defaultValue"
                        type={
                          formData.type === "INTEGER" || formData.type === "DECIMAL"
                            ? "number"
                            : formData.type === "DATE"
                              ? "date"
                              : formData.type === "TIME"
                                ? "time"
                                : "text"
                        }
                        step={formData.type === "DECIMAL" ? "0.01" : undefined}
                        value={formData.defaultValue ?? ""}
                        onWheel={(e) => e.target.blur()}
                        onKeyDown={handleKeyDown}
                        onChange={(e) => {
                          onChangeDefaultValue(e);
                        }}
                        placeholder={
                          formData.type === "DATE"
                            ? "yyyy-MM-dd"
                            : formData.type === "TIME"
                              ? "HH:mm:ss"
                              : formData.type === "INTEGER"
                                ? "Enter an integer (e.g., 123)"
                                : formData.type === "DECIMAL"
                                  ? "Enter a decimal (e.g., 123.45)"
                                  : "Enter default value"
                        }
                        errorMessage={errors.defaultValue}
                        required
                      />
                    )}
                    <TextArea
                      label="Description"
                      name="description"
                      maxLength={200}
                      value={formData.description}
                      onChange={(e) => handleChange("description", e.target.value)}
                      placeholder="Enter description"
                      errorMessage={errors.description}
                      toolTipText={[
                        "Avoid using double quotes (\").",
                      ]}
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className={styles.formNavigation}>
                <>
                  <Button
                    type="button"
                    variant="tertiary"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.preventDefault();
                      window.location.reload();
                    }}
                  >
                    {STRINGS.RESET_FIELDS}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={clearField}
                    tabIndex={-1}
                  >
                    {STRINGS.CLEAR_FIELD}
                  </Button>
                  <Button type="submit" variant="primary" >
                    {formData.fieldId ? "Update" : "Save"}
                  </Button>
                </>
              </div>
            </form>

          </div>
        </div>
      </div>
      {UnsavedChangesPopup}
    </div>
  );
};

export default FieldCreate;
