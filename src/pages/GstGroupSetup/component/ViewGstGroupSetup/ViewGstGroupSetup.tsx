"use client";

import React, { useEffect, useRef, useState } from "react";
import styles from "./ViewGstGroupSetup.module.css";
import {  useNavigate, useSearchParams } from "react-router-dom";
import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";
import { getSingleGstGroup } from "../../utilities/services/gst-group.service";
import { lockScroll, unlockScroll } from "../../../../shared/utilities/functions/scrollLock";
import { useKeyboardFocusNavigation } from "../../../../shared/utilities/functions/useKeyboardFocusNavigation";
import { useScrollObserver } from "../../../../shared/utilities/hooks/useScrollObserver";
import { useIsTabletView } from "../../../../shared/utilities/hooks/useIsTabletView";
import { useManualScrollDetection } from "../../../../shared/utilities/hooks/useManualScrollDetection";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { useBreadcrumb } from "../../../../store/breadcrumbContext.tsx";

interface Condition {
  operator: string;
  priority: number;
  amount: number;
  isActive: boolean;
  taxMasterId: any;
}

const formSections = [
  { id: "basicDetails", title: "Basic Details" },
  { id: "conditions", title: "Conditions" },
];

const ViewGstGroupSetup: React.FC = () => {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const isTabletView = useIsTabletView();
  const navigate = useNavigate()
  const { isManuallyClicked, setIsManuallyClicked, setProgrammaticScroll } = useManualScrollDetection({
    contentRef,
  });
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [gstGroupData, setGstGroupData] = useState<any>(null)
 
  const [currentStep, setCurrentStep] = useState("basicDetails");
  const { setBreadcrumbs } = useBreadcrumb();
  const [searchParams] = useSearchParams();
  const gstGroupId: any = searchParams.get("gstGroupId");

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.GST_GROUP_SETUP],
        link: ROUTES.GST_GROUP_SETUP,
      },
      {
        label: ROUTE_LABELS[ROUTES.VIEW_GST_GROUP_SETUP],
        link: ROUTES.VIEW_GST_GROUP_SETUP,
        active: true
      },

    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);

  useEffect(() => {
    fetchData();
  }, [gstGroupId]);

  const fetchData = async () => {
    try {
      const response = await getSingleGstGroup(Number(gstGroupId));
      setGstGroupData(response.data.rdata);
    } catch (error) {
      console.error(error);
    }
  };

 

  const field: any = gstGroupData;
  const conditions: Condition = field?.conditions || [];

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
    rootMargin: "-100px 0px -45% 0px"
  });


  useEffect(() => {
    if (!isTabletView) {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  }, [isTabletView]);


  return (
    <div className={styles.appContainer}>


      <div className={styles.pageContainer}>
        {/* Fixed Header */}
        <div className={styles.screenHeaderWrapper}>
          <ScreenHeader
            screenName="GST Group Details"
            itemName={field?.groupName || "GST Group"}
            status={field?.isActive ? "Active" : "Inactive"}
            onEdit={() =>
              navigate(`${ROUTES.UPDATE_GST_GROUP_SETUP}?gstGroupId=${field.groupId}`)
             
            }
            editButtonText="Edit Details"
          />
        </div>

        {/* Sidebar and Content */}
        <div className={styles.formContainer}>
          {/* Sidebar */}
          <div className={styles.formSidebar}>
            {formSections.map((section, index) => (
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
                {index < formSections.length - 1 && (
                  <span className={styles.formSidebarDivider}></span>
                )}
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
                      <span className={styles.label}>Group Name</span>
                      <span className={styles.value}>{field?.groupName || "-"}</span>
                    </div>
                    <div className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>Status</span>
                      <span className={styles.value}>
                        {field?.isActive ? "Active" : "In Active"}
                      </span>
                    </div>
                    <div style={{ gridColumn: "span 2" }} className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>Description</span>
                      <span className={styles.value}>{field?.description || "-"}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {conditions.length > 0 && (
              <div id="step-conditions" className="formSectionAnchor">
                <div className={styles.formSectionWrapper}>
                  <h3>Conditions</h3>
                  <div className={styles.card}>
                    <div className={styles.conditionsSection}>
                      <div className={styles.conditionsContainer}>
                        {conditions.map((condition, index) => (
                          <div key={index} className={styles.conditionCard}>
                            <div className={styles.conditionHeader} >
                              <h4>Condition {index + 1}</h4>
                            </div>
                            <div className={styles.conditionDetails}>
                              <div className={styles.fieldDetailsWrapper}>
                                <span className={styles.conditionLabel}>Operator</span>
                                <span className={styles.conditionValue}>{condition?.operator}</span>
                              </div>
                              <div className={styles.fieldDetailsWrapper}>
                                <span className={styles.conditionLabel}>Priority</span>
                                <span className={styles.conditionValue}>{condition?.priority}</span>
                              </div>
                              <div className={styles.fieldDetailsWrapper}>
                                <span className={styles.conditionLabel}>Amount</span>
                                <span className={styles.conditionValue}>{condition?.amount}</span>
                              </div>
                              <div className={styles.fieldDetailsWrapper}>
                                <span className={styles.conditionLabel}>Tax</span>
                                <span className={styles.conditionValue}>
                                  {condition?.taxMasterName || "-"}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewGstGroupSetup;