"use client";

import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import styles from "./FormulaCreate.module.css";
import Input from "../../../../shared/components/Inputs/Input/Input";
import SelectInput from "../../../../shared/components/Inputs/SelectInput/SelectInput";
import TextArea from "../../../../shared/components/Inputs/TextArea/TextArea";
import FormulaInput from "../FormulaInput/FormulaInput";
import EmptyTable from "../../../../shared/components/EmptyTable/EmptyTable";
import Button from "../../../../shared/components/Buttons/Button";
import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";

import axiosInstance, { endpoints } from "../../../../utils/axios";
import { FormulaData, IFormulaEvaluationPayload } from "../../utilities/models/formula.model";
import { IGetAllFieldsPayload } from "../../../FieldsSetup/utilities/models/create-field.model";
import {
  createFieldMap,
  createFieldIdMap,
  validateFieldValue,
  validateFormula,
  Field,
  predefinedFormulas,
} from "../../utilities/formula.utils";
import { lockScroll, unlockScroll } from "../../../../shared/utilities/functions/scrollLock";
import { useKeyboardFocusNavigation } from "../../../../shared/utilities/functions/useKeyboardFocusNavigation";
import { useScrollObserver } from "../../../../shared/utilities/hooks/useScrollObserver";
import { useIsTabletView } from "../../../../shared/utilities/hooks/useIsTabletView";
import { useManualScrollDetection } from "../../../../shared/utilities/hooks/useManualScrollDetection";
import { STRINGS } from "../../../../core/utilities/constants/strings.tsx";
import { getSingleformula } from "../../services/formula.service.ts";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";
import { useBreadcrumb } from "../../../../store/breadcrumbContext.tsx";
import { useUnsavedChanges } from "../../../../shared/utilities/hooks/useUnsavedChanges";
import { deepEqual } from "../../../../shared/utilities/functions/deepEqual";
import { focusField } from "../../../../shared/utilities/functions/focusFields.ts";
import { FORMULA_FORM_STRINGS } from "../../utilities/constants/strings.tsx";

interface FormSection {
  id: string;
  title: string;
}

const activeOptions = [
  { label: "Active", value: "true" },
  { label: "In Active", value: "false" },
];

const formSections: FormSection[] = [
  { id: "formulaDetails", title: "Formula Details" },
  { id: "evaluation", title: "Evaluation" },
];

interface FormulaFormState {
  formulaId: string;
  formulaName: string;
  isActive: string;
  description: string;
  formula: string;
}

