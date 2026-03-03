"use client";

import {useEffect, useMemo, useRef, useState} from "react";
import styles from "./CreateCostCenter.module.css";
import Input from "../../../../shared/components/Inputs/Input/Input";
import Button from "../../../../shared/components/Buttons/Button";
import TextArea from "../../../../shared/components/Inputs/TextArea/TextArea";
import SelectInput from "../../../../shared/components/Inputs/SelectInput/SelectInput";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ICostCenter } from "../../utilities/models/cost-center.model";
import { getSingleCostCenter, saveCostCenter } from "../../utilities/services/cost-center.service";
import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";
import { lockScroll, unlockScroll } from "../../../../shared/utilities/functions/scrollLock";
import { useKeyboardFocusNavigation } from "../../../../shared/utilities/functions/useKeyboardFocusNavigation";
import { useScrollObserver } from "../../../../shared/utilities/hooks/useScrollObserver";
import { useIsTabletView } from "../../../../shared/utilities/hooks/useIsTabletView";
import { ROUTES } from "../../../../core/utilities/constants/routes";
import { useManualScrollDetection } from "../../../../shared/utilities/hooks/useManualScrollDetection";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb";
import { useBreadcrumb } from "../../../../store/breadcrumbContext";
import { STRINGS } from "../../../../core/utilities/constants/strings";
import {deepEqual} from "../../../../shared/utilities/functions/deepEqual.ts";
import {useUnsavedChanges} from "../../../../shared/utilities/hooks/useUnsavedChanges.tsx";
import { focusField } from "../../../../shared/utilities/functions/focusFields.ts";
import { COST_CENTER_FORM_STRINGS } from "../../utilities/constants/strings.tsx";

const activeOptions = [
  { label: "Active", value: "true" },
  { label: "In Active", value: "false" },
];

const CostCenterValidationMessages = {
  CostCenterName_Required: "A cost center name is required to proceed.",
  CostCenterNameMinlength: 'Cost center name must be at least 2 characters.',
  CostCenterNameMaxlength: 'Cost center name cannot exceed 50 characters.',
  CostCenterNameInvalid: 'Please enter a valid cost center name.',
  Description_Required: "A description is required to proceed.",
  Is_active_Required: "Status is required to proceed.",
};

const initialFormData: ICostCenter = {
  costCenterId: "",
  costCenterName: "",
  isActive: true,
  description: "",
};

