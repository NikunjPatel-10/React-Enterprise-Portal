
import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./HsnSacForm.module.css";
import Input from "../../../../shared/components/Inputs/Input/Input";
import Button from "../../../../shared/components/Buttons/Button";
import TextArea from "../../../../shared/components/Inputs/TextArea/TextArea";
import SelectInput from "../../../../shared/components/Inputs/SelectInput/SelectInput";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { IHsnSac } from "../../utilities/models/hsnSac.model";
import { getSingleHsnSac, saveHsnSac } from "../../utilities/services/hsnSac.service";
import axiosInstance, { endpoints } from "../../../../utils/axios";
import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";
import {
  lockScroll,
  unlockScroll,
} from "../../../../shared/utilities/functions/scrollLock";
import { useIsTabletView } from "../../../../shared/utilities/hooks/useIsTabletView";
import { useScrollObserver } from "../../../../shared/utilities/hooks/useScrollObserver";
import { useKeyboardFocusNavigation } from "../../../../shared/utilities/functions/useKeyboardFocusNavigation";
import { STRINGS } from "../../../../core/utilities/constants/strings";
import { ROUTES } from "../../../../core/utilities/constants/routes";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb";
import { useBreadcrumb } from "../../../../store/breadcrumbContext";
import { deepEqual } from "../../../../shared/utilities/functions/deepEqual";
import { useUnsavedChanges } from "../../../../shared/utilities/hooks/useUnsavedChanges";
import { focusField } from "../../../../shared/utilities/functions/focusFields";
import { HSN_SAC_FORM_STRINGS } from "../../utilities/constants/strings";

const ValidationMessages = {
  Code_Required: "A code is required to proceed.",
  Code_Invalid_Length: "Please enter a valid code.",
  Type_Required: "A type is required to proceed.",
  GstGroupId_Required: "A GST groupId is required to proceed.",
  Description_Required: "A description is required to proceed.",
};

const initialFormData: IHsnSac = {
  hsnSacId: "",
  code: null,
  type: "",
  gstGroupId: "",
  isActive: true,
  description: "",
};

const HSN_SAC_Options = [
  { label: "HSN", value: "HSN" },
  { label: "SAC", value: "SAC" },
];

const activeStatusOptions = [
  { label: "Active", value: "true" },
  { label: "In Active", value: "false" },
];

