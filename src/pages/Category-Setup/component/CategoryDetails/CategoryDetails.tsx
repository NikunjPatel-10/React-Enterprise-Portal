"use client";

import React, { useEffect, useState } from "react";
import styles from "./CategoryDetails.module.css";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";
import { CheckRolesAccessForLoggedInUser, UNIT_ADD_ROLE, ORG_ADMIN_ROLE } from "../../../../core/components/routes/RoleConstants";
import { lockScroll, unlockScroll } from "../../../../shared/utilities/functions/scrollLock";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { useBreadcrumb } from "../../../../store/breadcrumbContext.tsx";
import { getSingleCategory } from "../../utilities/services/category.service.ts";
import { base64ToFile } from "../../../../shared/utilities/functions/base64ToFile.ts";
import { getProfileImageFile } from "../../../Customer-Form/utilities/services/customer-form.service.ts";
import ImageUploader from "../../../../shared/components/ImageUploader/ImageUploader.tsx";

const formSections = [
  { id: "basicDetails", title: "Basic Details" },
];

const CategoryDetails: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState("basicDetails");
  const [categoryData, setCategoryData] = useState<any>(
    {
      categoryName: "",
      categoryCode: "",
      categoryDescription: "",
      parentCategory:"",
      categoryImage: "",
    }
  )
  const { setBreadcrumbs } = useBreadcrumb();
  const [searchParams] = useSearchParams();
  const categoryId: any = searchParams.get("categoryId");
  const [categoryImagePreview,setCategoryImagePreview] = useState<any>(null)

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.CATEGORY_SETUP],
        link: ROUTES.CATEGORY_SETUP,
      },
      {
        label: ROUTE_LABELS[ROUTES.CATEGORY_DETAILS],
        link: ROUTES.CATEGORY_DETAILS,
        active: true
      },

    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);

  useEffect(() => {
    fetchData();
  }, [categoryId]);

   useEffect(() => {
      const loadImage = async () => {
        if (!categoryData.categoryImage) return;
    
        try {
          const response = await getProfileImageFile(categoryData.categoryImage);
          const res = response.data;
    
          if (res.rcode === 200) {
            const file = base64ToFile(
              res?.rdata?.fileBase64,
              res?.rdata?.fileName,
              res?.rdata?.fileType || "image/jpeg"
            );
            setCategoryImagePreview(file)
            // setFormData(prev => ({ ...prev, categoryImage: file }));
          }
        } catch (err) {
          console.error("Image fetch failed", err);
        }
      };
    
      loadImage();
    }, [categoryData.categoryImage]);

  const fetchData = async () => {
    try {
      const response = await getSingleCategory(categoryId);
      setCategoryData(response.data.rdata);
    } catch (error) {
      console.error(error);
    }
  };



  const scrollToSection = (stepId: string) => {
    setCurrentStep(stepId);
    const element = document.getElementById(`step-${stepId}`);
    const contentContainer = document.querySelector(
      `.${styles.formContent}`
    );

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
        {/* Fixed Header */}
        <div className={styles.screenHeaderWrapper}>
          <ScreenHeader
            screenName="Category Details"
            itemName={categoryData.categoryName}
            onEdit={
              CheckRolesAccessForLoggedInUser([ ORG_ADMIN_ROLE])
                ? () => navigate(`${ROUTES.UPDATE_CATEGORY}?categoryId=${categoryId}`)
                : undefined
            }
            editButtonText="Edit Details"
          />
        </div>

        {/* Sidebar and Content */}
        <div className={styles.formContainer}>
          {/* Sidebar */}
          <div className={styles.formSidebar}>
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

          {/* Content */}
          <div className={`${styles.formContent} ${styles.hideScrollbar}`}>
            <div id="step-basicDetails" className={styles.formSectionAnchor}>
              <div className={styles.formSectionWrapper}>
                <h3>Category Information</h3>
                <div className={styles.card}>
                  <div className={styles.infoGrid}>
                    <div className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>Category Name</span>
                      <span className={styles.value}>{categoryData.categoryName || "-"}</span>
                    </div>
                    <div className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>Category Code</span>
                      <span className={styles.value}>
                        {categoryData.categoryCode || "-" }
                      </span>
                    </div>
                    <div  className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>Category Description</span>
                      <span className={styles.value}>{categoryData.categoryDescription || "-"}</span>
                    </div>
                    <div className={styles.fieldDetailsWrapper} >
                      <span className={styles.label}>Parent Category</span>
                      <span className={styles.value}>
                        {categoryData.categoryNameHierarchy || "-" }
                      </span>
                    </div>
                    <div className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>Category Image</span>
                      <span className={styles.value}>
                        <ImageUploader
                        id="categoryImage"
                        image={categoryImagePreview}
                        isThumbnail={true}
                        disabled={true}
                     
                      />
                      </span>
                    </div>

                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>

  );
};

export default CategoryDetails;