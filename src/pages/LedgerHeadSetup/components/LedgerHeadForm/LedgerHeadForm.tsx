import React, {useState, useEffect, useCallback, useRef, useMemo} from "react";
import styles from "./LedgerHeadForm.module.css";
import Button from "../../../../shared/components/Buttons/Button";
import SelectInput from "../../../../shared/components/Inputs/SelectInput/SelectInput";
import Input from "../../../../shared/components/Inputs/Input/Input";
import { useLocation, useSearchParams } from "react-router-dom";
import {
  getLedgerHeadDDL,
  saveUpdateLedgerHead,
} from "../../utilities/services/ledgerHeadSetup.service";
import { LedgerHeadFormData } from "../../utilities/model/LedgerHead.model";
import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";
import { lockScroll, unlockScroll } from "../../../../shared/utilities/functions/scrollLock";
import { STRINGS } from "../../../../core/utilities/constants/strings";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { useBreadcrumb } from "../../../../store/breadcrumbContext.tsx";
import LedgerHeadSuccessPopup from "../Popups/LedgerHeadSuccessPopup/LedgerHeadSuccessPopup.tsx";
import { LedgerHeadValidationMessages } from "../../utilities/constants/constant.ts";
import {ITdsTCS} from "../../../TdsSetup/utilities/models/tds.model.ts";
import {deepEqual} from "../../../../shared/utilities/functions/deepEqual.ts";
import {useUnsavedChanges} from "../../../../shared/utilities/hooks/useUnsavedChanges.tsx";
import { focusField } from "../../../../shared/utilities/functions/focusFields.ts";
import { LEDGERHEAD_FORM_STRINGS } from "../../utilities/constants/strings.tsx";


// Status options 

const statusOption = [
  { label: "Active", value: "ACTIVE" },
  { label: "In Active", value: "INACTIVE" },
]

/* ------------------------------------------------- */
/*  CATEGORY / NATURE OPTIONS (unchanged)            */
/* ------------------------------------------------- */
const CATEGORY_TYPE = [
  { label: "BALANCE SHEET", value: "BALANCE SHEET" },
  { label: "PROFIT & LOSS ACCOUNT", value: "PROFIT & LOSS ACCOUNT" },
  { label: "MANUFACTURING ACCOUNT", value: "MANUFACTURING ACCOUNT" },
  { label: "TRADING ACCOUNT", value: "TRADING ACCOUNT" },
];

const LEDGER_HEAD_NATURE_TYPE = [
  { label: "ASSET", value: "ASSET" },
  { label: "LIABILITY", value: "LIABILITY" },
  { label: "INCOME", value: "INCOME" },
  { label: "EXPENSE", value: "EXPENSE" },
];