const FormulaCreate: React.FC = () => {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const isTabletView = useIsTabletView();
  const { isManuallyClicked, setIsManuallyClicked, setProgrammaticScroll } = useManualScrollDetection({
    contentRef,
  });
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [searchParams] = useSearchParams();
  const formulaId = searchParams.get("formulaId");


  const [initialFormData] = useState<FormulaFormState>({
    formulaId: "",
    formulaName: "",
    isActive: "true",
    description: "",
    formula: "",
  });

  const [form, setForm] = useState<FormulaFormState>(initialFormData);

  const initialFormDataLoaded = useRef<FormulaFormState | null>(initialFormData); const [usedFields, setUsedFields] = useState<Field[]>([]);
  const [values, setValues] = useState<{ [id: string]: string }>({});
  const [fieldErrors, setFieldErrors] = useState<{ [id: string]: string | null }>({});
  const [formErrors, setFormErrors] = useState<{
    formulaName?: string;
    isActive?: string;
    description?: string;
    formula?: string;
    formulaId?: string;
  }>({});
  const [fields, setFields] = useState<Field[]>([]);
  const [output, setOutput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState("formulaDetails");
  const [shouldScrollToError, setShouldScrollToError] = useState(false);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [formulaData, setFormulaData] = useState<FormulaData | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { setBreadcrumbs } = useBreadcrumb();

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.FORMULA_SETUP],
        link: ROUTES.FORMULA_SETUP,
      },
      {
        label: formulaId
          ? ROUTE_LABELS[ROUTES.UPDATE_FORMULA]
          : ROUTE_LABELS[ROUTES.CREATE_FORMULA],
        link: formulaId ? `${ROUTES.UPDATE_FORMULA}?formulaId=${formulaId}` : ROUTES.CREATE_FORMULA,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);




  // Fetch formula data when formulaId exists
  useEffect(() => {
    if (!formulaId) return;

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
          description: data.description,
          formulaFields: data.formulaFields || [],
        };

        setFormulaData(fetchedFormulaData);
        setEditMode(true);

        const populatedForm = {
          formulaId: fetchedFormulaData.formulaId,
          formulaName: fetchedFormulaData.formulaName,
          isActive: fetchedFormulaData.isActive ? "true" : "false",
          description: fetchedFormulaData.description,
          formula: fetchedFormulaData.formula,
        };

        setForm(populatedForm);
        initialFormDataLoaded.current = populatedForm;
      } catch (error) {
        console.error("Error fetching formula:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFormula();
  }, [formulaId]);

  useEffect(() => {
    if (shouldScrollToError) {
      const errorSpans = document.querySelectorAll('.text-input-error');
      const firstErrorSpan = Array.from(errorSpans).find((el) => el.textContent?.trim());
      if (firstErrorSpan) {
        const nearestFormAnchor = firstErrorSpan.closest(".formSectionAnchor");
        const nearestFormAnchorId = nearestFormAnchor?.id;
        if (nearestFormAnchorId) {
          scrollToSection(nearestFormAnchorId.slice(5));
        }
      }
      setShouldScrollToError(false);
    }
  }, [shouldScrollToError]);

  const scrollToSection = (stepId: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsManuallyClicked(true);
    setProgrammaticScroll(true);
    setCurrentStep(stepId);
    const element = document.getElementById(`step-${stepId}`);
    const contentContainer = document.querySelector(`.${styles.verticalFormContent}`);
    if (element && contentContainer) {
      contentContainer.scrollTo({
        top: element.offsetTop - (editMode ? 200 : 50),
        behavior: "smooth",
      });
      timeoutRef.current = setTimeout(() => setProgrammaticScroll(false), 1000);
    }
  };

  useEffect(() => {
    lockScroll();
    return () => unlockScroll();
  }, []);

  useKeyboardFocusNavigation({
    currentSectionId: currentStep,
    onSectionChange: scrollToSection,
    contentRef,
    sectionSelector: '.formSectionAnchor',
    enabled: true,
  });

  const { visibleSection } = useScrollObserver({
    contentRef,
    sectionSelector: '.formSectionAnchor',
    rootMargin: editMode ? "0px 0px -75% 0px" : "0px 0px -85% 0px",
  });

  useEffect(() => {
    if (!isTabletView) window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [isTabletView]);

  const fetchFields = useCallback(async () => {
    if (loading) return;
    try {
      setLoading(true);
      const payload: IGetAllFieldsPayload = {
        searchParam: "",
        isActive: true,
        page: 1,
        pageSize: 10,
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

        if (formulaData) {
          const fieldIdMap = createFieldIdMap(fetchedFields);
          let displayFormula = formulaData.formula;
          const newUsedFields = formulaData.formulaFields
            .map((fieldId) => fieldIdMap.get(fieldId))
            .filter((f): f is Field => !!f);

          setUsedFields(newUsedFields);
          const newValues: { [id: string]: string } = {};
          newUsedFields.forEach((f) => {
            newValues[f.fieldId] = String(f.defaultValue ?? "");
          });
          setValues(newValues);

          formulaData.formulaFields.forEach((fieldId) => {
            const field = fieldIdMap.get(fieldId);
            if (field) {
              const normalizedFieldName = field.fieldName.replace(/\s+/g, "_");
              displayFormula = displayFormula.replace(
                new RegExp(`#${fieldId}\\b`, "g"),
                `#${normalizedFieldName}`
              );
            }
          });
          setForm((prev) => ({ ...prev, formula: displayFormula }));
        }
      }
    } catch (error) {
      console.error("Error fetching fields:", error);
    } finally {
      setLoading(false);
    }
  }, [formulaData]);

  useEffect(() => {
    fetchFields();
  }, [fetchFields]);

  useEffect(() => {
    scrollToSection(formSections[0].id);
  }, []);


  const replaceFieldsWithUUIDs = useCallback(
    (formulaStr: string): string => {
      return formulaStr.replace(/#([\w\s]+)(?=\b|[,\(\)])/g, (match, name) => {
        const normalizedName = name.trim().replace(/\s+/g, "_");
        const field = createFieldMap(fields).get(normalizedName);
        return field ? `#${field.fieldId}` : match;
      });
    },
    [fields]
  );

  // Check if form has unsaved changes
  const hasFormChanged = useMemo(() => {
    if (!initialFormDataLoaded.current) return false;
    const currentUuidFormula = replaceFieldsWithUUIDs(form.formula);

    const currentNormalized: FormulaFormState = {
      ...form,
      formula: currentUuidFormula,
    };
    console.log("initialFormDataLoaded.current", initialFormDataLoaded.current, "current normalised.", currentNormalized);
    return !deepEqual(initialFormDataLoaded.current, currentNormalized);
  }, [form]);

  const { UnsavedChangesPopup } = useUnsavedChanges({
    hasUnsavedChanges: hasFormChanged,
    isFormSubmitted: isSubmitted,
  });

  const handleFormChange = useCallback(
    (field: keyof FormulaFormState, value: string) => {
      setForm((prev) => ({ ...prev, [field]: value }));
      if (formErrors[field]) {
        setFormErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    },
    [formErrors]
  );

  const updateUsedFields = useCallback(
    (text: string) => {
      let formulaToParse = text.trim();

  

      // Always parse the WHOLE formula to get ALL fields (including LHS)
      const normalizedText = formulaToParse.replace(
        /#([\w\s]+)(?=\b|[,\(\)])/g,
        (match, name) => `#${name.trim().replace(/\s+/g, "_")}`
      );

      const matches = normalizedText.matchAll(/#([\w_]+)/g);
      const fieldNamesSet = new Set([...matches].map((m) => m[1]));

      const fieldMap = createFieldMap(fields);
      const allUsedFields = [...fieldNamesSet]
        .map((name) => fieldMap.get(name))
        .filter((f): f is Field => !!f);

      setUsedFields(allUsedFields);


      // Keep default values
      setValues((prev) => {
        const newVals = { ...prev };
        allUsedFields.forEach((f) => {
          if (!(f.fieldId in newVals) && f.defaultValue != null) {
            newVals[f.fieldId] = String(f.defaultValue);
          }
        });
        return newVals;
      });
    },
    [fields]
  );


  const evaluateFormula = async (payload: IFormulaEvaluationPayload) => {
    try {
      const response = await axiosInstance.post(endpoints.formula.evaluate, payload);
      const res = response.data;
      if (res.rcode === 200) {
        setOutput(
          typeof res.rdata.result === "string" && res.rdata.result.startsWith("Error:")
            ? "Error evaluating formula. Please check the formula and try again."
            : `Output of Evaluation is: ${res.rdata.result}`
        );
      }
    } catch (error) {
      console.error("Error evaluating formula:", error);
      setOutput("Error evaluating formula. Please check the formula and try again.");
    }
  };

  const saveFormula = async (payload: any) => {
    try {
      const response = await axiosInstance.post(endpoints.formula.save, payload);
      const res = response.data;
      if (res.rcode === 200) {
        initialFormDataLoaded.current = { ...form };
        window.location.href = ROUTES.FORMULA_SETUP;
      }
    } catch (error) {
      console.error("Error saving formula:", error);
    }
  };

  const handleEvaluate = async () => {
    const newFieldErrors: { [id: string]: string | null } = {};
    usedFields.forEach((field) => {
      const error = validateFieldValue(field, values[field.fieldId]);
      newFieldErrors[field.fieldId] = error;
    });
    setFieldErrors(newFieldErrors);
    if (Object.values(newFieldErrors).some((e) => e !== null)) return;

    const uuidFormula = replaceFieldsWithUUIDs(form.formula);
    const vals = usedFields.map((f) => ({
      fieldId: f.fieldId,
      fieldValue: values[f.fieldId],
    }));

    await evaluateFormula({ formula: uuidFormula, values: vals });
  };

    const validateForm = (): Partial<FormulaFormState> => {
      const newErrors: Partial<FormulaFormState> = {};
      if (!form.formulaName.trim()) newErrors.formulaName = "A formula name is required to proceed.";
      else if (form.formulaName.length < 2) newErrors.formulaName = "Formula name must be at least 2 characters.";
      else if (form.formulaName.length > 50) newErrors.formulaName = "Formula name cannot exceed 50 characters.";
      else if (!/^[a-zA-Z0-9\s]+$/.test(form.formulaName)) newErrors.formulaName = "Please enter a valid formula name.";
       if (!form.isActive) newErrors.isActive = "Status is required to proceed.";
       if (!form.description.trim()) newErrors.description = "A description is required to proceed.";
      else if (/["]/.test(form.description)) newErrors.description = "Please enter a valid description.";
       if (!form.formula.trim()) newErrors.formula = "A formula is required to proceed.";
  
      setFormErrors(newErrors);
      return newErrors ;
    };

  const handleSave = async () => {
       const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      const firstErrorField = Object.keys(validationErrors)[0];
      setShouldScrollToError(true);
      setOutput("Save error: Please fill in all required fields");
      focusField(firstErrorField);
      return;
    }

 

    setIsSubmitted(true);
    const uuidFormula = replaceFieldsWithUUIDs(form.formula);
    const payload = {
      formulaId: form.formulaId,
      formulaName: form.formulaName,
      formula: uuidFormula,
      isActive: form.isActive === "true",
      description: form.description,
    };

    await saveFormula(payload);
  };

  const handleValueChange = (id: string, newValue: string) => {
    setValues((prev) => ({ ...prev, [id]: newValue }));
    if (fieldErrors[id]) setFieldErrors((prev) => ({ ...prev, [id]: null }));
  };

  const clearFields = () => {
    setForm(initialFormData);
    setValues({});
    setFieldErrors({});
    setFormErrors({});
    setUsedFields([]);
    setOutput("");
  };

  return (
    <>
      <div className={styles.appContainer}>
        <div className={styles.pageContainer}>
          {editMode && (
            <div className={styles.screenHeaderWrapper}>
              <ScreenHeader
                screenName="Formula Update"
                itemName={form.formulaName || "New Formula"}
                status={form.isActive === "true" ? "Active" : "Inactive"}
              />
            </div>
          )}
          <div className={`${styles.verticalFormContainer} ${editMode ? styles.formContainerEdit : ""}`}>
            <div className={`${styles.verticalSidebar} ${editMode ? styles.formSidebarEdit : ""}`}>
              {formSections.map((section) => (
                <div
                  key={section.id}
                  className={`vertical-sidebar-item
                    ${isTabletView && section.id === currentStep ? "active" : ""}
                    ${!isTabletView && isManuallyClicked && section.id === currentStep ? "active" : ""}
                    ${!isTabletView && !isManuallyClicked && section.id === visibleSection ? "active" : ""}
                  `}
                  onClick={() => scrollToSection(section.id)}
                >
                  {section.title}
                </div>
              ))}
            </div>
            <div ref={contentRef} className={`${styles.verticalFormContent} ${editMode ? styles.verticalFormContentEdit : ""} ${styles.hideScrollbar}`}>
              <div className={styles.formSection}>
                <div id="step-formulaDetails" className="formSectionAnchor">
                  <div className={styles.formulaSection}>
                    <div className={styles.sectionHeader}>
                      <h3>Formula Details</h3>
                    </div>
                    <div className={styles.fieldsContainer}>
                      <div className={styles.fieldRow}>
                        <div className={styles.fieldColumn}>
                          <Input
                            label={FORMULA_FORM_STRINGS.FORMULA_NAME}
                            name="formulaName"
                            value={form.formulaName}
                            onChange={(e) => handleFormChange("formulaName", e.target.value)}
                            placeholder={FORMULA_FORM_STRINGS.FORMULA_NAME_PLACEHOLDER_TEXT}
                            required
                            errorMessage={formErrors.formulaName}
                            toolTipText={FORMULA_FORM_STRINGS.FORMULA_NAME_TOOLTIP_TEXT}
                          />
                        </div>
                        <div className={styles.fieldColumn}>
                          <SelectInput
                            label={STRINGS.STATUS}
                            options={activeOptions}
                            value={form.isActive}
                            onChange={(val) => val && handleFormChange("isActive", val)}
                            placeholder={STRINGS.SELECT_STATUS}
                            required
                            errorMessage={formErrors.isActive}
                          />
                        </div>
                      </div>
                      <div className={styles.fieldRowSingle}>
                        <TextArea
                          label={STRINGS.DESCRIPTION}
                          name="description"
                          maxLength={500}
                          value={form.description}
                          onChange={(e) => handleFormChange("description", e.target.value)}
                          placeholder={STRINGS.DESCRIPTION_PLACEHOLDER_TEXT}
                          required
                          errorMessage={formErrors.description}
                          rows={4}
                          toolTipText={[STRINGS.DESCRIPTION_TOOLTIP_TEXT]}
                        />
                      </div>
                      <div className={styles.fieldRowSingle}>
                        <FormulaInput
                          formula={form.formula}
                          setFormula={(val) => handleFormChange("formula", val)}
                          updateUsedFields={updateUsedFields}
                          fields={fields}
                          predefinedFormulas={predefinedFormulas}
                          validateFormula={(f) => validateFormula(f, fields, predefinedFormulas)}
                          errorMessage={formErrors.formula}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div id="step-evaluation" className="formSectionAnchor">
                  <div className={styles.formulaSection}>
                    <div className={styles.sectionHeader}>
                      <h3>Evaluation</h3>
                    </div>
                    <div className={styles.fieldsContainer}>
                      <div className={styles.fieldRow}>
                        <div className={styles.fieldColumn}>
                          <div className={styles.tableContainer}>
                            <h4 className={styles.subHeader}>Fields to Evaluate</h4>
                            {loading ? (
                              <div>Loading fields...</div>
                            ) : usedFields.length > 0 ? (
                              <table className={styles.table}>
                                <thead>
                                  <tr>
                                    <th className={styles.tableHeader}>Field</th>
                                    <th className={styles.tableHeader}>Value</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {usedFields
                                    .filter((field) => {
                                      const formulaText = form.formula.trim();
                                      const lhsMatch = formulaText.match(/^#?\s*([\w\s]+)\s*=/);
                                      if (!lhsMatch) return true; // no = → show all

                                      const lhsName = lhsMatch[1].trim().replace(/\s+/g, "_");
                                      return field.fieldName.replace(/\s+/g, "_") !== lhsName;
                                    })
                                    .map((f) => (
                                      <tr key={f.fieldId}>
                                        <td className={styles.tableHeader}>#{f.fieldName}</td>
                                        <td className={styles.tableCell}>
                                          <Input
                                            value={values[f.fieldId] || ""}
                                            onChange={(e) => handleValueChange(f.fieldId, e.target.value)}
                                            placeholder={`Enter ${f.type} value`}
                                            errorMessage={!!fieldErrors[f.fieldId]}
                                            errorMessage={fieldErrors[f.fieldId]}
                                          />
                                        </td>
                                      </tr>
                                    ))}
                                </tbody>
                              </table>
                            ) : (
                              <div className={styles.emptyTableContainer}>
                                <EmptyTable title="No Fields Selected" description="Please select fields to evaluate" />
                              </div>
                            )}
                            <div style={{ marginTop: "1rem", display: "flex", justifyContent: "flex-end" }}>
                              <Button variant="primary" onClick={handleEvaluate} disabled={loading}>
                                Evaluate
                              </Button>
                            </div>
                          </div>
                        </div>
                        <div className={styles.fieldColumn}>
                          <div className={styles.outputContainer}>
                            <h4 className={styles.subHeader}>Evaluation Result</h4>
                            <div className={styles.output}>{output}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.formNavigation}>
                <Button type="button" variant="tertiary" tabIndex={-1} onClick={() => window.location.reload()}>
                  {STRINGS.RESET_FIELDS}
                </Button>
                <Button variant="secondary" onClick={clearFields} disabled={loading}>
                  Clear Fields
                </Button>
                <Button onClick={handleSave} disabled={loading}>
                  {editMode ? "Update Formula" : "Save Formula"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {UnsavedChangesPopup}
    </>
  );
};

export default FormulaCreate;