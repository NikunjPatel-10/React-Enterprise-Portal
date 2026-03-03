"use client";

import React, { useEffect, useRef, useState } from "react";
import styles from "./CostCenterDetails.module.css";
import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";
import { CheckRolesAccessForLoggedInUser, COST_CENTER_ADD_ROLE, ORG_ADMIN_ROLE } from "../../../../core/components/routes/RoleConstants";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { lockScroll, unlockScroll } from "../../../../shared/utilities/functions/scrollLock";
import { useKeyboardFocusNavigation } from "../../../../shared/utilities/functions/useKeyboardFocusNavigation";
import { useScrollObserver } from "../../../../shared/utilities/hooks/useScrollObserver";
import { ROUTES } from "../../../../core/utilities/constants/routes";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb";
import { useBreadcrumb } from "../../../../store/breadcrumbContext";
import { getSingleCostCenter } from "../../utilities/services/cost-center.service";

const formSections = [
  { id: "basicDetails", title: "Basic Details" },
];

const CostCenterDetails: React.FC = () => {
const contentRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState("basicDetails");
  const [costCenterData, setCostCenterData] = useState<any>(
      {
        costCenterId: "",
        costCenterName: "",
        isActive: true,
        description: "",
      }
  )
  const [searchParams] = useSearchParams();
  const costCenterId: any = searchParams.get("costCenterId");
  const { setBreadcrumbs } = useBreadcrumb();
  // Define form sections for the sidebar

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.COST_CENTER_SETUP],
        link: ROUTES.COST_CENTER_SETUP,
      },
      {
        label: ROUTE_LABELS[ROUTES.COST_CENTER_DETAILS],
        link: ROUTES.COST_CENTER_DETAILS,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);


   useEffect(() => {
      fetchData();
    }, [costCenterId]);


  const fetchData = async () => {
    try {
      const response = await getSingleCostCenter(costCenterId);
      console.log("response",response)
      setCostCenterData(response?.data?.rdata);
    } catch (error) {
      console.log("error",error)
    }
  };
 

  const costCenter: any = costCenterData;
  console.log("costCenter",costCenter)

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
          rootMargin: "-100px 0px -40% 0px",
      });

  return (
    <div className={styles.appContainer}>

  
    <div className={styles.pageContainer}>
      {/* Fixed Header */}
      <div className={styles.screenHeaderWrapper}>
        <ScreenHeader
          screenName="Cost Center Details"
          itemName={costCenterData?.costCenterName}
          status={costCenterData?.isActive ? "Active" : "Inactive"}
          onEdit={
            CheckRolesAccessForLoggedInUser([COST_CENTER_ADD_ROLE, ORG_ADMIN_ROLE])
              ? () => navigate(`${ROUTES.UPDATE_COST_CENTER}?costCenterId=${costCenterId}`)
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
        <div  ref={contentRef} className={`${styles.formContent} ${styles.hideScrollbar}`}>
          <div id="step-basicDetails" className="formSectionAnchor">
            <div className={styles.formSectionWrapper}>
              <h3>Basic Details</h3>
              <div className={styles.card}>
                <div className={styles.infoGrid}>
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Cost Center Name</span>
                    <span className={styles.value}>{costCenterData.costCenterName || "-"}</span>
                  </div>
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Status</span>
                    <span className={styles.value}>
                      {costCenterData.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <div style={{ gridColumn: "span 2" }} className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Description</span>
                    <span className={styles.value}>{costCenterData.description || "-"}</span>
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

export default CostCenterDetails;