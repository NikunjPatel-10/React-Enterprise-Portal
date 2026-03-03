import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./CreateStockCategorySetup.module.css";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Input from "../../../../shared/components/Inputs/Input/Input";
import Button from "../../../../shared/components/Buttons/Button";
import TextArea from "../../../../shared/components/Inputs/TextArea/TextArea";
import SelectInput from "../../../../shared/components/Inputs/SelectInput/SelectInput";
import {
  addStockCategory,
  getSingleStockCategory,
  StockCategory,
} from "../../utilities/services/stock-category.service";

import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";
import { lockScroll, unlockScroll } from "../../../../shared/utilities/functions/scrollLock";
import { STRINGS } from "../../../../core/utilities/constants/strings.tsx";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";
import { WorkflowStatusText } from "../../../../core/utilities/enums/core.enum.ts";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { useBreadcrumb } from "../../../../store/breadcrumbContext.tsx";
import { deepEqual } from "../../../../shared/utilities/functions/deepEqual.ts";
import { useUnsavedChanges } from "../../../../shared/utilities/hooks/useUnsavedChanges.tsx";
import { focusField } from "../../../../shared/utilities/functions/focusFields.ts";

interface StockCategorySetupFormData {
  categoryId: string;
  categoryName: string;
  isActive: boolean;
  isLedgerAccRequired: boolean;
  description: string;
}

const ValidationMessages = {
  categoryName: "A category name is required to proceed.",
  categoryNameMinLength: "Category name must be at least 2 characters.",
  categoryNameMaxLength: "Category name cannot exceed 50 characters.",
  categoryNameInvalid: "Please enter a valid category name",
  description: "A description is required to proceed.",
};

const initialFormData: StockCategorySetupFormData = {
  categoryId: "",
  categoryName: "",
  isActive: true,
  isLedgerAccRequired: false,
  description: "",
};

const activeOptions = [
  { label: "Active", value: "true" },
  { label: "In Active", value: "false" },
];
const ledgerAccountOptions = [
  { label: "Yes", value: "true" },
  { label: "No", value: "false" },
];

const CreateStockCategorySetup = () => {
  const navigate = useNavigate();
  const [stockCategoryToEdit, setStockCategoryToEdit] = useState<any>(null)
  const editMode = stockCategoryToEdit !== null;
  const [formData, setFormData] =
    useState<StockCategorySetupFormData>(initialFormData);
     const initialFormDataLoaded = useRef<StockCategorySetupFormData | null>(initialFormData);
  const [errors, setErrors] = useState<Partial<StockCategorySetupFormData>>({});
  const [loading, setLoading] = useState(false);
   const [isSubmitted, setIsSubmitted] = useState(false);
  const [currentStep, setCurrentStep] = useState(STRINGS.STOCK_CATEGORY_DETAILS);
  const [searchParams] = useSearchParams();
  const stockCategoryId: any = searchParams.get("stockCategoryId");
  const { setBreadcrumbs } = useBreadcrumb();

  // Define form sections for the sidebar
  const formSections = [{ id: STRINGS.STOCK_CATEGORY_DETAILS, title: STRINGS.STOCK_CATEGORY_DETAILS_LABEL }];

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.STOCK_CATEGORY_SETUP],
        link: ROUTES.STOCK_CATEGORY_SETUP,
      },
      {
        label: stockCategoryId
          ? ROUTE_LABELS[ROUTES.UPDATE_STOCK_CATEGORY]
          : ROUTE_LABELS[ROUTES.CREATE_STOCK_CATEGORY],
        link: stockCategoryId ? `${ROUTES.UPDATE_STOCK_CATEGORY}?stockCategoryId=${stockCategoryId}` : ROUTES.CREATE_STOCK_CATEGORY,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);



  useEffect(() => {
    if (!stockCategoryId) return;

    const fetchData = async () => {
      try {
        const response = await getSingleStockCategory(stockCategoryId);
        setStockCategoryToEdit(response.data.rdata);
      } catch (error) {
      }
    };

    fetchData();
  }, [stockCategoryId]);


  // Initialize form data with stock category data if in edit mode
  useEffect(() => {
    if (stockCategoryToEdit) {
      const populatedData = {
        categoryId: stockCategoryToEdit.categoryId || "",
        categoryName: stockCategoryToEdit.categoryName || "",
        isActive: stockCategoryToEdit.isActive || false,
        isLedgerAccRequired: stockCategoryToEdit.isLedgerAccRequired || false,
        description: stockCategoryToEdit.description || "",
      };
      setFormData(populatedData);
      initialFormDataLoaded.current = populatedData;
    }
    // Scroll to the section on mount
    scrollToSection(formSections[0].id);
  }, [stockCategoryToEdit]);

  // UseEffect to Lock the scroll of the body using lockscroll function
  useEffect(() => {
    lockScroll();
    return () => {
      unlockScroll();
    };
  }, []);

  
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
      hasUnsavedChanges: hasFormChanged,isFormSubmitted :  isSubmitted
    });




  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof StockCategorySetupFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleIsActiveChange = (value: string) => {
    if (value) {
      setFormData((prev) => ({ ...prev, isActive: value === "true" }));
      if (errors.isActive) {
        setErrors((prev) => ({ ...prev, isActive: undefined }));
      }
    }
  };

  const handleIsLedgerAccRequiredChange = (value: string) => {
    if (value) {
      setFormData((prev) => ({ ...prev, isLedgerAccRequired: value === "true" }));
      if (errors.isLedgerAccRequired) {
        setErrors((prev) => ({ ...prev, isLedgerAccRequired: undefined }));
      }
    }
  };

  const validateForm = (): Partial<StockCategorySetupFormData> => {
    const newErrors: Partial<StockCategorySetupFormData> = {};

    // Validate category name
    if (!formData.categoryName) {
      newErrors.categoryName = ValidationMessages.categoryName;
    } else {
      // Check category name length (2-50 characters)
      if (formData.categoryName.length < 2 ) {
        newErrors.categoryName = ValidationMessages.categoryNameMinLength;
      }
     else if ( formData.categoryName.length > 50) {
        newErrors.categoryName = ValidationMessages.categoryNameMaxLength;
      }
      // Check for special characters
      else if (!/^[a-zA-Z0-9\s]+$/.test(formData.categoryName)) {
        newErrors.categoryName = ValidationMessages.categoryNameInvalid;
      }
    }

    // Validate description
    if (!formData.description) {
      newErrors.description = ValidationMessages.description;
    } else if (/["]/.test(formData.description)) {
      newErrors.description = "Please enter a valid description.";
    }

    setErrors(newErrors);
    return newErrors;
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
      const stockCategoryPayload = {
        categoryId: formData.categoryId || null,
        categoryName: formData.categoryName,
        isActive: formData.isActive,
        isLedgerAccRequired: formData.isLedgerAccRequired,
        description: formData.description,
      };
      setLoading(true);
      const response = await addStockCategory(stockCategoryPayload);
      const res = response.data;

      if (res.rcode === 200) {
        setLoading(false);
        navigate(ROUTES.STOCK_CATEGORY_SETUP);
        if (!editMode) {
          setFormData(initialFormData);
        }
      }
    } catch (error) {
      console.error(`Error ${editMode ? "updating" : "adding"} stock category:`, error);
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



  return (
    <div className={styles.appContainer}>


      <div className={styles.pageContainer}>
        {editMode && <div className={styles.screenHeaderWrapper}>
          <ScreenHeader
            screenName={STRINGS.STOCK_CATEGORY_UPDATE}
            itemName={formData.categoryName || STRINGS.STOCK_CATEGORY}
            status={formData.isActive ? WorkflowStatusText.ACTIVE : WorkflowStatusText.INACTIVE}
          />
        </div>}

        <div id="FormContainer" className={styles.formContainer + " " + (editMode && styles.formContainerEdit)}>
          {/* Side Menu */}
          <div className={styles.formSidebar + " " + (editMode && styles.formSidebarEdit)}>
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
              {/* Stock Category Details Section */}
              <div id="step-stockCategoryDetails" className={styles.formSectionAnchor}>
                <div className={styles.formSectionWrapper}>
                  <h3>{STRINGS.STOCK_CATEGORY_DETAILS_TEXT}</h3>
                  <div className={styles.fieldsContainer}>
                    <div className={styles.fieldRow}>
                      <div className={styles.fieldColumn}>
                        <Input
                          label={STRINGS.CATEGORY_NAME}
                          name="categoryName"
                          placeholder={STRINGS.ENTER_CATEGORY_NAME}
                          value={formData.categoryName}
                          onChange={handleInputChange}
                          required
                          errorMessage={errors.categoryName}
                          autoFocus={true}
                          toolTipText={[
                            STRINGS.STOCK_CATEGORY_NAME_LENGTH,
                            STRINGS.STOCK_CATEGORY_NAME_SPECIAL_CHARS
                          ]}
                        />
                      </div>
                      <div className={styles.fieldColumn}>
                        <SelectInput
                          label={STRINGS.STATUS}
                          options={activeOptions}
                          value={formData.isActive ? "true" : "false"}
                          onChange={handleIsActiveChange}
                          placeholder={STRINGS.SELECT}
                        />
                      </div>
                    </div>
                    <div className={styles.fieldRow}>
                      <div className={styles.fieldColumn}>
                        <SelectInput
                          label={STRINGS.IS_LEDGER_ACCOUNT_REQUIRED}
                          options={ledgerAccountOptions}
                          value={formData.isLedgerAccRequired ? "true" : "false"}
                          onChange={handleIsLedgerAccRequiredChange}
                          placeholder={STRINGS.SELECT}
                        />
                      </div>
                    </div>
                    <div style={{ gridColumn: "span 2" }}>

                      <TextArea
                        label={STRINGS.DESCRIPTION}
                        name="description"
                        placeholder={STRINGS.ENTER_DESCRIPTION}
                        value={formData.description}
                        onChange={handleInputChange}
                        required
                        errorMessage={errors.description}
                        toolTipText={[
                          "Avoid using double quotes (\").",
                        ]}
                      />
                    </div>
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
                    tabIndex={-1}
                    onClick={(e) => {
                      setFormData(prev => ({
                        ...prev,
                        categoryName: "",
                        description: ""
                      }));
                      setErrors(prev => ({
                        ...prev,
                        categoryName: undefined,
                        description: undefined
                      }));
                    }}
                  >
                    {STRINGS.CLEAR_FIELD}
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {editMode ? "Update" : "Save"}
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

export default CreateStockCategorySetup;
