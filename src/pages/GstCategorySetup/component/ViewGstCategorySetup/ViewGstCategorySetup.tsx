"use client";

import React, { useEffect, useState } from "react";
import styles from "./ViewGstCategorySetup.module.css";
import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";
import { getSingleGstCategory, } from "../../utilities/services/gst-category.service";
import {  useNavigate, useSearchParams } from "react-router-dom";
import { lockScroll, unlockScroll } from "../../../../shared/utilities/functions/scrollLock";
import { ROUTES } from "../../../../core/utilities/constants/routes";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb";
import { useBreadcrumb } from "../../../../store/breadcrumbContext";

const formSections = [
  { id: "basicDetails", title: "Basic Details" },
  { id: "metaInformation", title: "Meta Information" },
];

const ViewGstCategorySetup: React.FC = () => {
  const navigate = useNavigate();
  const [gstCategory,setGstCategory] = useState<any>({
    categoryId: "",
    categoryName: "",
    isActive: false,
    description: "",
  })
 
  const [currentStep, setCurrentStep] = useState("basicDetails");

  const { setBreadcrumbs } = useBreadcrumb();
  const [searchParams] = useSearchParams();
  const gstCategoryId: any = searchParams.get("gstCategoryId");

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.GST_CATEGORY_SETUP],
        link: ROUTES.GST_CATEGORY_SETUP,
      },
      {
        label: ROUTE_LABELS[ROUTES.VIEW_GST_CATEGORY_SETUP],
        link: ROUTES.VIEW_GST_CATEGORY_SETUP,
        active: true
      },

    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);

 
 useEffect(() => {
      if (!gstCategoryId) return;
      const fetchData = async () => {
        try {
          const response = await getSingleGstCategory(gstCategoryId);
          setGstCategory(response.data.rdata);
        } catch (error) {
          console.error(error);
        }
      };
      fetchData();
    }, [gstCategoryId]);




  const handleEdit = () => {
    navigate(`${ROUTES.UPDATE_GST_CATEGORY_SETUP}?gstCategoryId=${gstCategory.categoryId}`);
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
      {/* Fixed Header */}
      <div className={styles.screenHeaderWrapper}>
        <ScreenHeader
          screenName="GST Category Details"
          itemName={gstCategory.categoryName || "GST Category"}
          status={gstCategory.isActive ? "Active" : "Inactive"}
          onEdit={handleEdit}
          editButtonText="Edit Details"
        />
      </div>

      {/* Sidebar and Content */}
      <div className={styles.formContainer}>
        {/* Sidebar */}
        <div className={styles.formSidebar}>
          {formSections
        
            .map((section, index) => (
              <div key={section.id}>
                <div
                  className={`${styles.formSidebarItem} ${
                    currentStep === section.id ? styles.active : ""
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
              <h3>Basic Details</h3>
              <div className={styles.card}>
                <div className={styles.infoGrid}>
                  <div>
                    <span className={styles.label}>Category Name</span>
                    <span className={styles.value}>{gstCategory.categoryName || "-"}</span>
                  </div>
                  <div>
                    <span className={styles.label}>Is Ledger Account Required</span>
                    <span className={styles.value}>
                      {gstCategory.isLedgerAccRequired ? "Yes" : "No"}
                    </span>
                  </div>
                  <div>
                    <span className={styles.label}>Status</span>
                    <span className={styles.value}>
                      {gstCategory.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <div style={{ gridColumn: "span 2" }}>
                    <span className={styles.label}>Description</span>
                    <span className={styles.value}>{gstCategory.description || "-"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

 
            <div id="step-metaInformation" className={styles.formSectionAnchor}>
              <div className={styles.formSectionWrapper}>
                <h3>Meta Information</h3>
                <div className={styles.card}>
                  <div className={styles.infoGrid}>
                    {gstCategory.createdBy && (
                      <div>
                        <span className={styles.label}>Created By</span>
                        <span className={styles.value}>{gstCategory.createdBy || "-"}</span>
                      </div>
                    )}
                    {gstCategory.createdAt && (
                      <div>
                        <span className={styles.label}>Created At</span>
                        <span className={styles.value}>
                          {new Date(gstCategory.createdAt).toLocaleString() || "-"}
                        </span>
                      </div>
                    )}
                    {gstCategory.updatedBy && (
                      <div>
                        <span className={styles.label}>Updated By</span>
                        <span className={styles.value}>{gstCategory.updatedBy || "-"}</span>
                      </div>
                    )}
                    {gstCategory.updatedAt && (
                      <div>
                        <span className={styles.label}>Updated At</span>
                        <span className={styles.value}>
                          {new Date(gstCategory.updatedAt).toLocaleString() || "-"}
                        </span>
                      </div>
                    )}
                    
                  </div>
                </div>
              </div>
            </div>

        </div>
      </div>
    </div>
  );
};

export default ViewGstCategorySetup;