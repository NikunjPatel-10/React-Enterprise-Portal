"use client";

import React, { useEffect, useState } from "react";
import styles from "./UnitDetails.module.css";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";
import { IUnit } from "../../utilities/models/unit.model";
import { CheckRolesAccessForLoggedInUser, UNIT_ADD_ROLE, ORG_ADMIN_ROLE } from "../../../../core/components/routes/RoleConstants";
import { lockScroll, unlockScroll } from "../../../../shared/utilities/functions/scrollLock";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { useBreadcrumb } from "../../../../store/breadcrumbContext.tsx";
import { getSingleUnit } from "../../utilities/services/unit.service.ts";

const formSections = [
  { id: "basicDetails", title: "Basic Details" },
];

const UnitDetails: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState("basicDetails");
  const [unitData, setUnitData] = useState<any>(
    {
      unitId: "",
      unitName: "",
      isActive: true,
      description: "",
    }
  )
  const { setBreadcrumbs } = useBreadcrumb();
  const [searchParams] = useSearchParams();
  const unitId: any = searchParams.get("unitId");

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.UNIT_SETUP],
        link: ROUTES.UNIT_SETUP,
      },
      {
        label: ROUTE_LABELS[ROUTES.UNIT_DETAILS],
        link: ROUTES.UNIT_DETAILS,
        active: true
      },

    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);

  useEffect(() => {
    fetchData();
  }, [unitId]);

  const fetchData = async () => {
    try {
      const response = await getSingleUnit(unitId);
      setUnitData(response.data.rdata);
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
            screenName="Unit Details"
            itemName={unitData.unitName}
            status={unitData.isActive ? "Active" : "Inactive"}
            onEdit={
              CheckRolesAccessForLoggedInUser([UNIT_ADD_ROLE, ORG_ADMIN_ROLE])
                ? () => navigate(`${ROUTES.UPDATE_UNIT_SETUP}?unitId=${unitId}`)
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
                <h3>Basic Details</h3>
                <div className={styles.card}>
                  <div className={styles.infoGrid}>
                    <div className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>Unit Name</span>
                      <span className={styles.value}>{unitData.unitName || "-"}</span>
                    </div>
                    <div className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>Status</span>
                      <span className={styles.value}>
                        {unitData.isActive ? "Active" : "In Active"}
                      </span>
                    </div>
                    <div style={{ gridColumn: "span 2" }} className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>Description</span>
                      <span className={styles.value}>{unitData.description || "-"}</span>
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

export default UnitDetails;