import React, { useEffect, useRef, useState } from "react";
import styles from "./FieldDetails.module.css";
import ScreenHeader from "../../../../../shared/components/ScreenHeader/ScreenHeader";
import {  useNavigate, useSearchParams } from "react-router-dom";
import { lockScroll, unlockScroll } from "../../../../../shared/utilities/functions/scrollLock";
import { useScrollObserver } from "../../../../../shared/utilities/hooks/useScrollObserver.ts";
import { useIsTabletView } from "../../../../../shared/utilities/hooks/useIsTabletView.ts";
import { useManualScrollDetection } from "../../../../../shared/utilities/hooks/useManualScrollDetection.ts";
import { useKeyboardFocusNavigation } from "../../../../../shared/utilities/functions/useKeyboardFocusNavigation.ts";
import { ROUTES } from "../../../../../core/utilities/constants/routes.tsx";
import moment from "moment/moment";
import { ROUTE_LABELS } from "../../../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { useBreadcrumb } from "../../../../../store/breadcrumbContext.tsx";
import { getSingleField } from "../../../services/fields-setup.service.ts";

const formSections = [
  { id: "basicDetails", title: "Field Details" },
  { id: "additionalDetails", title: "Additional Details" },
  { id: "metaInformation", title: "Meta Information" },
];

const FieldDetailsPage: React.FC = () => {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const isTabletView = useIsTabletView();
  const { isManuallyClicked, setIsManuallyClicked, setProgrammaticScroll } = useManualScrollDetection({
    contentRef,
  });
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navigate = useNavigate();
  // const location = useLocation();
  // const { fieldData } = location.state || {};
  const [currentStep, setCurrentStep] = useState("basicDetails");
  const [fieldData, setFieldData] = useState<any>({
    fieldId: null,
    fieldName: "",
    type: "TEXT",
    isActive: true,
    defaultValue: null,
    description: "",
    sequenceNo: "",
  })
  const [searchParams] = useSearchParams();
  const fieldId: any = searchParams.get("fieldId");

  const { setBreadcrumbs } = useBreadcrumb();

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.FIELDS_SETUP],
        link: ROUTES.FIELDS_SETUP,
      },
      {
        label: ROUTE_LABELS[ROUTES.FIELD_DETAILS],
        link: ROUTES.FIELD_DETAILS,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);

    useEffect(() => {
      if (!fieldId) return;
    
      const fetchData = async () => {
        try {
          const response = await getSingleField(fieldId);
          setFieldData(response.data.rdata);
        } catch (error) {
          console.error("Failed to fetch HSN/SAC:", error);
        }
      };
    
      fetchData();
    }, [fieldId]);

  // Lock scroll on mount
  useEffect(() => {
    lockScroll();
    return () => {
      unlockScroll();
    };
  }, []);

  useEffect(() => {
    if (!isTabletView) {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  }, [isTabletView]);

  // ✅ Set default first section active on page load
  useEffect(() => {
    setCurrentStep(formSections[0].id);
    setIsManuallyClicked(false);

    // Optional: ensure scroll aligns to first section
    const firstSection = document.getElementById(`step-${formSections[0].id}`);
    const contentContainer = document.querySelector(`.${styles.formContent}`);
    if (firstSection && contentContainer) {
      contentContainer.scrollTo({
        top: firstSection.offsetTop - 200,
        behavior: "smooth",
      });
    }
  }, []);

  // if (!fieldData) {
  //   navigate(-1);
  //   return null;
  // }



  const field: any = fieldData;

  const handleEdit = () => {
    navigate(`${ROUTES.FIELD_SETUP_FIELD_UPDATE}?fieldId=${fieldId}`)
  };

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
      const elementOffsetTop = element.offsetTop;
      contentContainer.scrollTo({
        top: elementOffsetTop - 200,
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
    sectionSelector: ".formSectionAnchor",
    enabled: true,
  });

  // Scroll observer
  const { visibleSection } = useScrollObserver({
    contentRef,
    sectionSelector: ".formSectionAnchor",
    rootMargin: "-150px 0px -35% 0px",
  });

  return (
    <div className={styles.appContainer}>
    <div className={styles.pageContainer}>
      {/* Fixed Header */}
      <div className={styles.screenHeaderWrapper}>
        <ScreenHeader
          screenName="Field Details"
          itemName={field.fieldName}
          status={field.isActive ? "Active" : "Inactive"}
          onEdit={handleEdit}
          editButtonText="Edit Field"
        />
      </div>

      {/* Sidebar and Content */}
      <div className={styles.formContainer}>
        {/* Sidebar */}
        <div className={styles.formSidebar}>
          {formSections.map((section) => (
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
            </div>
          ))}
        </div>

        {/* Content */}
        <div ref={contentRef} className={`${styles.formContent} ${styles.hideScrollbar}`}>
          {/* Basic Details */}
          <div id="step-basicDetails" className="formSectionAnchor">
            <div className={styles.formSectionWrapper}>
              <h3>Basic Details</h3>
              <div className={styles.card}>
                <div className={styles.infoGrid}>
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Field Name</span>
                    <span className={styles.value}>{field.fieldName || "-"}</span>
                  </div>
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Type</span>
                    <span className={styles.value}>{field.type || "-"}</span>
                  </div>
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Status</span>
                    <span className={styles.value}>
                      {field.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>sequence</span>
                    <span className={styles.value}>{field.sequenceNo || "-"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Details */}
          <div id="step-additionalDetails" className="formSectionAnchor">
            <div className={styles.formSectionWrapper}>
              <h3>Additional Details</h3>
              <div className={styles.infoGrid}>
                <div className={styles.fieldDetailsWrapper}>
                  <span className={styles.label}>Default Value</span>
                  <span className={styles.value}>{field.defaultValue || "-"}</span>
                </div>
                <div style={{ gridColumn: "span 2" }} className={styles.fieldDetailsWrapper}>
                  <span className={styles.label}>Description</span>
                  <span className={styles.value}>{field.description || "-"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Meta Information */}
          <div id="step-metaInformation" className="formSectionAnchor">
            <div className={styles.formSectionWrapper}>
              <h3>Meta Information</h3>
              <div className={styles.infoGrid}>
                {field.createdBy && (
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Created By</span>
                    <span className={styles.value}>{field.createdBy || "-"}</span>
                  </div>
                )}
                {field.createdAt && (
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Created At</span>
                    <span className={styles.value}>
                      {moment(field.createdAt).format("DD MMM YYYY hh:mm A")}
                    </span>
                  </div>
                )}
                {field.updatedBy && (
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Updated By</span>
                    <span className={styles.value}>{field.updatedBy || "-"}</span>
                  </div>
                )}
                {field.updatedAt && (
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Updated At</span>
                    <span className={styles.value}>
                      {moment(field.updatedAt).format("DD MMM YYYY hh:mm A")}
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

export default FieldDetailsPage;
