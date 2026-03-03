"use client";

import React, {useState, useEffect, useRef, useMemo} from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import styles from "./CreateTds.module.css";
import Input from "../../../../shared/components/Inputs/Input/Input";
import Button from "../../../../shared/components/Buttons/Button";
import TextArea from "../../../../shared/components/Inputs/TextArea/TextArea";
import SelectInput from "../../../../shared/components/Inputs/SelectInput/SelectInput";
import { ITdsTCS } from "../../utilities/models/tds.model";
import { getSingleTds, saveTds } from "../../utilities/services/tds.service";

import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";
import { lockScroll, unlockScroll } from "../../../../shared/utilities/functions/scrollLock";
import { STRINGS } from "../../../../core/utilities/constants/strings.tsx";
import { useBreadcrumb } from "../../../../store/breadcrumbContext.tsx";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {deepEqual} from "../../../../shared/utilities/functions/deepEqual.ts";
import {useUnsavedChanges} from "../../../../shared/utilities/hooks/useUnsavedChanges.tsx";
import { focusField } from "../../../../shared/utilities/functions/focusFields.ts";
import { TDS_FORM_STRINGS } from "../../utilities/constants/strings.tsx";

const TdsValidationMessages = {
  TdsName_Required: "A TDS name is required to proceed.",
  TdsNameMinlength: 'TDS name must be at least 2 characters.',
  TdsNameMaxlength: 'TDS name cannot exceed 50 characters.',
  TdsNameInvalid:'Please enter a valid TDS name.',
  Percentage_Required: "A percentage is required to proceed.",
  Percentage_Invalid: "Percentage must be a valid number between 0 and 100.",
  Description_Required: "A description is required to proceed.",
};

const initialFormData: ITdsTCS = {
  tdsTcsId: "",
  tdsName: "",
  percentage: 0,
  isActive: true,
  description: "",
};

const activeStatusOptions = [
  { label: "Active", value: "true" },
  { label: "In Active", value: "false" },
];

