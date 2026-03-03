import React, { useState, useEffect, useMemo, useRef } from "react";
import styles from "./FormulaDetails.module.css";
import { useNavigate, useSearchParams } from "react-router-dom";
import ScreenHeader from "../../../../../shared/components/ScreenHeader/ScreenHeader";
import axiosInstance, { endpoints } from "../../../../../utils/axios";
import { createFieldIdMap, Field } from "./../../../utilities/formula.utils";
import { lockScroll, unlockScroll } from "../../../../../shared/utilities/functions/scrollLock";
import { useIsTabletView } from "../../../../../shared/utilities/hooks/useIsTabletView";
import { useKeyboardFocusNavigation } from "../../../../../shared/utilities/functions/useKeyboardFocusNavigation";
import { useScrollObserver } from "../../../../../shared/utilities/hooks/useScrollObserver";
import { useManualScrollDetection } from "../../../../../shared/utilities/hooks/useManualScrollDetection";
import moment from "moment";
import { ROUTES } from "../../../../../core/utilities/constants/routes";
import { ROUTE_LABELS } from "../../../../../shared/components/BreadCrumb/BreadCrumb";
import { useBreadcrumb } from "../../../../../store/breadcrumbContext";
import { getSingleformula } from "../../../services/formula.service";

interface FormulaData {
  formulaId: string;
  formulaName: string;
  formula: string;
  isActive: boolean;
  formulaFields: string[];
  systemFormula: boolean;
  description: string;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
  actionSource: string;
}

const formSections = [
  { id: "basicDetails", title: "Basic Details" },
  { id: "metaInformation", title: "Meta Information" },
];

