
import React, { useEffect, useState } from "react";
import styles from "./TcsDetails.module.css";
import {  useNavigate, useSearchParams } from "react-router-dom";
import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";
import { ITdsTCS } from "../../../TdsSetup/utilities/models/tds.model";
import { CheckRolesAccessForLoggedInUser, TDS_TCS_ADD_ROLE, ORG_ADMIN_ROLE } from "../../../../core/components/routes/RoleConstants";
import { lockScroll, unlockScroll } from "../../../../shared/utilities/functions/scrollLock";
import { ROUTES } from "../../../../core/utilities/constants/routes";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb";
import { useBreadcrumb } from "../../../../store/breadcrumbContext";
import { getSingleTcs } from "../../utilities/services/tcs.service";


const formSections = [
  { id: "basicDetails", title: "Basic Details" },
];

const TcsDetails: React.FC = () => {
  const navigate = useNavigate();
   const [tcsData, setTcsData] = useState<ITdsTCS>({
    tdsTcsId: "",
    tcsName: "",
    percentage: 0,
    isActive: true,
    description: "",
   })
  const [currentStep, setCurrentStep] = useState("basicDetails");
  const [searchParams] = useSearchParams();
  const tcsId: any = searchParams.get("tcsId");
  const { setBreadcrumbs } = useBreadcrumb();

  // Define form sections for the sidebar

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.TCS_SETUP],
        link: ROUTES.TCS_SETUP,
      },
      {
        label: ROUTE_LABELS[ROUTES.TCS_DETAILS],
        link: ROUTES.TCS_DETAILS,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);

    useEffect(() => {
      if (!tcsId) return;
  
      const fetchData = async () => {
        try {
          const response = await getSingleTcs(tcsId);
          setTcsData(response.data.rdata);
        } catch (error) {
        }
      };
  
      fetchData();
    }, [tcsId]);



  const tcs: any = tcsData;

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
          screenName="TCS Details"
          itemName={tcs.tdsName}
          status={tcs.isActive ? "Active" : "Inactive"}
          onEdit={
            CheckRolesAccessForLoggedInUser([TDS_TCS_ADD_ROLE, ORG_ADMIN_ROLE])
              ? () => navigate(`${ROUTES.UPDATE_TCS}?tcsId=${tcsId}`)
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
       <div className={`${styles.formContent} ${styles.hideScrollbar}`}>
          <div id="step-basicDetails" className={styles.formSectionAnchor}>
            <div className={styles.formSectionWrapper}>
              <h3>Basic Details</h3>
              <div className={styles.card}>
                <div className={styles.infoGrid}>
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>TCS Name</span>
                    <span className={styles.value}>{tcs.tdsName || "-"}</span>
                  </div>
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Type</span>
                    <span className={styles.value}>{tcs.type || "-"}</span>
                  </div>
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Percentage</span>
                    <span className={styles.value}>{tcs.percentage || "-"}</span>
                  </div>
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Status</span>
                    <span className={styles.value}>
                      {tcs.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <div style={{ gridColumn: "span 2" }} className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Description</span>
                    <span className={styles.value}>{tcs.description || "-"}</span>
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

export default TcsDetails;