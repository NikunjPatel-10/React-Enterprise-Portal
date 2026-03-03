"use client";

import React, { useEffect, useRef, useState } from "react";
import styles from "./LedgerDetails.module.css";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";
import axiosInstance, { endpoints } from "../../../../utils/axios";
import Loader from "../../../../shared/components/Loader/Loader";

import { lockScroll, unlockScroll } from "../../../../shared/utilities/functions/scrollLock";
import { useBreadcrumb } from "../../../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";
import { TabName } from "../../../../core/utilities/enums/core.enum.ts";
import { useManualScrollDetection } from "../../../../shared/utilities/hooks/useManualScrollDetection.ts";
import { useScrollObserver } from "../../../../shared/utilities/hooks/useScrollObserver.ts";
import { useIsTabletView } from "../../../../shared/utilities/hooks/useIsTabletView.ts";
import { useKeyboardFocusNavigation } from "../../../../shared/utilities/functions/useKeyboardFocusNavigation.ts";

interface LedgerBankDetails {
  id: string;
  bankName: string;
  accountNumber: string;
  accountType: string;
  ifscCode: string;
  micrCode: string;
  accountCategory: string;
}

interface LedgerDetails {
  ledgerAccountId: string;
  accountCode: string;
  accountName: string;
  accountType: string;
  ledgerHeadId: number;
  openingBalance: number;
  panNumber: string;
  gstNumber: string;
  description: string;
  openingBalanceType: string;
  bankDetails: LedgerBankDetails[];
}

const formSections = [
  { id: "basicDetails", title: "Basic Details" },
  { id: "bankDetails", title: "Bank Details" },
];

const LedgerDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setBreadcrumbs } = useBreadcrumb();
  const tab = searchParams.get("mainTab");
  const ledgerAccountId = searchParams.get("ledgerId");
  useEffect(() => {
    setBreadcrumbs([
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      { label: ROUTE_LABELS[ROUTES.LEDGER_DASHBOARD], link: ROUTES.LEDGER_DASHBOARD },
      ...(tab === TabName.LEDGER_LIST
        ? [{ label: TabName.LEDGER_BREADCRUMB_LIST, link: `${ROUTES.LEDGER_DASHBOARD}?mainTab=${TabName.LEDGER_LIST}` }]
        : []),
      { label: ROUTE_LABELS[ROUTES.VIEW_LEDGER], active: true },
    ]);
  }, [tab, setBreadcrumbs]);

  const [ledger, setLedger] = useState<LedgerDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [isApiFailureOpen, setIsApiFailureOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [currentStep, setCurrentStep] = useState("basicDetails");
  const contentRef = useRef<HTMLDivElement | null>(null);
  const isTabletView = useIsTabletView();
  const { isManuallyClicked, setIsManuallyClicked, setProgrammaticScroll } = useManualScrollDetection({
    contentRef,
  });
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const fetchLedgerData = async () => {
      if (ledgerAccountId) {
        try {
          setLoading(true);
          const response = await axiosInstance.post(
            `${endpoints.dashboardLedger.dashboardLedgerGetById}`,
            {
              ledgerAccountId: ledgerAccountId ?? "",
              financialYearId: '',
            }
          );
          const res = response.data;
          if (res.rcode === 200 && res.rdata) {
            setLedger(res.rdata);
          } else {
            setErrorMessage(res.displayMessage || "Failed to fetch ledger details");
            setIsApiFailureOpen(true);
            navigate(-1);
          }
        } catch (error) {
          console.error("Error fetching ledger data:", error);
          setErrorMessage("Failed to fetch ledger details");
          setIsApiFailureOpen(true);
          navigate(-1);
        } finally {
          setLoading(false);
        }
      } else {
        console.error("Ledger account ID not found");
        setErrorMessage("Ledger account ID not provided");
        setIsApiFailureOpen(true);
        navigate(-1);
      }
    };

    fetchLedgerData();
  }, [ledgerAccountId, navigate]);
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

  // UseEffect to Lock the scroll of the body using lockscroll function
  useEffect(() => {
    lockScroll();
    return () => {
      unlockScroll();
    };
  }, []);

  useEffect(() => {
    scrollToSection(formSections[0].id);
  }, []);



  //  scroll observer
  const { visibleSection } = useScrollObserver({
    contentRef,
    sectionSelector: '.formSectionAnchor',
    rootMargin: "-200px 0px -45% 0px",
  });

  return (
    <div className={styles.appContainer}>

      <div className={styles.pageContainer}>
        {/* Fixed Header */}
        <div className={styles.screenHeaderWrapper}>
          <ScreenHeader
            screenName="Ledger Details"
            itemName={ledger?.accountName || "Ledger"}
            code={ledger?.accountCode}
            GST={ledger?.gstNumber}
            onEdit={() => navigate(`${ROUTES.CREATE_LEDGER}?mainTab=${tab}&ledgerId=${ledgerAccountId}`, { state: { ledgerAccountId } })}
            editButtonText="Edit Details"
          />
        </div>

        {/* Sidebar and Content */}
        <div className={styles.formContainer}>
          {/* Sidebar */}
          <div className={`${styles.formSidebar}
          ` }>
            {formSections.map((section, index) => (
              <div key={section.id}>
                <div
                  className={`${styles.formSidebarItem} ${currentStep === section.id ? styles.active : ""
                    }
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
          <div className={`${styles.formContent} ${styles.hideScrollbar}`} ref={contentRef}>
            {ledger && (
              <>
                <div id="step-basicDetails" className={styles.formSectionAnchor}>
                  <div className={styles.formSectionWrapper}>
                    <h3>Basic Details</h3>
                    <div className={styles.card}>
                      <div className={styles.infoGrid}>
                        <div className={styles.fieldDetailsWrapper}>
                          <span className={styles.label}>Account Code</span>
                          <span className={styles.value}>{ledger.accountCode || "-"}</span>
                        </div>
                        <div className={styles.fieldDetailsWrapper}>
                          <span className={styles.label}>Account Name</span>
                          <span className={styles.value}>{ledger.accountName || "-"}</span>
                        </div>
                        <div className={styles.fieldDetailsWrapper}>
                          <span className={styles.label}>Account Type</span>
                          <span className={styles.value}>{ledger.accountType || "-"}</span>
                        </div>
                        <div className={styles.fieldDetailsWrapper}>
                          <span className={styles.label}>Opening Balance</span>
                          <span className={styles.value}>{ledger.openingBalance || "-"}</span>
                        </div>
                        <div className={styles.fieldDetailsWrapper}>
                          <span className={styles.label}>PAN Number</span>
                          <span className={styles.value}>{ledger.panNumber || "-"}</span>
                        </div>
                        <div className={styles.fieldDetailsWrapper}>
                          <span className={styles.label}>GST Number</span>
                          <span className={styles.value}>{ledger.gstNumber || "-"}</span>
                        </div>
                        <div className={styles.fieldDetailsWrapper}>
                          <span className={styles.label}>Opening Balance Type</span>
                          <span className={styles.value}>{ledger.openingBalanceType || "-"}</span>
                        </div>
                        <div style={{ gridColumn: "span 2" }} className={styles.fieldDetailsWrapper}>
                          <span className={styles.label}>Description</span>
                          <span className={styles.value}>{ledger.description || "-"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {ledger.bankDetails.length > 0 && (
                  <div id="step-bankDetails" className={styles.formSectionAnchor}>
                    <div className={styles.formSectionWrapper}>
                      <h3>Bank Details</h3>
                      <div className={styles.card}>
                        <div className={styles.bankDetailsSection}>
                          <div className={styles.bankDetailsGrid}>
                            {ledger.bankDetails.map((bank, index) => (
                              <div key={bank.id} className={styles.card}>
                                <div className={styles.infoGrid}>
                                  <div className={styles.fieldDetailsWrapper}>
                                    <span className={styles.label}>Bank Name</span>
                                    <span className={styles.value}>{bank.bankName || "-"}</span>
                                  </div>
                                  <div className={styles.fieldDetailsWrapper}>
                                    <span className={styles.label}>Account Number</span>
                                    <span className={styles.value}>{bank.accountNumber || "-"}</span>
                                  </div>
                                  <div className={styles.fieldDetailsWrapper}>
                                    <span className={styles.label}>Account Type</span>
                                    <span className={styles.value}>{bank.accountType || "-"}</span>
                                  </div>
                                  <div className={styles.fieldDetailsWrapper}>
                                    <span className={styles.label}>IFSC Code</span>
                                    <span className={styles.value}>{bank.ifscCode || "-"}</span>
                                  </div>
                                  <div className={styles.fieldDetailsWrapper}>
                                    <span className={styles.label}>MICR Code</span>
                                    <span className={styles.value}>{bank.micrCode || "-"}</span>
                                  </div>
                                  <div className={styles.fieldDetailsWrapper}>
                                    <span className={styles.label}>Account Category</span>
                                    <span className={styles.value}>{bank.accountCategory || "-"}</span>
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
              </>
            )}
          </div>
        </div>


        {loading && (
          <div className={styles.tableOverlay}>
            <div className={styles.loader}>
              <Loader color="#7859ED" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LedgerDetailsPage;