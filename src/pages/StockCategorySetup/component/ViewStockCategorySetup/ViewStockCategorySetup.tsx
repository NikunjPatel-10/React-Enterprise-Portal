"use client";

import React, { useEffect, useRef, useState } from "react";
import styles from "./ViewStockCategorySetup.module.css";
import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";
import { getSingleStockCategory, StockCategory } from "../../utilities/services/stock-category.service";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { lockScroll, unlockScroll } from "../../../../shared/utilities/functions/scrollLock";
import { useKeyboardFocusNavigation } from "../../../../shared/utilities/functions/useKeyboardFocusNavigation";
import { useScrollObserver } from "../../../../shared/utilities/hooks/useScrollObserver";
import { useIsTabletView } from "../../../../shared/utilities/hooks/useIsTabletView";
import { ROUTES } from "../../../../core/utilities/constants/routes";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb";
import { useBreadcrumb } from "../../../../store/breadcrumbContext";
import { useManualScrollDetection } from "../../../../shared/utilities/hooks/useManualScrollDetection";

const formSections = [
  { id: "basicDetails", title: "Basic Details" },
  { id: "metaInformation", title: "Meta Information" },
];

const ViewStockCategorySetup: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState("basicDetails");
  const [stockCategory, setStockCategory] = useState<any>({
    categoryId: "",
    categoryName: "",
    isActive: false,
    isLedgerAccRequired: false,
    description: "",
  })
  const contentRef = useRef<HTMLDivElement | null>(null);
  const isTabletView = useIsTabletView();
  const [searchParams] = useSearchParams();
  const stockCategoryId: any = searchParams.get("stockCategoryId");
  const { setBreadcrumbs } = useBreadcrumb();
      const { isManuallyClicked, setIsManuallyClicked, setProgrammaticScroll } =
          useManualScrollDetection({
              contentRef,
          });
      const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
        setStockCategory(response.data.rdata);
      } catch (error) {
      }
    };

    fetchData();
  }, [stockCategoryId]);


  // UseEffect to Lock the scroll of the body using lockscroll function
  useEffect(() => {
    lockScroll();
    return () => {
      unlockScroll();
    };
  }, []);

  // useEffect to scroll the form to app when screen size becomes greater than 1024 px to avoid overflow hidden
  useEffect(() => {
    if (!isTabletView) {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  }, [isTabletView]);

    const scrollToSection = (stepId: string) => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        setIsManuallyClicked(true);
        setProgrammaticScroll(true);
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
            timeoutRef.current = setTimeout(() => {
                setProgrammaticScroll(false);
            }, 1000);
        }
    };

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
    sectionSelector: ".formSectionAnchor",
    rootMargin: "-200px 0px -35% 0px",
  });



  const handleEdit = () => {
    navigate(`${ROUTES.UPDATE_STOCK_CATEGORY}?stockCategoryId=${stockCategoryId}`);
  };



  return (
    <div className={styles.appContainer}>

    <div className={styles.pageContainer}>
      {/* Fixed Header */}
      <div className={styles.screenHeaderWrapper}>
        <ScreenHeader
          screenName="Stock Category Details"
          itemName={stockCategory.categoryName || "Stock Category"}
          status={stockCategory.isActive ? "Active" : "Inactive"}
          onEdit={handleEdit}
          editButtonText="Edit Details"
        />
      </div>

      {/* Sidebar and Content */}
      <div className={styles.formContainer}>
        {/* Sidebar */}
        <div className={styles.formSidebar}>
          {formSections// Only show Meta Information if data exists
            .map((section, index) => (
              <div key={section.id}>
                <div
                 className={`vertical-sidebar-item
                  ${isTabletView && section.id === currentStep ? "active" : ""}
                  ${!isTabletView &&
                      isManuallyClicked &&
                      section.id === currentStep
                      ? "active"
                      : ""
                  }
                  ${!isTabletView &&
                      !isManuallyClicked &&
                      section.id === visibleSection
                      ? "active"
                      : ""
                  }
                `}
                  onClick={() => scrollToSection(section.id)}
                >
                  {section.title}
                </div>
              </div>
            ))}
        </div>

        {/* Content */}
        <div ref={contentRef} className={`${styles.formContent} ${styles.hideScrollbar}`}>
          <div id="step-basicDetails" className="formSectionAnchor">
            <div className={styles.formSectionWrapper}>
              <h3>Basic Details</h3>
              <div className={styles.card}>
                <div className={styles.infoGrid}>
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Category Name</span>
                    <span className={styles.value}>{stockCategory.categoryName || "-"}</span>
                  </div>
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Is Ledger Account Required</span>
                    <span className={styles.value}>
                      {stockCategory.isLedgerAccRequired ? "Yes" : "No"}
                    </span>
                  </div>
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Status</span>
                    <span className={styles.value}>
                      {stockCategory.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <div style={{ gridColumn: "span 2" }} className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Description</span>
                    <span className={styles.value}>{stockCategory.description || "-"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div id="step-metaInformation" className="formSectionAnchor">
            <div className={styles.formSectionWrapper}>
              <h3>Meta Information</h3>
              <div className={styles.card}>
                <div className={styles.infoGrid}>
                  {stockCategory.createdBy && (
                    <div className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>Created By</span>
                      <span className={styles.value}>{stockCategory.createdBy || "-"}</span>
                    </div>
                  )}
                  {stockCategory.createdAt && (
                    <div className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>Created At</span>
                      <span className={styles.value}>
                        {new Date(stockCategory.createdAt).toLocaleString() || "-"}
                      </span>
                    </div>
                  )}
                  {stockCategory.updatedBy && (
                    <div className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>Updated By</span>
                      <span className={styles.value}>{stockCategory.updatedBy || "-"}</span>
                    </div>
                  )}
                  {stockCategory.updatedAt && (
                    <div className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>Updated At</span>
                      <span className={styles.value}>
                        {new Date(stockCategory.updatedAt).toLocaleString() || "-"}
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
    </div>
  );
};

export default ViewStockCategorySetup;