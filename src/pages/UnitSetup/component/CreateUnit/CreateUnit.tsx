
import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./CreateUnit.module.css";
import Input from "../../../../shared/components/Inputs/Input/Input";
import Button from "../../../../shared/components/Buttons/Button";
import TextArea from "../../../../shared/components/Inputs/TextArea/TextArea";
import SelectInput from "../../../../shared/components/Inputs/SelectInput/SelectInput";
import { IUnit } from "../../utilities/models/unit.model";
import { getSingleUnit, saveUnit } from "../../utilities/services/unit.service";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";
import {
  lockScroll,
  unlockScroll,
} from "../../../../shared/utilities/functions/scrollLock";
import { STRINGS } from "../../../../core/utilities/constants/strings";
import { statusOptionForApi } from "../../../../core/utilities/constants/core.constant.ts";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";
import { useBreadcrumb } from "../../../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { deepEqual } from "../../../../shared/utilities/functions/deepEqual.ts";
import { useUnsavedChanges } from "../../../../shared/utilities/hooks/useUnsavedChanges.tsx";
import { focusField } from "../../../../shared/utilities/functions/focusFields.ts";
import { UNIT_FORM_STRINGS } from "../../utilities/constants/strings.tsx";

const UnitValidationMessages = {
  UnitName_Required: "A unit name is required to proceed.",
  UnitNameMinlength: 'Unit name must be at least 2 characters.',
  UnitNameMaxlength: 'Unit name cannot exceed 50 characters.',
  Description_Required: "A description is required to proceed.",
  Is_active_Required: "A status is required to proceed.",
};

const initialFormData: IUnit = {
  unitId: "",
  unitName: "",
  isActive: true,
  description: "",
};

const CreateUnit = () => {
  const [formData, setFormData] = useState<IUnit>(initialFormData);
  const initialFormDataLoaded = useRef<IUnit | null>(initialFormData);
  const [errors, setErrors] = useState<Partial<IUnit>>({});
  const [loading, setLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [currentStep, setCurrentStep] = useState("unitDetails");
  const navigate = useNavigate();
  const [unitData, setUnitData] = useState<any>(null)
  const editMode = unitData !== null;
  const [searchParams] = useSearchParams();
  const unitId: any = searchParams.get("unitId");
  const { setBreadcrumbs } = useBreadcrumb();
  // Define form sections for the sidebar
  const formSections = [{ id: "unitDetails", title: "Unit Details" }];



  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.UNIT_SETUP],
        link: ROUTES.UNIT_SETUP,
      },
      {
        label: unitId
          ? ROUTE_LABELS[ROUTES.UPDATE_UNIT_SETUP]
          : ROUTE_LABELS[ROUTES.CREATE_UNIT_SETUP],
        link: unitId ? `${ROUTES.UPDATE_UNIT_SETUP}?unitId=${unitId}` : ROUTES.CREATE_UNIT_SETUP,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);



  useEffect(() => {
    if (!unitId) return;

    const fetchData = async () => {
      try {
        const response = await getSingleUnit(unitId);
        setUnitData(response.data.rdata);
      } catch (error) {
      }
    };

    fetchData();
  }, [unitId]);


  useEffect(() => {
    if (unitData) {
      const populatedData =
      {
        unitId: unitData.unitId || null,
        unitName: unitData.unitName,
        isActive: unitData.isActive,
        description: unitData.description,
      }
      setFormData(populatedData);
      initialFormDataLoaded.current = populatedData;
    }
    // Scroll to the section on mount
    scrollToSection(formSections[0].id);
  }, [unitData]);






  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof IUnit]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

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


  const handleChange = (field: keyof IUnit, value: string) => {
    let newValue: any = value;
    if (field === "isActive") {
      newValue = value === "true";
    }
    setFormData((prev) => ({ ...prev, [field]: newValue }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): Partial<IUnit> => {
    const newErrors: Partial<IUnit> = {};

    // Unit Name validations
    if (!formData.unitName.trim()) {
      newErrors.unitName = UnitValidationMessages.UnitName_Required;
    }
    else if (formData.unitName.length < 2) {
      newErrors.unitName = UnitValidationMessages.UnitNameMinlength;
    }
    else if (formData.unitName.length > 50) {
      newErrors.unitName = UnitValidationMessages.UnitNameMaxlength;
    }

    else if (!/^[a-zA-Z0-9\s.,'()-]*$/.test(formData.unitName.trim())) {
      newErrors.unitName =
        "Please enter a valid unit name.";
    }

    // Description validations
    if (!formData.description.trim()) {
      newErrors.description = UnitValidationMessages.Description_Required;
    } else if (/["]/.test(formData.description)) {
      newErrors.description = "Please enter a valid description.";
    }


    // Status validation
    if (formData.isActive === null || formData.isActive === undefined) {
      newErrors.isActive = UnitValidationMessages.Is_active_Required;
    }

    setErrors(newErrors);
    return newErrors;
  };

  const handleClear = () => {
    setFormData({
      unitId: "",
      unitName: "",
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

    try {
      const saveUnitPayload = {
        unitId: formData.unitId || null,
        unitName: formData.unitName.trim(),
        isActive: formData.isActive,
        description: formData.description.trim(),
      };

      setLoading(true);
      const response = await saveUnit(saveUnitPayload);
      const res = response.data;

      if (res.rcode === 200) {
        setLoading(false);
        navigate(ROUTES.UNIT_SETUP);
        setFormData(initialFormData);
      }
    } catch (error) {
      console.error(error);
      setLoading(false);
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


  return (
    <div className={styles.appContainer}>
      <div className={styles.pageContainer}>
        {editMode && (
          <div className={styles.screenHeaderWrapper}>
            <ScreenHeader
              screenName="Unit Update"
              itemName={formData.unitName || "Unit"}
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
                  className={`${styles.formSidebarItem} ${currentStep === section.id ? styles.active : ""
                    }`}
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
            className={`${styles.formContent} ${editMode ? styles.formContentEdit : ""
              } ${styles.hideScrollbar}`}
          >
            <form onSubmit={handleSubmit}>
              {/* Unit Details Section */}
              <div id="step-unitDetails" className={styles.formSectionAnchor}>
                <div className={styles.formSectionWrapper}>
                  <h3>Unit Details</h3>
                  <div className={styles.gridFormSection}>
                    <Input
                    
                      label={UNIT_FORM_STRINGS.UNIT_NAME}
                      name="unitName"
                      placeholder={UNIT_FORM_STRINGS.UNIT_NAME_PLACEHOLDER_TEXT}
                      value={formData.unitName}
                      onChange={handleInputChange}
                      required
                      errorMessage={errors.unitName}
                      autoFocus={true}
                      toolTipText={UNIT_FORM_STRINGS.UNIT_NAME_TOOLTIP_TEXT}
                    />
                    <SelectInput
                      label={STRINGS.STATUS}
                      options={statusOptionForApi}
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
                    <div style={{ gridColumn: "span 3" }}>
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
                <Button type="submit">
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

export default CreateUnit;