const CreateCostCenter = () => {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const isTabletView = useIsTabletView();
  const { isManuallyClicked, setIsManuallyClicked, setProgrammaticScroll } = useManualScrollDetection({
    contentRef,
  });
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [formData, setFormData] = useState<ICostCenter>(initialFormData);
  const [errors, setErrors] = useState<Partial<ICostCenter>>({});
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState("costCenterDetails");

  const [costCenterData, setCostCenterData] = useState<any>(null)
  const navigate = useNavigate();
  const editMode = costCenterData !== null;
  const [searchParams] = useSearchParams();
  const costCenterId: any = searchParams.get("costCenterId");
  const { setBreadcrumbs } = useBreadcrumb();
  // Define form sections for the sidebar
  const [isSubmitDone, setIsSubmitDone] = useState(false);

  const initialFormDataLoaded = useRef<ICostCenter | null>(initialFormData);
  // Check if form has changed
  const hasFormChanged = useMemo(() => {
    if (!initialFormDataLoaded.current) return false;
    const initial = initialFormDataLoaded.current;
    const current = formData;
    if (deepEqual(initial, current)) return false; //deepEqual function to check if objects are equal
    return true;
  }, [formData]);

  // Check if form has unsaved changes and show popup
  const {UnsavedChangesPopup} = useUnsavedChanges({
    hasUnsavedChanges: hasFormChanged, isFormSubmitted: isSubmitDone, isDraftForm: false
  });


  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.COST_CENTER_SETUP],
        link: ROUTES.COST_CENTER_SETUP,
      },
      {
        label: costCenterId
          ? ROUTE_LABELS[ROUTES.UPDATE_COST_CENTER]
          : ROUTE_LABELS[ROUTES.CREATE_COST_CENTER],
        link: costCenterId ? `${ROUTES.UPDATE_COST_CENTER}?costCenterId=${costCenterId}` : ROUTES.CREATE_COST_CENTER,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);



  useEffect(() => {
    if (costCenterId) {
      const fetchData = async () => {
        try {
          const response = await getSingleCostCenter(costCenterId);
          setCostCenterData(response.data.rdata);
          const data = {
            ...response.data.rdata,
          };
          setFormData(data);
          initialFormDataLoaded.current = data;
          // Scroll to the section on mount
          scrollToSection(formSections[0].id);
        } catch (error) {
          console.log("error", error)
        }
      };
      fetchData();
    }

  }, [costCenterId]);

  // Define form sections for the sidebar
  const formSections = [{ id: "costCenterDetails", title: "Cost Center Details" }];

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
    rootMargin: "-100px 0px -40% 0px",
  });


  useEffect(() => {
    if (!isTabletView) {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  }, [isTabletView]);


  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof ICostCenter]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleChange = (field: keyof ICostCenter, value: string) => {
    let newValue: any = value;
    if (field === "isActive") {
      newValue = value === "true";
    }
    setFormData((prev) => ({ ...prev, [field]: newValue }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): Partial<ICostCenter> => {
    const newErrors: Partial<ICostCenter> = {};

    // Cost Center Name validations
    if (!formData.costCenterName.trim()) {
      newErrors.costCenterName = CostCenterValidationMessages.CostCenterName_Required;
    }
    else if (formData.costCenterName.length < 2) {
      newErrors.costCenterName = CostCenterValidationMessages.CostCenterNameMinlength;
    }
    else if (formData.costCenterName.length > 50) {
      newErrors.costCenterName = CostCenterValidationMessages.CostCenterNameMaxlength;
    }
    else if (!/^[a-zA-Z0-9\s.,'()-]*$/.test(formData.costCenterName.trim())) {
      newErrors.costCenterName = CostCenterValidationMessages.CostCenterNameInvalid;
    }
    // Description validations
    if (!formData.description.trim()) {
      newErrors.description = CostCenterValidationMessages.Description_Required;
    }

    // Status validation
    if (formData.isActive === null || formData.isActive === undefined) {
      newErrors.isActive = CostCenterValidationMessages.Is_active_Required;
    }
    else if (/["]/.test(formData.description)) {
      newErrors.description = "Please enter a valid description.";
    }

    setErrors(newErrors);
    return newErrors;
  };

  const handleClear = () => {
    setFormData({
      costCenterId: "",
      costCenterName: "",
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
    setIsSubmitDone(true);
    try {
      const saveCostCenterPayload = {
        costCenterId: formData.costCenterId || null,
        costCenterName: formData.costCenterName.trim(),
        isActive: formData.isActive,
        description: formData.description.trim(),
      };

      setLoading(true);
      const response = await saveCostCenter(saveCostCenterPayload);
      const res = response.data;

      if (res.rcode === 200) {
        setLoading(false);
        navigate(ROUTES.COST_CENTER_SETUP);
        setFormData(initialFormData);
      }
      if (res.rcode !== 200) {
        setLoading(false);
      }
    } catch (error) {
      console.error(error);
      setLoading(false);

    }
  };
  return (
    <div className={styles.appContainer}>

      <div className={styles.pageContainer}>
        {editMode && (
          <div className={styles.screenHeaderWrapper}>
            <ScreenHeader
              screenName="Cost Center Update"
              itemName={formData.costCenterName || "Cost Center"}
              status={formData.isActive ? "Active" : "Inactive"}
            />
          </div>
        )}
        <div className={`${styles.formContainer} ${editMode ? styles.formContainerEdit : ""}`}>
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
              {/* Cost Center Details Section */}
              <div id="step-costCenterDetails" className="formSectionAnchor">
                <div className={styles.formSectionWrapper}>
                  <h3>Cost Center Details</h3>
                  <div className={styles.gridFormSection}>
                    <Input
                      label={COST_CENTER_FORM_STRINGS.COST_CENTER_NAME}
                      name="costCenterName"
                      placeholder={COST_CENTER_FORM_STRINGS.COST_CENTER_NAME_PLACEHOLDER_TEXT}
                      value={formData.costCenterName}
                      onChange={handleInputChange}
                      required
                      errorMessage={errors.costCenterName}
                      autoFocus={true}
                      toolTipText={COST_CENTER_FORM_STRINGS.COST_CENTER_NAME_TOOLTIP_TEXT}
                    />
                    <SelectInput
                      label={STRINGS.STATUS}
                      options={activeOptions}
                      value={formData.isActive ? "true" : "false"}
                      onChange={(val) => {
                        if (val) {
                          handleChange("isActive", val)
                        }
                      }}
                      placeholder={STRINGS.SELECT_STATUS}
                      required
                      errorMessage={errors.isActive}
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
                <Button tabIndex={-1}
                  type="button" variant="secondary" onClick={handleClear}>
                  {STRINGS.CLEAR_FIELD}
                </Button>
                <Button type="submit" disabled={loading}>
                  {editMode ? "Update" : "Save"}
                </Button>
              </div>
            </form>
            {UnsavedChangesPopup}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateCostCenter;