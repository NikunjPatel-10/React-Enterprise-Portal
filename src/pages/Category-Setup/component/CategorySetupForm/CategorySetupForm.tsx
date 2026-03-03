import { useState, useEffect, useRef, useMemo } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Button from "../../../../shared/components/Buttons/Button";
import SelectInput from "../../../../shared/components/Inputs/SelectInput/SelectInput";
import styles from "./CategorySetupForm.module.css";
import Input from "../../../../shared/components/Inputs/Input/Input";
import ImageUploader from "../../../../shared/components/ImageUploader/ImageUploader";
import TextArea from "../../../../shared/components/Inputs/TextArea/TextArea";
import { useKeyboardFocusNavigation } from "../../../../shared/utilities/functions/useKeyboardFocusNavigation";
import { lockScroll, unlockScroll } from "../../../../shared/utilities/functions/scrollLock";
import { useScrollObserver } from "../../../../shared/utilities/hooks/useScrollObserver";
import { useIsTabletView } from "../../../../shared/utilities/hooks/useIsTabletView";
import { getProfileImageFile } from "../../../../shared/utilities/services/shared.service";
import { base64ToFile } from "../../../../shared/utilities/functions/base64ToFile";
import { STRINGS } from "../../../../core/utilities/constants/strings";
import { ROUTES } from "../../../../core/utilities/constants/routes";
import { useManualScrollDetection } from "../../../../shared/utilities/hooks/useManualScrollDetection";
import { getAllCategoryDDL, getSingleCategory, saveCategory } from "../../utilities/services/category.service";
import { deepEqual } from "../../../../shared/utilities/functions/deepEqual";
import { useUnsavedChanges } from "../../../../shared/utilities/hooks/useUnsavedChanges";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb";
import { useBreadcrumb } from "../../../../store/breadcrumbContext";
import { CATEGORY_FORM_STRINGS } from "../../utilities/constant/strings";

interface CategoryForm {
  categoryId: string | null;
  categoryName: string;
  categoryCode: string;
  categoryDescription: string;
  categoryImage: File | null;
  categoryImagePath?: string;
  parentCategoryId: string;
  activeStatus: string;
}

export interface CategorySaveApiResponse {
  rcode: number;
  rdata?: any;
  message?: string;
}

export const CategoryValidationMessages = {
  CategoryName_Required: "A category name is required to proceed.",
  CategoryName_MinLength: "Category name must be at least 2 characters.",
  CategoryName_MaxLength: "Category name cannot exceed 100 characters.",
  CategoryCode_Required: "A category code is required to proceed.",
  CategoryCode_MinLength: "Category code must be at least 3 characters.",
  CategoryCode_MaxLength: "Category code cannot exceed 10 characters.",
  CategoryCode_Invalid: "Please enter a valid category code.",
  CategoryDescription_Required: "A category description is required to proceed.",
  CategoryDescription_MaxLength: "Category description cannot exceed 200 characters.",
  CategoryImage_Required: "A category image is required to proceed.",
};

const initialFormData: CategoryForm = {
  categoryId: null,
  categoryName: "",
  categoryCode: "",
  categoryDescription: "",
  categoryImage: null,
  parentCategoryId: "",
  activeStatus: "active",
};

const CategorySetupForm = () => {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const isTabletView = useIsTabletView();
  const location = useLocation();
  const [parentOptions, setParentOptions] = useState<{ value: string; label: string }[]>([]);
  const [formData, setFormData] = useState<CategoryForm>(initialFormData);
   const initialFormDataLoaded = useRef<CategoryForm | null>(initialFormData);
  const [errors, setErrors] = useState<Partial<Record<keyof CategoryForm, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof CategoryForm, boolean>>>({});
  const [hasHadValue, setHasHadValue] = useState<Partial<Record<keyof CategoryForm, boolean>>>({});
  const [currentStep, setCurrentStep] = useState("categoryDetails");
  const [imageErrors, setImageErrors] = useState({ categoryImage: "" });
  const [updatedImage, setUpdatedImage] = useState(false);
  const [shouldScrollToError, setShouldScrollToError] = useState(false);
   const [isSubmitted, setIsSubmitted] = useState(false);
    const [categoryData, setCategoryData] = useState<any>(null)
   const [editMode, setEditMode] = useState<boolean>(false);
   const [searchParams] = useSearchParams();
   const categoryId: any = searchParams.get("categoryId");
   const { setBreadcrumbs } = useBreadcrumb();
  const navigate = useNavigate()
    const { isManuallyClicked, setIsManuallyClicked, setProgrammaticScroll } = useManualScrollDetection({
      contentRef,
    });
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

      useEffect(() => {
        const breadcrumbs = [
          { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
          {
            label: ROUTE_LABELS[ROUTES.CATEGORY_SETUP],
            link: ROUTES.CATEGORY_SETUP,
          },
          {
            label: categoryId
              ? ROUTE_LABELS[ROUTES.UPDATE_CATEGORY]
              : ROUTE_LABELS[ROUTES.CREATE_CATEGORY],
            link: categoryId ? `${ROUTES.UPDATE_UNIT_SETUP}?categoryId=${categoryId}` : ROUTES.CREATE_CATEGORY,
            active: true,
          },
        ];
        setBreadcrumbs(breadcrumbs);
      }, [setBreadcrumbs]);

        useEffect(() => {
          if (!categoryId) return;
      
          const fetchData = async () => {
            try {
              const response = await getSingleCategory(categoryId);
              setCategoryData(response.data.rdata);
            } catch (error) {
            }
          };
      
          fetchData();
        }, [categoryId]);

    useEffect(() => {
      const style = document.createElement('style');
      document.head.appendChild(style);
      return () => {
        document.head.removeChild(style);
      };
    }, []);

    useEffect(() => {
      if (!shouldScrollToError) return;

      const attemptScroll = () => {
        const errorEls = document.querySelectorAll('.text-input-error');
        const firstError = Array.from(errorEls).find(el => el.textContent?.trim());

        if (firstError) {
          const container = firstError.closest('.input-container, .textarea-container, .image-uploader-container');
          if (container) {
            container.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          const input = container?.querySelector('input, textarea, select') as HTMLElement | null;

          if (input) {
            input.focus({ preventScroll: true });
            input.classList.add('error-pulse');
            setTimeout(() => input.classList.remove('error-pulse'), 1000);
          }

          const section = firstError.closest('.formSectionAnchor');
          if (section?.id) {
            scrollToSection(section.id.replace('step-', ''));
          }

          setShouldScrollToError(false);
        } else {
          requestAnimationFrame(() => setTimeout(attemptScroll, 50));
        }
      };

      requestAnimationFrame(() => setTimeout(attemptScroll, 0));
    }, [shouldScrollToError, imageErrors]);

  const scrollToSection = (stepId: string) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsManuallyClicked(true);
    setProgrammaticScroll(true);
    setCurrentStep(stepId);
    const element = document.getElementById(`step-${stepId}`);
    const contentContainer = document.querySelector(`.${styles.verticalFormContent}`);

    if (element && contentContainer) {
      const elementOffsetTop = element.offsetTop;
      contentContainer.scrollTo({
        top: elementOffsetTop - (editMode ? 200 : 50),
        behavior: "smooth",
      });
      timeoutRef.current = setTimeout(() => {
        setProgrammaticScroll(false);
      }, 1000);
    }
  };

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
    sectionSelector: ".formSectionAnchor",
    enabled: true,
  });

  const { visibleSection } = useScrollObserver({
    contentRef,
    sectionSelector: ".formSectionAnchor",
    rootMargin: editMode ? "0px 0px -75% 0px" : "0px 0px -85% 0px",
  });

  useEffect(() => {
    if (!isTabletView) {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  }, [isTabletView]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await getAllCategoryDDL({
          searchParam: "",
          page: 1,
          pageSize: 100,
          isActive: true,
        });
        const categoryData = response?.data?.rdata || [];
        setParentOptions([
          { value: "", label: "None (Main Category)" },
          ...categoryData.map((item: any) => ({
            value: item.displayValue,
            label: item.displayName,
          })),
        ]);
      } catch (error) {
        console.error("Error fetching categories:", error);
        setParentOptions([{ value: "", label: "None (Main Category)" }]);
      }
    };
    fetchCategories();
  }, []);




  

  useEffect(() => {
    if (categoryData) {

      const populatedData = 
      {
        categoryId: categoryData.categoryId || null,
              categoryName: categoryData.categoryName || "",
            categoryCode: categoryData.categoryCode || "",
              categoryDescription: categoryData.categoryDescription || "",
              categoryImage: null,  // IMPORTANT → keep null
              categoryImagePath: categoryData.categoryImage || "",   
              parentCategoryId: categoryData.parentCategoryId || "",
            activeStatus: categoryData.activeStatus ?? "active",
      }
      setFormData(populatedData);
      initialFormDataLoaded.current = populatedData;
    }
  }, [categoryData]);

  useEffect(() => {
    const loadImage = async () => {
      if (!formData.categoryImagePath) return;
  
      try {
        const response = await getProfileImageFile(formData.categoryImagePath);
        const res = response.data;
  
        if (res.rcode === 200) {
          const file = base64ToFile(
            res?.rdata?.fileBase64,
            res?.rdata?.fileName,
            res?.rdata?.fileType || "image/jpeg"
          );
  
          setFormData(prev => ({ ...prev, categoryImage: file }));
        }
      } catch (err) {
        console.error("Image fetch failed", err);
      }
    };
  
    loadImage();
  }, [formData.categoryImagePath]);
  

  const validateField = (field: keyof CategoryForm, value: any) => {
    switch (field) {
      case "categoryName":
        if (!value?.trim()) return CategoryValidationMessages.CategoryName_Required;
        if (value.length < 2) return CategoryValidationMessages.CategoryName_MinLength;
        if (value.length > 100) return CategoryValidationMessages.CategoryName_MaxLength;
        return undefined;

      case "categoryCode":
        if (!value?.trim()) return CategoryValidationMessages.CategoryCode_Required;
        if (value.length < 3) return CategoryValidationMessages.CategoryCode_MinLength;
        if (value.length > 10) return CategoryValidationMessages.CategoryCode_MaxLength;
        if (!/^[A-Za-z0-9]+$/.test(value))
          return CategoryValidationMessages.CategoryCode_Invalid;
        return undefined;

      case "categoryDescription":
        if (!value?.trim()) return CategoryValidationMessages.CategoryDescription_Required;
        if (value?.length > 200)
          return CategoryValidationMessages.CategoryDescription_MaxLength;
        if (/["]/.test(value)) {
          return "Please enter a valid description.";
        }
        return undefined;

      case "categoryImage":
        if (value === null) return setImageErrors({ categoryImage: CategoryValidationMessages.CategoryImage_Required });
        return undefined;

      default:
        return undefined;
    }
  };

  const validateAllFields = (): boolean => {
    const newErrors: Partial<Record<keyof CategoryForm, string>> = {};
  
    // Validate required fields
    newErrors.categoryName = validateField("categoryName", formData.categoryName);
    newErrors.categoryCode = validateField("categoryCode", formData.categoryCode);
    newErrors.categoryDescription = validateField("categoryDescription", formData.categoryDescription);
    newErrors.categoryImage = validateField("categoryImage", formData.categoryImage);

    setErrors(newErrors);
  
    const hasErrors = Object.values(newErrors).some(error => error != null);
    const hasImageError = !!imageErrors.categoryImage;

    if (hasErrors || hasImageError) {
      setShouldScrollToError(true); // ← Move here
    }

    return !hasErrors && !hasImageError;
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
    hasUnsavedChanges: hasFormChanged,isFormSubmitted :  isSubmitted,isDraftForm: true
  });

  const handleChange = (field: keyof CategoryForm, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setTouched((prev) => ({ ...prev, [field]: true }));
    if (value && typeof value === "string" && value.trim() !== "") {
      setHasHadValue((prev) => ({ ...prev, [field]: true }));
    }

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleImageSelect = (id: string, file: File) => {
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
    const maxSize = 5 * 1024 * 1024;

    let error = "";
    if (!allowedTypes.includes(file.type)) {
      error = "Please enter a valid file type. JPG, JPEG and PNG images are allowed for the category image.";
    } else if (file.size > maxSize) {
      error = "Category image must be 5 MB or smaller. Please choose a smaller file to upload..";
    }

    setImageErrors({ categoryImage: error });
    if (!error) {
      setFormData((prev) => ({ ...prev, categoryImage: file }));
      setUpdatedImage(true);
    }
  };

  const handleImageDelete = () => {
    setFormData((prev) => ({
      ...prev,
      categoryImage: null,
      categoryImagePath: "",
    }));
    setUpdatedImage(true);
    setImageErrors({ categoryImage: "" });
  };

  const handleSubmit = async (e: React.FormEvent, isDraft: boolean = false) => {
    e.preventDefault();
    // setHasSubmittedOnce(true);
  // Always validate on submit unless it's a draft
  if (!validateAllFields()) {
    return;
  }
  setIsSubmitted(true)

    const submitData = new FormData();
    submitData.append("categoryId", formData.categoryId || "");
    submitData.append("categoryName", formData.categoryName);
    submitData.append("categoryCode", formData.categoryCode);
    submitData.append("categoryDescription", formData.categoryDescription);
    submitData.append("parentCategoryId", formData.parentCategoryId);
    submitData.append("activeStatus", "ACTIVE");
    // submitData.append("action", isDraft ? "DRAFT" : "PENDING_FOR_APPROVAL");

    if (formData.categoryId && !updatedImage && formData.categoryImagePath) {
      submitData.append("categoryImagePath", formData.categoryImagePath);
    } else if (formData.categoryImage instanceof File) {
      submitData.append("categoryImage", formData.categoryImage);
    }

    try {
      const response = await saveCategory(submitData);
      const res = response.data as CategorySaveApiResponse;

      if (res.rcode === 200) {
       console.log("response", res)
       navigate(ROUTES.CATEGORY_SETUP);
      }
      setUpdatedImage(false);
    } catch (error) {
      console.error("Error saving category:", error);
    }
  };

  const clearFields = () => {
    setFormData(initialFormData);
    setErrors({});
    setTouched({});
    setHasHadValue({});
    setImageErrors({ categoryImage: "" });
    setUpdatedImage(false);
  };

  return (
    <div className={styles.appContainer}>
      <div className={styles.pageContainer}>
        <div className={`${styles.formContainer}`} id="FormContainer">
          <div className={`${styles.formSidebar}`}>
            {[{ id: "categoryDetails", title: "Category Information" }].map((section) => (
              <div key={section.id}>
                <div
                  className={`vertical-sidebar-item ${
                    isTabletView
                      ? section.id === currentStep
                        ? "active"
                        : ""
                      : section.id === (visibleSection || currentStep)
                      ? "active"
                      : ""
                  }`}
                  onClick={() => scrollToSection(section.id)}
                >
                  {section.title}
                </div>
              </div>
            ))}
          </div>

          <div  ref={contentRef} className={`${styles.formContent} ${styles.hideScrollbar}`}>
            <form onSubmit={(e) => handleSubmit(e, false)}>
              <div id="step-categoryDetails" className="formSectionAnchor">
                <div className={styles.formSectionWrapper}>
                  <h3>Category Information</h3>
                  <div className={styles.gridFormSection}>
                    <div className="input-container">
                      <Input
                        label={CATEGORY_FORM_STRINGS.CATEGORY_NAME}
                        name="categoryName"
                        value={formData.categoryName}
                        onChange={(e) => handleChange("categoryName", e.target.value)}
                        placeholder={CATEGORY_FORM_STRINGS.CATEGORY_NAME_PLACEHOLDER_TEXT}
                        errorMessage={errors.categoryName}
                        required
                        autoFocus
                        toolTipText={CATEGORY_FORM_STRINGS.CATEGORY_NAME_TOOLTIP_TEXT}
                      />
                    </div>
                    <div className="input-container">
                      <Input
                        label={CATEGORY_FORM_STRINGS.CATEGORY_CODE}
                        name="categoryCode"
                        value={formData.categoryCode}
                        onChange={(e) => handleChange("categoryCode", e.target.value)}
                        placeholder={CATEGORY_FORM_STRINGS.CATEGORY_CODE_PLACEHOLDER_TEXT}
                        errorMessage={errors.categoryCode}
                        required
                        toolTipText={CATEGORY_FORM_STRINGS.CATEGORY_CODE_TOOLTIP_TEXT}
                      />
                    </div>
                    <div className="textarea-container" style={{ gridColumn: "span 3" }}>
                      <TextArea
                        label={CATEGORY_FORM_STRINGS.CATEGORY_DESCRIPTION}
                        name="categoryDescription"
                        value={formData.categoryDescription}
                        onChange={(e) => handleChange("categoryDescription", e.target.value)}
                        placeholder={CATEGORY_FORM_STRINGS.CATEGORY_DESCRIPTION}
                        required
                        errorMessage={errors.categoryDescription}
                        toolTipText={CATEGORY_FORM_STRINGS.CATEGORY_DESCRIPTION_TOOLTIP_TEXT}
                      />
                    </div>
                    <div style={{ gridColumn: "span 3" }}>
                      <SelectInput
                        label={CATEGORY_FORM_STRINGS.PARENT_CATEGORY}
                        value={formData.parentCategoryId}
                        onChange={(value) => handleChange("parentCategoryId", value)}
                        options={parentOptions}
                        placeholder={CATEGORY_FORM_STRINGS.PARENT_CATEGORY_PLACEHOLDER_TEXT}
                      />
                    </div>
                      <div className="image-uploader-container"
                       style={{ gridColumn: "span 3" }}
                       >
                      <div style={{display: "flex", alignItems: "center"}}>
                        <label className={styles.categoryImageLabel}>{CATEGORY_FORM_STRINGS.CATEGORY_IMAGE}</label>
                        <span className="required">*</span>
                      </div>
                      <ImageUploader
                        id="categoryImage"
                        image={formData.categoryImage}
                        isThumbnail={true}
                        onImageSelect={handleImageSelect}
                        onImageDelete={handleImageDelete}
                        accept={["image/png", "image/jpeg", "image/jpg"]}
                      />
                      {imageErrors.categoryImage && (
                        <div className={styles.errorMsg}>
                          {imageErrors.categoryImage}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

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
                <Button type="button" variant="secondary" tabIndex={-1} onClick={clearFields}>
                  {STRINGS.CLEAR_FIELD}
                </Button>
                <Button type="button" variant="secondary" onClick={(e) => handleSubmit(e, true)}>
                  Save as Draft
                </Button>
                <Button type="submit" variant="primary" >
                  {formData.categoryId ? "Update Category" : "Create Category"}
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

export default CategorySetupForm;