const CreateTds = () => {
  const [formData, setFormData] = useState<ITdsTCS>(initialFormData);
  const [values, setValues] = useState<string[]>([]);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [errors, setErrors] = useState<Partial<ITdsTCS>>({});
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState("tdsDetails");
  const navigate = useNavigate();
  const [tdsData, setTdsData] = useState<any>(null)
  const editMode = tdsData !== null;
  const [searchParams] = useSearchParams();
  const tdsId: any = searchParams.get("tdsId");
  const { setBreadcrumbs } = useBreadcrumb();

  const [isSubmitDone, setIsSubmitDone] = useState(false);

  const initialFormDataLoaded = useRef<ITdsTCS | null>(initialFormData);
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

  // Define form sections for the sidebar
  const formSections = [{ id: "tdsDetails", title: "TDS Details" }];

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.TDS_SETUP],
        link: ROUTES.TDS_SETUP,
      },
      {
        label: tdsId
          ? ROUTE_LABELS[ROUTES.UPDATE_TDS]
          : ROUTE_LABELS[ROUTES.CREATE_TDS],
        link: tdsId ? `${ROUTES.UPDATE_TDS}?tdsId=${tdsId}` : ROUTES.CREATE_TDS,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);



  useEffect(() => {
    if (!tdsId) return;

    const fetchData = async () => {
      try {
        const response = await getSingleTds(tdsId);
        setTdsData(response.data.rdata);
        const data = {
          ...response.data.rdata,
          tdsName: response.data.rdata.tdsName,
        };
        setFormData(data)
        initialFormDataLoaded.current = data;
        // Scroll to the section on mount
        scrollToSection(formSections[0].id);
      } catch (error) {
      }
    };

    fetchData();
  }, [tdsId]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "percentage" ? parseFloat(value) || 0 : value,
    }));
    if (errors[name as keyof ITdsTCS]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleActiveStatusChange = (value: string | string[]) => {
    if (value) {
      setFormData((prev) => ({
        ...prev,
        isActive: value === "true",
      }));
    }
  };

  const validateForm = (): Partial<ITdsTCS>  => {
    const newErrors: Partial<ITdsTCS> = {};
    if (!formData.tdsName.trim()) {
      newErrors.tdsName = TdsValidationMessages.TdsName_Required;
    }
    else if (formData.tdsName.length < 2) {
      newErrors.tdsName = TdsValidationMessages.TdsNameMinlength;
    }
    else if (formData.tdsName.length > 50) {
      newErrors.tdsName = TdsValidationMessages.TdsNameMaxlength;
    }
    else if (!/^[a-zA-Z0-9\s.,'()-]*$/.test(formData.tdsName.trim())) {
      newErrors.tdsName = TdsValidationMessages.TdsNameInvalid;
    }
    if (!formData.percentage)
      newErrors.percentage = TdsValidationMessages.Percentage_Required;
    else if (formData.percentage < 0 || formData.percentage > 100)
      newErrors.percentage = TdsValidationMessages.Percentage_Invalid;
    if (!formData.description.trim())
      newErrors.description = TdsValidationMessages.Description_Required;
    else if (/["]/.test(formData.description)) {
      newErrors.description = "Please enter a valid description.";
    }
    setErrors(newErrors);
    return (newErrors);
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
    if (editIndex !== null) {
      setValues((prev) => {
        const updated = [...prev];
        updated[editIndex] = formData.tdsName;
        return updated;
      });
      setEditIndex(null);
    } else {
      try {
        const saveTdsPayload = {
          tdsTcsId: formData.tdsTcsId || null,
          tdsName: formData.tdsName,
          type: "TDS",
          percentage: formData.percentage,
          isActive: formData.isActive,
          description: formData.description,
        };
        setLoading(true);
        const response = await saveTds(saveTdsPayload);
        const res = response.data;
        if (res.rcode === 200) {
          setLoading(false);
          navigate(ROUTES.TDS_SETUP);
        }else {
          setLoading(false);
        }
      } catch (error) {
        setLoading(false);
      }
      setValues((prev) => [...prev, formData.tdsName]);
    }

    setFormData(initialFormData);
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


  const handleClear = () => {
    setFormData({
      tdsName: "",
      percentage: "",
      isActive: true,
      description: "",
    });
    setErrors({});
    setTimeout(() => {
      scrollToSection(formSections[0].id);
    }, 100);
  };


  return (
    <div className={styles.appContainer}>
      <div className={styles.pageContainer}>
        {editMode && (
          <div className={styles.screenHeaderWrapper}>
            <ScreenHeader
              screenName="TDS Update"
              itemName={formData.tdsName || "TDS"}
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
                  className={`${styles.formSidebarItem} ${currentStep === section.id ? styles.active : ""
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
            className={`${styles.formContent} ${editMode ? styles.formContentEdit : ""
              } ${styles.hideScrollbar}`}
          >
            <form onSubmit={handleSubmit}>
              {/* TDS Details Section */}
              <div id="step-tdsDetails">
                <div className={styles.formSectionWrapper}>
                  <h3>TDS Details</h3>
                  <div className={styles.gridFormSection} style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
                    <Input
                      label={TDS_FORM_STRINGS.TDS_NAME}
                      name="tdsName"
                      placeholder={TDS_FORM_STRINGS.TDS_NAME_PLACEHOLDER_TEXT}
                      value={formData.tdsName}
                      onChange={handleInputChange}
                      required
                      errorMessage={errors.tdsName}
                      autoFocus={true}
                      toolTipText={TDS_FORM_STRINGS.TDS_NAME_TOOLTIP_TEXT}
                    />
                    <Input
                      label={TDS_FORM_STRINGS.PERCENTAGE}
                      name="percentage"
                      type="number"
                      placeholder={TDS_FORM_STRINGS.PERCENTAGE_PLACEHOLDER_TEXT}
                      value={formData.percentage.toString()}
                      onChange={handleInputChange}
                      required
                      errorMessage={errors.percentage}
                    />
                    <SelectInput
                      label={STRINGS.STATUS}
                      options={activeStatusOptions}
                      value={formData.isActive.toString()}
                      onChange={handleActiveStatusChange}
                      required
                      placeholder={STRINGS.SELECT_STATUS}
                    />
                    <div style={{ gridColumn: "span 3" }}>
                      <TextArea
                        label={STRINGS.DESCRIPTION}
                        name="description"
                        placeholder={STRINGS.DESCRIPTION_PLACEHOLDER_TEXT}
                        value={formData.description}
                        maxLength={50}
                        onChange={handleInputChange}
                        required
                        errorMessage={errors.description}
                        toolTipText={[
                          STRINGS.DESCRIPTION_TOOLTIP_TEXT,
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
            {UnsavedChangesPopup}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateTds;