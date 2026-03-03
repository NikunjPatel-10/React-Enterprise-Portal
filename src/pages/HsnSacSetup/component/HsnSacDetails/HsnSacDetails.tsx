
import React, { useEffect, useState } from "react";
import styles from "./HsnSacDetails.module.css";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";
import { IHsnSac } from "../../utilities/models/hsnSac.model";
import {
  CheckRolesAccessForLoggedInUser,
  HSN_SAC_CODE_ADD_ROLE,
  ORG_ADMIN_ROLE,
} from "../../../../core/components/routes/RoleConstants";
import {
  lockScroll,
  unlockScroll,
} from "../../../../shared/utilities/functions/scrollLock";
import { ROUTES } from "../../../../core/utilities/constants/routes";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb";
import { useBreadcrumb } from "../../../../store/breadcrumbContext";
import { getSingleHsnSac } from "../../utilities/services/hsnSac.service";

const formSections = [{ id: "basicDetails", title: "Basic Details" }];

const HsnSacDetails: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState("basicDetails");
  const [searchParams] = useSearchParams();
  const [hsnSacData, setHsnSacData] = useState<IHsnSac>({
    hsnSacId: "",
    code: null,
    type: "",
    gstGroupName: "",
    isActive: true,
    description: "",
  })
  const hsnSacId: any = searchParams.get("hsnSacId");
  const { setBreadcrumbs } = useBreadcrumb();

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.HSN_SAC_SETUP],
        link: ROUTES.HSN_SAC_SETUP,
      },
      {
        label: ROUTE_LABELS[ROUTES.HSN_SAC_SETUP],
        link: ROUTES.HSN_SAC_SETUP,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);



 

    useEffect(() => {
        if (!hsnSacId) return;
        const fetchData = async () => {
          try {
            const response = await getSingleHsnSac(hsnSacId);
            setHsnSacData(response.data.rdata);
          } catch (error) {
          }
        };
      
        fetchData();
      }, []);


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
          screenName="HSN/SAC Details"
          itemName={hsnSacData.code}
          status={hsnSacData.isActive ? "Active" : "Inactive"}
          onEdit={
            CheckRolesAccessForLoggedInUser([
              HSN_SAC_CODE_ADD_ROLE,
              ORG_ADMIN_ROLE,
            ])
              ? () =>
                navigate(`${ROUTES.UPDATE_HSN_SAC}?hsnSacId=${hsnSacId}` )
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
                    <span className={styles.label}>Code</span>
                    <span className={styles.value}>{hsnSacData.code || "-"}</span>
                  </div>
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Type</span>
                    <span className={styles.value}>{hsnSacData.type || "-"}</span>
                  </div>
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Status</span>
                    <span className={styles.value}>
                      {hsnSacData.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <div className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>GST Group</span>
                    <span className={styles.value}>
                      {hsnSacData?.gstGroupName  || '-'}
                    </span>
                  </div>
                  <div style={{ gridColumn: "span 2" }} className={styles.fieldDetailsWrapper}>
                    <span className={styles.label}>Description</span>
                    <span className={styles.value}>
                      {hsnSacData.description || "-"}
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

export default HsnSacDetails;
