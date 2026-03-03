"use client";

import React, { useEffect, useState } from "react";
import styles from "./TdsDetails.module.css";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";
import { ITdsTCS } from "../../utilities/models/tds.model";
import { CheckRolesAccessForLoggedInUser, TDS_TCS_ADD_ROLE, ORG_ADMIN_ROLE } from "../../../../core/components/routes/RoleConstants";
import { lockScroll, unlockScroll } from "../../../../shared/utilities/functions/scrollLock";
import { ROUTES } from "../../../../core/utilities/constants/routes";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb";
import { useBreadcrumb } from "../../../../store/breadcrumbContext";
import { getSingleTds } from "../../utilities/services/tds.service";

const formSections = [
  { id: "basicDetails", title: "Basic Details" },
];

const TdsDetails: React.FC = () => {
  const navigate = useNavigate();
  const [tdsData, setTdsData] = useState<any>({
    tdsTcsId: "",
    tdsName: "",
    type: "",
    percentage: 0,
    isActive: true,
    description: "",
  })

  const [currentStep, setCurrentStep] = useState("basicDetails");

  const [searchParams] = useSearchParams();
  const tdsId: any = searchParams.get("tdsId");
  const { setBreadcrumbs } = useBreadcrumb();

  // Define form sections for the sidebar

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.TDS_SETUP],
        link: ROUTES.TDS_SETUP,
      },
      {
        label: ROUTE_LABELS[ROUTES.TDS_DETAILS],
        link: ROUTES.TDS_DETAILS,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);

  useEffect(() => {
    fetchData();
  }, [tdsId]);

  const fetchData = async () => {
    try {
      const response = await getSingleTds(tdsId);
      setTdsData(response.data.rdata);
    } catch (error) {
    }
  };

  const tds: any = tdsData;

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
<div className={styles.appContainer}>


    <div className={styles.pageContainer}>
      {/* Fixed Header */}
      <div className={styles.screenHeaderWrapper}>
        <ScreenHeader
          screenName="TDS Details"
          itemName={tds.tdsName}
          status={tds.isActive ? "Active" : "Inactive"}
          onEdit={
            CheckRolesAccessForLoggedInUser([TDS_TCS_ADD_ROLE, ORG_ADMIN_ROLE])
              ? () => navigate(`${ROUTES.UPDATE_TDS}?tdsId=${tdsId}`, { state: { tdsData: tds } })

              : undefined
          }
          editButtonText="Edit Details"
        />
      </div>

      {/* Sidebar and Content */}
      <div className={`${styles.formContainer} ${styles.hideS}`}>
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
              <h3>Basic Details</h3>
              <div className={styles.card}>
                <div className={styles.infoGrid}>
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>TDS Name</span>
                    <span className={styles.value}>{tds.tdsName || "-"}</span>
                  </div>
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Type</span>
                    <span className={styles.value}>{tds.type || "-"}</span>
                  </div>
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Percentage</span>
                    <span className={styles.value}>{tds.percentage || "-"}</span>
                  </div>
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Status</span>
                    <span className={styles.value}>
                      {tds.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <div style={{ gridColumn: "span 2" }} className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Description</span>
                    <span className={styles.value}>{tds.description || "-"}</span>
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

export default TdsDetails;