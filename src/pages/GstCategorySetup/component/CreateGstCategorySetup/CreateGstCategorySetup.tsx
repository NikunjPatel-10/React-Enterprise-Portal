"use client";

import { useEffect, useState } from "react";
import styles from "./CreateGstCategorySetup.module.css";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Input from "../../../../shared/components/Inputs/Input/Input";
import Button from "../../../../shared/components/Buttons/Button";
import TextArea from "../../../../shared/components/Inputs/TextArea/TextArea";
import SelectInput from "../../../../shared/components/Inputs/SelectInput/SelectInput";
import {
  addStockCategory,
  getSingleGstCategory,
} from "../../utilities/services/gst-category.service";
import Loader from "../../../../shared/components/Loader/Loader";

import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";
import { lockScroll, unlockScroll } from "../../../../shared/utilities/functions/scrollLock";
import { ROUTES } from "../../../../core/utilities/constants/routes";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb";
import { useBreadcrumb } from "../../../../store/breadcrumbContext";
import { STRINGS } from "../../../../core/utilities/constants/strings";

interface StockCategorySetupFormData {
  categoryId: string;
  categoryName: string;
  isActive: boolean;
  description: string;
}

const ValidationMessages = {
  categoryName: "Stock Category name is required.",
};

const initialFormData: StockCategorySetupFormData = {
  categoryId: "",
  categoryName: "",
  isActive: false,
  description: "",
};

const activeOptions = [
  { label: "Active", value: "true" },
  { label: "Inactive", value: "false" },
];

const CreateGstCategorySetup = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [stockCategoryToEdit, setStockCategoryToEdit] = useState<any>(null)
  const editMode = stockCategoryToEdit !== null;
  // const stockCategoryToEdit = location.state?.stockCategory as
  //   | StockCategory
  //   | undefined;

  const [formData, setFormData] =
    useState<StockCategorySetupFormData>(initialFormData);
  const [errors, setErrors] = useState<Partial<StockCategorySetupFormData>>({});
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState("gstCategoryDetails");
  const [searchParams] = useSearchParams();
  const gstCategoryId: any = searchParams.get("gstCategoryId");
  const { setBreadcrumbs } = useBreadcrumb();
  // Define form sections for the sidebar



  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.GST_CATEGORY_SETUP],
        link: ROUTES.GST_CATEGORY_SETUP,
      },
      {
        label: gstCategoryId
          ? ROUTE_LABELS[ROUTES.UPDATE_GST_CATEGORY_SETUP]
          : ROUTE_LABELS[ROUTES.CREATE_GST_CATEGORY_SETUP],
        link: gstCategoryId ? `${ROUTES.UPDATE_GST_CATEGORY_SETUP}?gstCategoryId=${gstCategoryId}` : ROUTES.CREATE_GST_CATEGORY_SETUP,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);

  useEffect(() => {
    if (!gstCategoryId) return;
    const fetchData = async () => {
      try {
        const response = await getSingleGstCategory(gstCategoryId);
        console.log("response", response)
        setStockCategoryToEdit(response.data.rdata);
      } catch (error) {
        console.error(error);
      }
    };
    fetchData();
  }, [gstCategoryId]);

  // Define form sections for the sidebar
  const formSections = [{ id: "gstCategoryDetails", title: "GST Category Details" }];

  // Initialize form data with stock category data if in edit mode
  useEffect(() => {
    if (stockCategoryToEdit) {
      setFormData({
        categoryId: stockCategoryToEdit.categoryId || "",
        categoryName: stockCategoryToEdit.categoryName || "",
        isActive: stockCategoryToEdit.isActive || false,
        description: stockCategoryToEdit.description || "",
      });
    }
    // Scroll to the section on mount
    scrollToSection(formSections[0].id);
  }, [stockCategoryToEdit]);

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
    setFormData((prev) => ({ ...prev, isActive: value === "true" }));
    if (errors.isActive) {
      setErrors((prev) => ({ ...prev, isActive: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<StockCategorySetupFormData> = {};
    if (!formData.categoryName)
      newErrors.categoryName = ValidationMessages.categoryName;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const clearField = async () => {
    setFormData({
      categoryId: "",
      categoryName: "",
      isActive: false,
      description: "",
    });
    setErrors({});
    setTimeout(() => {
      scrollToSection(formSections[0].id);
    }, 100);

  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const stockCategoryPayload = {
        categoryId: formData.categoryId || null,
        categoryName: formData.categoryName,
        isActive: formData.isActive,
        description: formData.description,
      };
      setLoading(true);
      const response = await addStockCategory(stockCategoryPayload);
      const res = response.data;

      if (res.rcode === 200) {
        setLoading(false);
        navigate("/gst-category-setup");
        if (!editMode) {
          setFormData(initialFormData);
        }
      }
      if (res.rcode !== 200) {
        setLoading(false);

      }
    } catch (error) {
      console.error(
        `Error ${editMode ? "updating" : "adding"} gst category:`,
        error
      );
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
    <div className={styles.pageContainer}>
      {editMode && (
        <div className={styles.screenHeaderWrapper}>
          <ScreenHeader
            screenName="GST Category Update"
            itemName={formData.categoryName || "GST Category"}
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
            {/* GST Category Details Section */}
            <div id="step-gstCategoryDetails" className={styles.formSectionAnchor}>
              <div className={styles.formSectionWrapper}>
                <h3>GST Category Details</h3>
                <div className={styles.gridFormSection}>
                  <Input
                    label="Category Name"
                    name="categoryName"
                    placeholder="Enter category name"
                    value={formData.categoryName}
                    onChange={handleInputChange}
                    required
                    errorMessage={errors.categoryName}
                    autoFocus={true}
                  />
                  <SelectInput
                    label="Status"
                    options={activeOptions}
                    value={formData.isActive ? "true" : "false"}
                    onChange={handleIsActiveChange}
                    placeholder="Select status"
                    required
                  />
                  <TextArea
                    label="Description"
                    name="description"
                    placeholder="Enter description"
                    value={formData.description}
                    onChange={handleInputChange}
                    required
                    errorMessage={errors.description}
                  />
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
              <Button
                type="button"
                variant="secondary"
                onClick={clearField}
                tabIndex={-1}
              >
                {STRINGS.CLEAR_FIELD}
              </Button>
              <Button type="submit" disabled={loading}>
                {editMode ? "Update" : "Save"}
                {loading && <Loader />}
              </Button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
};

export default CreateGstCategorySetup;