const HsnSacForm = () => {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const isTabletView = useIsTabletView();
  const [formData, setFormData] = useState<IHsnSac>(initialFormData);
  const initialFormDataLoaded = useRef<IHsnSac | null>(initialFormData);
  const [values, setValues] = useState<number[]>([]);
  const [editIndex, setEditIndex] = useState<any | null>(null);
  const [errors, setErrors] = useState<Partial<IHsnSac>>({});
  const [loading, setLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [gstGroupOptions, setGstGroupOptions] = useState([]);
  const [currentStep, setCurrentStep] = useState("hsnSacDetails");
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [hsnSacData, setHsnSacData] = useState<any>(null)
  const hsnSacId: any = searchParams.get("hsnSacId");
  const { setBreadcrumbs } = useBreadcrumb();
  const editMode = hsnSacData !== null;

  // Define form sections for the sidebar
  const formSections = [{ id: "hsnSacDetails", title: "HSN/SAC Details" }];

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.HSN_SAC_SETUP],
        link: ROUTES.HSN_SAC_SETUP,
      },
      {
        label: hsnSacId
          ? ROUTE_LABELS[ROUTES.UPDATE_HSN_SAC]
          : ROUTE_LABELS[ROUTES.CREATE_HSN_SAC],
        link: hsnSacId ? `${ROUTES.UPDATE_HSN_SAC}?hsnSacId=${hsnSacId}` : ROUTES.CREATE_HSN_SAC,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);

  useEffect(() => {
    getAllGstGroupData();
  }, []);

  useEffect(() => {
    if (!hsnSacId) return;

    const fetchData = async () => {
      try {
        const response = await getSingleHsnSac(hsnSacId);
        setHsnSacData(response.data.rdata);
        const populatedData = {
          hsnSacId: response.data.rdata.hsnSacId || null,
          code: response.data.rdata.code,
          type: response.data.rdata.type,
          gstGroupId: response.data.rdata.gstGroupId.toString(),
          isActive: response.data.rdata.isActive,
          description: response.data.rdata.description,
        }
        setFormData(populatedData);
        initialFormDataLoaded.current = populatedData;
      } catch (error) {
      }
    };

    fetchData();
  }, [hsnSacId]);

  const getAllGstGroupData = async () => {
    try {
      const response = await axiosInstance.get(
          `${endpoints.gstGroups.ddl}?page=1&pageSize=10&isActive=true`
      );
      const res = response.data;
      if (res.rcode === 200 && res.rdata) {
        const responseData = res.rdata.map((item: any) => ({
          label: item.displayName,
          value: item.displayValue,
        }));
        setGstGroupOptions(responseData);
      }
    } catch (error) {
      console.error("Error fetching reporting data:", error);
    }
  };


  const scrollToSection = (stepId: string) => {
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
    }
  };

  // UseEffect to Lock the scroll of the body using lockscroll function
  useEffect(() => {
    lockScroll();
    return () => {
      unlockScroll();
    };
  }, []);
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

  useEffect(() => {
    if (!isTabletView) {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  }, [isTabletView]);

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

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "code" ? value : value, // ← Just store raw string
    }));
    if (errors[name as keyof IHsnSac]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name as keyof IHsnSac]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleActiveStatusChange = (value: string) => {
    if (value) {
      setFormData((prev) => ({
        ...prev,
        isActive: value === "true",
      }));
    }
  };

  const validateForm = (): Partial<IHsnSac> => {
    const newErrors: Partial<IHsnSac> = {};
    if (!formData.code) {
      newErrors.code = ValidationMessages.Code_Required;
    } else {
      const codeLength = formData.code.toString().length;
      if (![4, 6, 8].includes(codeLength)) {
        newErrors.code = ValidationMessages.Code_Invalid_Length;
      }
    }
    if (!formData.type) newErrors.type = ValidationMessages.Type_Required;
    if (!formData.gstGroupId)
      newErrors.gstGroupId = ValidationMessages.GstGroupId_Required;
    if (!formData.description.trim()) {
      newErrors.description = ValidationMessages.Description_Required;
    } else if (/["]/.test(formData.description)) {
      newErrors.description = "Please enter a valid description.";
    }

    setErrors(newErrors);
    return newErrors ;
  };

  const handleClear = () => {
    setFormData({
      hsnSacId: "",
      code: null,
      type: "",
      gstGroupId: "",
      isActive: true,
      description: "",
    });
    setErrors({});
    setTimeout(() => {
      scrollToSection(formSections[0].id);
    }, 100);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
       const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      const firstErrorField = Object.keys(validationErrors)[0];
      focusField(firstErrorField);
      return;
    }
    setIsSubmitted(true)

    if (editIndex !== null) {
      setValues((prev) => {
        const updated = [...prev];
        updated[editIndex] = formData.code!;
        return updated;
      });
      setEditIndex(null);
    } else {
      try {
        setLoading(true);
        const saveHsnSacPayload = {
          hsnSacId: formData.hsnSacId || null,
          code: formData.code!,
          type: formData.type,
          gstGroupId: formData.gstGroupId,
          isActive: formData.isActive,
          description: formData.description,
        };
        const response = await saveHsnSac(saveHsnSacPayload);
        const res = response.data;

        if (res.rcode === 200) {
          setLoading(false);
          navigate(ROUTES.HSN_SAC_SETUP);
          setFormData(initialFormData);
        }
        if (res.rcode !== 200) {
          setIsSubmitted(false)
          setLoading(false);

        }
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    }
    setFormData(initialFormData);
  };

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
              screenName="HSN/SAC Update"
              itemName={formData.code ? `Code: ${formData.code}` : "HSN/SAC"}
              status={formData.isActive ? "Active" : "Inactive"}
            />
          </div>
        )}
        <div
          className={`${styles.formContainer} ${editMode ? styles.formContainerEdit : ""
            }`}
        >
          {/* Side Menu */}
          <div
            className={`${styles.formSidebar} ${editMode ? styles.formSidebarEdit : ""
              }`}
          >
            {formSections.map((section) => (
              <div key={section.id}>
                <div
                  className={`vertical-sidebar-item ${isTabletView
                    ? (section.id === currentStep ? "active" : "")  // Only use currentStep in tablet view
                    : (section.id === (visibleSection || currentStep) ? "active" : "")  // Use observer in desktop
                    }`}
                  onClick={() => scrollToSection(section.id)}
                >
                  {section.title}
                </div>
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
              {/* HSN/SAC Details Section */}
              <div id="step-hsnSacDetails" className="formSectionAnchor">
                <div className={styles.formSectionWrapper}>
                  <h3>HSN/SAC Details</h3>
                  <div className={styles.gridFormSection}>
                    <Input
                      label={HSN_SAC_FORM_STRINGS.HSN_SAC_CODE}
                      name="code"
                      type="number"
                      onKeyDown={handleKeyDown}
                      placeholder={HSN_SAC_FORM_STRINGS.HSN_SAC_CODE_PLACEHOLDER_TEXT}
                      value={formData.code ?? ""}
                      onChange={handleInputChange}
                      required
                      errorMessage={errors.code}
                      autoFocus={true}
                      pattern="[0-9]*"
                      inputMode="numeric"
                      toolTipText={HSN_SAC_FORM_STRINGS.HSN_SAC_CODE_TOOLTIP_TEXT}

                    />
                    <SelectInput
                      label={HSN_SAC_FORM_STRINGS.TYPE}
                      name="type"
                      options={HSN_SAC_Options}
                      value={formData.type}
                      onChange={(value) => handleSelectChange("type", value)}
                      required
                      placeholder={HSN_SAC_FORM_STRINGS.TYPE_PLACEHOLDER_TEXT}
                      errorMessage={errors.type}
                    />
                    <SelectInput
                      label={HSN_SAC_FORM_STRINGS.GST_GROUP}
                      name="gstGroupId"
                      value={formData.gstGroupId}
                      onChange={(value) =>
                        handleSelectChange("gstGroupId", value)
                      }
                      required
                      options={gstGroupOptions}
                      placeholder={HSN_SAC_FORM_STRINGS.GST_GROUP_PLACEHOLDER_TEXT}
                      errorMessage={errors.gstGroupId}
                    />
                    <SelectInput
                      label={STRINGS.STATUS}
                      options={activeStatusOptions}
                      value={formData.isActive.toString()}
                      onChange={handleActiveStatusChange}
                      required
                      placeholder={STRINGS.SELECT_STATUS}
                    />
                    <div style={{ gridColumn: "span 2" }}>
                      <TextArea
                        label={STRINGS.DESCRIPTION}
                        name="description"
                        placeholder={STRINGS.DESCRIPTION_PLACEHOLDER_TEXT}
                        value={formData.description}
                        onChange={handleInputChange}
                        required
                        errorMessage={errors.description}
                        toolTipText={[
                         STRINGS.DESCRIPTION_TOOLTIP_TEXT
                        ]}

                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className={styles.formNavigation}>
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
                <Button type="button"
                  variant="secondary"
                  onClick={handleClear} tabIndex={-1}>
                  {STRINGS.CLEAR_FIELD}
                </Button>
                <Button type="submit" disabled={loading}>
                  {editMode ? "Update" : "Save"}
                </Button>
              </div>
            </form>

          </div>
        </div>
      </div>
      {UnsavedChangesPopup}
    </div>
  );
};

export default HsnSacForm;