const FormulaDetailsPage: React.FC = () => {
  // ALL HOOKS AT THE TOP — NEVER CONDITIONAL
  const contentRef = useRef<HTMLDivElement | null>(null);
  const isTabletView = useIsTabletView();
  const { isManuallyClicked, setIsManuallyClicked, setProgrammaticScroll } = useManualScrollDetection({
    contentRef,
  });
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const formulaId = searchParams.get("formulaId");

  const [formulaData, setFormulaData] = useState<FormulaData>({
    formulaId: "",
    formulaName: "",
    formula: "",
    isActive: false,
    formulaFields: [],
    systemFormula: false,
    description: "",
    createdAt: "",
    createdBy: "",
    updatedAt: "",
    updatedBy: "",
    actionSource: "",
  });
  const [currentStep, setCurrentStep] = useState("basicDetails");
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [apiFailurePopupOpen, setApiFailurePopupOpen] = useState(false);
  const [apiFailurePopupMessage, setApiFailurePopupMessage] = useState("");

  const { setBreadcrumbs } = useBreadcrumb();

  // Breadcrumbs
  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      { label: ROUTE_LABELS[ROUTES.FORMULA_SETUP], link: ROUTES.FORMULA_SETUP },
      { label: ROUTE_LABELS[ROUTES.FORMULA_DETAILS], link: ROUTES.FORMULA_DETAILS, active: true },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);

  // Fetch formula by ID
  useEffect(() => {
    if (!formulaId) {
      navigate(-1);
      return;
    }

    const fetchFormula = async () => {
      try {
        setLoading(true);
        const response = await getSingleformula(formulaId);
        const data = response.data.rdata;

        const fetchedFormulaData: FormulaData = {
          formulaId: data.formulaId,
          formulaName: data.formulaName,
          formula: data.formula,
          isActive: data.isActive,
          formulaFields: data.formulaFields || [],
          systemFormula: data.systemFormula || false,
          description: data.description,
          createdAt: data.createdAt,
          createdBy: data.createdBy,
          updatedAt: data.updatedAt,
          updatedBy: data.updatedBy,
          actionSource: data.actionSource,
        };

        setFormulaData(fetchedFormulaData);
      } catch (error) {
        console.error("Error fetching formula:", error);
        setApiFailurePopupMessage("Failed to load formula. Please try again.");
        setApiFailurePopupOpen(true);
        navigate(-1);
      } finally {
        setLoading(false);
      }
    };

    fetchFormula();
  }, [formulaId, navigate]);

  // Fetch fields after formula is loaded
  useEffect(() => {
    if (!formulaData) return;

    const fetchFields = async () => {
      try {
        setLoading(true);
        const payload = {
          searchParam: "",
          isActive: true,
          page: 1,
          pageSize: 1000,
          sort: "DESC",
        };

        const response = await axiosInstance.post(endpoints.fields.getAllFields, payload);
        const res = response.data;

        if (res.rcode === 200) {
          const fetchedFields = res.rdata.map((field: any) => ({
            fieldId: field.fieldId,
            fieldName: field.fieldName,
            type: field.type,
            isActive: field.isActive,
            defaultValue: field.defaultValue,
            description: field.description,
          }));
          setFields(fetchedFields);
        } else {
          setApiFailurePopupMessage(res.displayMessage || "Failed to fetch fields.");
          setApiFailurePopupOpen(true);
        }
      } catch (error) {
        console.error("Error fetching fields:", error);
        setApiFailurePopupMessage("Failed to fetch fields. Please try again.");
        setApiFailurePopupOpen(true);
      } finally {
        setLoading(false);
      }
    };

    fetchFields();
  }, [formulaData]);

  // Memoized field map
  const fieldIdMap = useMemo(() => createFieldIdMap(fields), [fields]);

  // Display formula with field names
  const displayFormula = useMemo(() => {
    if (!formulaData) return "-";
    let result = formulaData.formula;
    formulaData.formulaFields.forEach((fieldId) => {
      const field = fieldIdMap.get(fieldId);
      if (field) {
        const normalizedFieldName = field.fieldName.replace(/\s+/g, "_");
        result = result.replace(new RegExp(`#${fieldId}\\b`, "g"), `#${normalizedFieldName}`);
      }
    });
    return result;
  }, [formulaData, fieldIdMap]);

  // Scroll to section
  const scrollToSection = (stepId: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsManuallyClicked(true);
    setProgrammaticScroll(true);
    setCurrentStep(stepId);

    const element = document.getElementById(`step-${stepId}`);
    const contentContainer = document.querySelector(`.${styles.formContent}`);

    if (element && contentContainer) {
      contentContainer.scrollTo({
        top: element.offsetTop - 200,
        behavior: "smooth",
      });
      timeoutRef.current = setTimeout(() => setProgrammaticScroll(false), 1000);
    }
  };

  // Lock body scroll
  useEffect(() => {
    lockScroll();
    return () => unlockScroll();
  }, []);

  // Keyboard navigation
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
    rootMargin: "-200px 0px -35% 0px",
  });

  // Tablet view reset
  useEffect(() => {
    if (!isTabletView) {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  }, [isTabletView]);

  // EARLY RETURN ONLY AFTER ALL HOOKS
  if (!formulaId || (!loading && !formulaData)) {
    return null;
  }

  if (loading) {
    return (
      <div className={styles.appContainer}>
        <div className={styles.pageContainer}>
          <div className={styles.screenHeaderWrapper}>
            <ScreenHeader screenName="Formula Details" itemName="Loading..." />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.appContainer}>
      <div className={styles.pageContainer}>
        <div className={styles.screenHeaderWrapper}>
          <ScreenHeader
            screenName="Formula Details"
            itemName={formulaData.formulaName}
            status={formulaData.isActive ? "Active" : "Inactive"}
            onEdit={() =>
              navigate(`/formula-setup/formula-create?formulaId=${formulaData.formulaId}`)
            }
            editButtonText="Edit Details"
          />
        </div>

        <div className={styles.formContainer}>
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
                {index < formSections.length - 1 && <span className={styles.formSidebarDivider}></span>}
              </div>
            ))}
          </div>

          <div ref={contentRef} className={`${styles.formContent} ${styles.hideScrollbar}`}>
            <div id="step-basicDetails" className="formSectionAnchor">
              <div className={styles.formSectionWrapper}>
                <h3>Basic Details</h3>
                <div className={styles.card}>
                  <div className={styles.infoGrid}>
                    <div className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>Formula Name</span>
                      <span className={styles.value}>{formulaData.formulaName || "-"}</span>
                    </div>
                    <div className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>Status</span>
                      <span className={styles.value}>
                        {formulaData.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <div style={{ gridColumn: "span 3" }} className={styles.fieldDetailsWrapper}>
                      <span className={styles.formulaLabel}>Formula</span>
                      <span className={styles.formulaValue}>{displayFormula || "-"}</span>
                    </div>
                    <div style={{ gridColumn: "span 3" }} className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>Description</span>
                      <span className={styles.value}>{formulaData.description || "-"}</span>
                    </div>
                    <div className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>System Formula</span>
                      <span className={styles.value}>
                        {formulaData.systemFormula ? "Yes" : "No"}
                      </span>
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
                    <div className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>Created By</span>
                      <span className={styles.value}>{formulaData.createdBy || "-"}</span>
                    </div>
                    <div className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>Created At</span>
                      <span className={styles.value}>
                        {moment(formulaData.createdAt).format("DD MMM YYYY hh:mm A")}
                      </span>
                    </div>
                    <div className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>Updated By</span>
                      <span className={styles.value}>{formulaData.updatedBy || "-"}</span>
                    </div>
                    <div className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>Updated At</span>
                      <span className={styles.value}>
                        {moment(formulaData.updatedAt).format("DD MMM YYYY hh:mm A")}
                      </span>
                    </div>
                    <div className={styles.fieldDetailsWrapper}>
                      <span className={styles.label}>Action Source</span>
                      <span className={styles.value}>{formulaData.actionSource || "-"}</span>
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

export default FormulaDetailsPage;