const LedgerHeadForm: React.FC = () => {
  const location = useLocation();
  const ledgerNodeData = location?.state?.nodeData;
  const [searchParams] = useSearchParams();
  const ledgerHeadId = searchParams.get("ledgerHeadId");

  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);

  const [parentLedgerHeadOptions, setParentLedgerHeadOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const [categoryTypeOptions] = useState(CATEGORY_TYPE);

  const [ledgerHeadNatureOptions, setLedgerHeadNatureOptions] = useState<
    { value: string; label: string }[]
  >(LEDGER_HEAD_NATURE_TYPE);

  const [formData, setFormData] = useState<LedgerHeadFormData>({
    ledgerHeadCode: ledgerNodeData?.ledgerHeadCode || "",
    ledgerHeadName: ledgerNodeData?.ledgerHeadName || "",
    parentLedgerHead: ledgerNodeData?.parentId || "",
    categoryType: ledgerNodeData?.category || "",
    ledgerHeadNature: ledgerNodeData?.accountNature || "",
    sequence: ledgerNodeData?.sequence || "",
    activeStatus: ledgerNodeData?.activeStatus || "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof LedgerHeadFormData, string>>>({});
  const [currentStep, setCurrentStep] = useState("ledgerHeadDetails");
  const { setBreadcrumbs } = useBreadcrumb();

  const initialFormDataLoaded = useRef<LedgerHeadFormData | null>(formData);
  // Check if form has changed
  const hasFormChanged = useMemo(() => {
    if (!initialFormDataLoaded.current) return false;
    const initial = initialFormDataLoaded.current;
    const current = formData;
    if (deepEqual(initial, current)) return false; //deepEqual function to check if objects are equal
    return true;
  }, [formData]);

  // Check if form has unsaved changes and show popup
  const {UnsavedChangesPopup} = useUnsavedChanges({
    hasUnsavedChanges: hasFormChanged, isFormSubmitted: showSuccessPopup, isDraftForm: false
  });

  /* ------------------------------------------------- */
  /*  BREADCRUMBS (unchanged)                          */
  /* ------------------------------------------------- */

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      { label: ROUTE_LABELS[ROUTES.LEDGER_HEAD_SETUP], link: ROUTES.LEDGER_HEAD_SETUP },
      {
        label: ledgerHeadId ? "Edit Ledger Head" : ROUTE_LABELS[ROUTES.CREATE_LEDGER_HEAD],
        link: ROUTES.CREATE_LEDGER_HEAD,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs, ledgerHeadId]);

  const formSections = [{ id: "ledgerHeadDetails", title: "Ledger Head Details" }];

  /* ------------------------------------------------- */
  /*  FETCH PARENT LEDGER HEADS (unchanged)            */
  /* ------------------------------------------------- */
  const getLedgerHeadDDLData = async () => {
    try {
      const response = await getLedgerHeadDDL();
      const res = response.data;
      if (res.rcode === 200) {
        const options = res.rdata.map((ledgerHead) => ({
          value: ledgerHead.ledgerHeadId,
          label: ledgerHead.ledgerHeadName || "",
        }));
        setParentLedgerHeadOptions(options);
      }
    } catch (error) {
      console.error("Error fetching ledger heads:", error);
    }
  };

  useEffect(() => {
    getLedgerHeadDDLData();
    scrollToSection(formSections[0].id);
  }, []);

  useEffect(() => {
    lockScroll();
    return () => unlockScroll();
  }, []);

  /* ------------------------------------------------- */
  /*  DYNAMIC NATURE OPTIONS (unchanged)               */
  /* ------------------------------------------------- */
  useEffect(() => {
    if (formData.categoryType === "BALANCE SHEET") {
      setLedgerHeadNatureOptions([
        { label: "ASSET", value: "ASSET" },
        { label: "LIABILITY", value: "LIABILITY" },
      ]);
    } else if (formData.categoryType) {
      setLedgerHeadNatureOptions([
        { label: "INCOME", value: "INCOME" },
        { label: "EXPENSE", value: "EXPENSE" },
      ]);
    }
  }, [formData.categoryType]);

  /* ------------------------------------------------- */
  /*  VALIDATION (exactly like CreateUnit)             */
  /* ------------------------------------------------- */
  const validateForm = (): Partial<Record<keyof LedgerHeadFormData, string>> => {
    const newErrors: Partial<Record<keyof LedgerHeadFormData, string>> = {};

       // ---- Category & Nature ----
       if (!formData.categoryType) {
        newErrors.categoryType = LedgerHeadValidationMessages.CategoryType_Required;
      }
      if (!formData.ledgerHeadNature) {
        newErrors.ledgerHeadNature = LedgerHeadValidationMessages.LedgerHeadNature_Required;
      }
          // Status validation
    if (!formData.activeStatus) {
      newErrors.activeStatus = LedgerHeadValidationMessages.LedgerHeadStatus_Required;
    }
    // ---- Ledger Head Code ----
    if (!formData.ledgerHeadCode?.trim()) {
      newErrors.ledgerHeadCode = LedgerHeadValidationMessages.LedgerHeadCode_Required;
    } else if (formData.ledgerHeadCode.length < 2) {
      newErrors.ledgerHeadCode = LedgerHeadValidationMessages.LedgerHeadCode_MinLength;
    } else if (formData.ledgerHeadCode.length > 20) {
      newErrors.ledgerHeadCode = LedgerHeadValidationMessages.LedgerHeadCode_MaxLength;
    } else if (!/^[a-zA-Z0-9.,_\-\s]+$/.test(formData.ledgerHeadCode)) {
      newErrors.ledgerHeadCode = LedgerHeadValidationMessages.LedgerHeadCode_Invalid;
    }

    // ---- Ledger Head Name ----
    if (!formData.ledgerHeadName?.trim()) {
      newErrors.ledgerHeadName = LedgerHeadValidationMessages.LedgerHeadName_Required;
    } else if (formData.ledgerHeadName.length < 2) {
      newErrors.ledgerHeadName = LedgerHeadValidationMessages.LedgerHeadName_MinLength;
    } else if (formData.ledgerHeadName.length > 50) {
      newErrors.ledgerHeadName = LedgerHeadValidationMessages.LedgerHeadName_MaxLength;
    } else if (!/^[a-zA-Z0-9\s.,'()-]*$/.test(formData.ledgerHeadName.trim())) {
      newErrors.ledgerHeadName = LedgerHeadValidationMessages.LedgerHeadName_Invalid;
    } else if (/["]/.test(formData.ledgerHeadName)) {
      newErrors.ledgerHeadName = "Double quotes (\") are not allowed.";
    }



    // ---- Sequence ----
    if (!formData.sequence?.trim()) {
      newErrors.sequence = LedgerHeadValidationMessages.Sequence_Required;
    } else if (!/^\d{1,3}(?:\.\d{1,3})*$/.test(formData.sequence.trim())) {
      newErrors.sequence = LedgerHeadValidationMessages.Sequence_Invalid;
    }

    setErrors(newErrors);
    return newErrors;
  };

  /* ------------------------------------------------- */
  /*  INPUT CHANGE HANDLERS (clear error on change)    */
  /* ------------------------------------------------- */
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof LedgerHeadFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSelectChange = (field: keyof LedgerHeadFormData, value: string ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }

    // Reset nature when category changes
    if (field === "categoryType") {
      setFormData((prev) => ({ ...prev, ledgerHeadNature: "" }));
    }
  };

  /* ------------------------------------------------- */
  /*  SUBMIT                                            */
  /* ------------------------------------------------- */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
       const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      const firstErrorField = Object.keys(validationErrors)[0];
      console.log("firstErrorField",firstErrorField)
      console.log("validationErrors",validationErrors)
      focusField(firstErrorField);
      return;
    }

    const payload = {
      items: [
        {
          ledgerHeadId: ledgerNodeData?.id ?? null,
          ledgerHeadCode: formData.ledgerHeadCode.trim(),
          ledgerHeadName: formData.ledgerHeadName.trim(),
          parentLedgerHeadId: formData.parentLedgerHead
            ? Number(formData.parentLedgerHead)
            : null,
          category: formData.categoryType,
          accountNature: formData.ledgerHeadNature,
          sequence: formData.sequence.trim(),
          activeStatus: formData.activeStatus
        },
      ],
    };

    try {
      setLoading(true);
      const response = await saveUpdateLedgerHead(payload);
      const res = response.data;
      if (res.rcode === 200) {
        setLoading(false);
        setShowSuccessPopup(true);
      }
    } catch (error) {
      console.error("Error saving ledger head:", error);
      setLoading(false);
    }
  };

  const handleClear = () => {
    setFormData({
      ledgerHeadCode: "",
      ledgerHeadName: "",
      parentLedgerHead: "",
      categoryType: "",
      ledgerHeadNature: "",
      sequence: "",
      activeStatus: ""
    });
    setErrors({});
    setTimeout(() => scrollToSection(formSections[0].id), 100);
  };

  const handleAddLedgerHead = () => {
    handleClear();
    setShowSuccessPopup(false);
    setEditMode(false);
    const url = window.location.origin + window.location.pathname;
    window.history.replaceState({}, "", url);
    window.location.reload();
  };


  const scrollToSection = (stepId: string) => {
    setCurrentStep(stepId);
    const element = document.getElementById(`step-${stepId}`);
    const contentContainer = document.querySelector(`.${styles.formContent}`);
    if (element && contentContainer) {
      contentContainer.scrollTo({
        top: element.offsetTop - 200,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className={styles.appContainer}>
      <div className={styles.pageContainer}>
        {editMode && (
          <div className={styles.screenHeaderWrapper}>
            <ScreenHeader
              screenName="Ledger Head Update"
              itemName={formData.ledgerHeadCode ? `Code: ${formData.ledgerHeadCode}` : "Ledger Head"}
              status="Active"
            />
          </div>
        )}

        <div className={`${styles.formContainer} ${editMode ? styles.formContainerEdit : ""}`}>
          <div className={`${styles.formSidebar} ${editMode ? styles.formSidebarEdit : ""}`}>
            {formSections.map((section) => (
              <div key={section.id}>
                <div
                  className={`${styles.formSidebarItem} ${currentStep === section.id ? styles.active : ""}`}
                  onClick={() => scrollToSection(section.id)}
                >
                  {section.title}
                </div>
              </div>
            ))}
          </div>

          <div className={`${styles.formContent} ${editMode ? styles.formContentEdit : ""} ${styles.hideScrollbar}`}>
            <form onSubmit={handleSubmit}>
              <div id="step-ledgerHeadDetails" className={styles.formSectionAnchor}>
                <div className={styles.formSectionWrapper}>
                  <h3>Ledger Head Details</h3>
                  <div className={styles.gridFormSection}>
                    {/* Category */}
                    <SelectInput
                      label={LEDGERHEAD_FORM_STRINGS.CATEGORY}
                      value={formData.categoryType}
                      onChange={(v) => handleSelectChange("categoryType", v ?? "")}
                      required
                      options={categoryTypeOptions}
                      placeholder={LEDGERHEAD_FORM_STRINGS.CATEGORY_PLACEHOLDER_TEXT}
                      errorMessage={errors.categoryType}
                      name='categoryType'
                    />

                    {/* Account Nature */}
                    <SelectInput
                      label={LEDGERHEAD_FORM_STRINGS.ACCOUNT_NATURE}
                      value={formData.ledgerHeadNature}
                      onChange={(v) => handleSelectChange("ledgerHeadNature", v ?? "")}
                      required
                      options={ledgerHeadNatureOptions}
                      placeholder={LEDGERHEAD_FORM_STRINGS.ACCOUNT_NATURE_PLACEHOLDER_TEXT}
                      errorMessage={errors.ledgerHeadNature}
                      name='ledgerHeadNature'
                    />
                    <SelectInput
                      label={STRINGS.STATUS}
                      options={statusOption}
                      value={formData.activeStatus}
                      onChange={(val) => {
                        if (val) {
                          handleSelectChange("activeStatus", val ?? "")
                        }
                      }}
                      placeholder={STRINGS.SELECT_STATUS}
                      required
                      errorMessage={errors.activeStatus}
                      name='activeStatus'
                    />

                    {/* Parent Ledger Head */}
                    <SelectInput
                      label={LEDGERHEAD_FORM_STRINGS.PARENT_LEDGERHEAD}
                      value={formData.parentLedgerHead}
                      onChange={(v) => handleSelectChange("parentLedgerHead", v ?? "")}
                      options={parentLedgerHeadOptions}
                      placeholder={LEDGERHEAD_FORM_STRINGS.PARENT_LEDGERHEAD_PLACEHOLDER_TEXT}
                      errorMessage={errors.parentLedgerHead}

                    />

                    {/* Code */}
                    <Input
                      label={LEDGERHEAD_FORM_STRINGS.LEDGERHEAD_CODE}
                      name="ledgerHeadCode"
                      value={formData.ledgerHeadCode}
                      onChange={handleInputChange}
                      required
                      errorMessage={errors.ledgerHeadCode}
                      placeholder={LEDGERHEAD_FORM_STRINGS.LEDGERHEAD_CODE_PLACEHOLDER_TEXT}
                      toolTipText={LEDGERHEAD_FORM_STRINGS.LEDGERHEAD_CODE_TOOLTIP_TEXT}
                    />

                    {/* Name */}
                    <Input
                      label={LEDGERHEAD_FORM_STRINGS.LEDGERHEAD_NAME}
                      name="ledgerHeadName"
                      value={formData.ledgerHeadName}
                      onChange={handleInputChange}
                      required
                      errorMessage={errors.ledgerHeadName}
                      placeholder={LEDGERHEAD_FORM_STRINGS.LEDGERHEAD_NAME_PLACEHOLDER_TEXT}
                      toolTipText={LEDGERHEAD_FORM_STRINGS.LEDGERHEAD_NAME_TOOLTIP_TEXT}
                    />

                    {/* Sequence */}
                    <Input
                      label={LEDGERHEAD_FORM_STRINGS.SEQUENCE}
                      name="sequence"
                      value={formData.sequence}
                      onChange={handleInputChange}
                      required
                      errorMessage={errors.sequence}
                      placeholder={LEDGERHEAD_FORM_STRINGS.SEQUENCE_PLACEHOLDER_TEXT}
                      toolTipText={LEDGERHEAD_FORM_STRINGS.SEQUENCE_TOOLTIP_TEXT}
                    />
                  </div>
                </div>
              </div>

              {/* ---------- BUTTONS ---------- */}
              <div className={styles.formNavigation}>
                <Button type="button" variant="tertiary" tabIndex={-1} onClick={() => window.location.reload()}>
                  {STRINGS.RESET_FIELDS}
                </Button>
                <Button type="button" variant="secondary" tabIndex={-1} onClick={handleClear}>
                  {STRINGS.CLEAR_FIELD}
                </Button>
                <Button type="submit" variant="primary">
                  {editMode ? "Update" : "Save Ledger Head"}
                </Button>
              </div>
            </form>

            {/* ---------- SUCCESS POPUP ---------- */}
            <LedgerHeadSuccessPopup
              isActive={showSuccessPopup}
              onClose={() => setShowSuccessPopup(false)}
              title={STRINGS.SUCCESS_LEDGER_HEAD_TITLE}
              message={STRINGS.SUCCESS_LEDGER_HEAD_DESC}
              name={formData.ledgerHeadName}
              textOne={formData.ledgerHeadCode}
              textTwo={formData.ledgerHeadNature}
              textThree={formData.categoryType}
              primaryLabel={STRINGS.ADD_NEW_LEDGER_HEAD}
              secondaryLabel={STRINGS.VIEW_LEDGER_HEAD}
              onPrimaryAction={handleAddLedgerHead}
              onSecondaryAction={() => (window.location.href = ROUTES.LEDGER_HEAD_SETUP)}
            />
            {UnsavedChangesPopup}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LedgerHeadForm;