import React, { useEffect, useMemo, useRef, useState } from "react";
import {useNavigate, useSearchParams } from "react-router-dom";
import Input from "../../../../shared/components/Inputs/Input/Input";
import Button from "../../../../shared/components/Buttons/Button";
import TextArea from "../../../../shared/components/Inputs/TextArea/TextArea";
import SelectInput from "../../../../shared/components/Inputs/SelectInput/SelectInput.tsx";
import SearchableSelectInput from "../../../../shared/components/Inputs/SearchableSelectInput/SearchableSelectInput.tsx";
import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";

import {
  addGstGroup,
  getAllTaxApi,
  getSingleGstGroup,
} from "../../utilities/services/gst-group.service.tsx";
import styles from "./CreateGstGroupSetup.module.css";
import { lockScroll, unlockScroll } from "../../../../shared/utilities/functions/scrollLock.ts";
import { useKeyboardFocusNavigation } from "../../../../shared/utilities/functions/useKeyboardFocusNavigation.ts";
import { useIsTabletView } from "../../../../shared/utilities/hooks/useIsTabletView.ts";
import { useScrollObserver } from "../../../../shared/utilities/hooks/useScrollObserver.ts";
import { useManualScrollDetection } from "../../../../shared/utilities/hooks/useManualScrollDetection.ts";
import { STRINGS } from "../../../../core/utilities/constants/strings.tsx";
import { AddCircular, Delete } from "../../../../shared/utilities/assets/shared.assets.ts";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { useBreadcrumb } from "../../../../store/breadcrumbContext.tsx";
import { deepEqual } from "../../../../shared/utilities/functions/deepEqual.ts";
import { useUnsavedChanges } from "../../../../shared/utilities/hooks/useUnsavedChanges.tsx";
import { focusField } from "../../../../shared/utilities/functions/focusFields.ts";
import { GST_GROUP_FORM_STRINGS } from "../../utilities/constants/strings.tsx";

interface TaxMaster {
  label: string;
  value: string;
}

interface Condition {
  operator: string;
  priority: number;
  amount: number;
  isActive: boolean;
  taxMasterId: string;
}

interface GstGroupSetupFormData {
  groupId: string;
  groupName: string;
  isActive: boolean;
  description: string;
  conditions: Condition[];
}

const ValidationMessages = {
  groupName: "A group name is required to proceed.",
  groupNameInvalid: "Please enter a valid group name.",
  groupNameMinlength: 'Group name must be at least 2 characters.',
  groupNameMaxlength: 'Group name cannot exceed 50 characters.',
  amount: "An amount is required to proceed.",
  priority: "A priority is required to proceed.",
  taxMasterId: "A tax master is required to proceed.",
};

const initialFormData: GstGroupSetupFormData = {
  groupId: "",
  groupName: "",
  isActive: true,
  description: "",
  conditions: [
    {
      operator: "<=",
      priority: 1,
      amount: 100,
      isActive: true,
      taxMasterId: "",
    },
  ],
};

const formSections = [
  { id: "groupDetails", title: "Group Details" },
  { id: "conditions", title: "Conditions" },
];

const CreateGstGroupSetup = () => {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const isTabletView = useIsTabletView();
  const { isManuallyClicked, setIsManuallyClicked, setProgrammaticScroll } = useManualScrollDetection({
    contentRef,
  });
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // const location = useLocation();
  const navigate = useNavigate();
  const [gstGroupToEdit, setGstGroupToEdit] = useState<any>(null)
  // const gstGroupToEdit = location.state?.stockCategory as GstGroupModelList | undefined;
  const editMode = gstGroupToEdit !== null

  const [formData, setFormData] = useState<GstGroupSetupFormData>(initialFormData);
   const initialFormDataLoaded = useRef<GstGroupSetupFormData | null>(initialFormData);
  const [errors, setErrors] = useState<Partial<GstGroupSetupFormData>>({});
  const [conditionErrors, setConditionErrors] = useState<{ [key: string]: string }[]>([{}]);
  const [loading, setLoading] = useState(false);
   const [isSubmitted, setIsSubmitted] = useState(false);
  const [taxMasters, setTaxMasters] = useState<TaxMaster[]>([]);
  const [searchParam, setSearchParam] = useState("");

  const [currentStep, setCurrentStep] = useState('groupDetails');
  const [shouldScrollToError, setShouldScrollToError] = useState(false);
  const [searchParams] = useSearchParams();
  const gstGroupId: any = searchParams.get("gstGroupId");
  const { setBreadcrumbs } = useBreadcrumb();
  // Define form sections for the sidebar



  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.GST_GROUP_SETUP],
        link: ROUTES.GST_GROUP_SETUP,
      },
      {
        label: gstGroupId
          ? ROUTE_LABELS[ROUTES.UPDATE_GST_GROUP_SETUP]
          : ROUTE_LABELS[ROUTES.CREATE_GST_GROUP_SETUP],
        link: gstGroupId ? `${ROUTES.UPDATE_GST_GROUP_SETUP}?gstGroupId=${gstGroupId}` : ROUTES.CREATE_GST_GROUP_SETUP,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);

  useEffect(() => {
    if (!gstGroupId) return;
    const fetchData = async () => {
      try {
        const response = await getSingleGstGroup(gstGroupId);
        console.log("response", response)
        setGstGroupToEdit(response.data.rdata);
      } catch (error) {
        console.error(error);
      }
    };
    fetchData();
  }, [gstGroupId]);


  // Initialize form data for edit mode
  useEffect(() => {
    if (editMode && gstGroupToEdit) {
      const conditions = gstGroupToEdit.conditions || [];
      const populatedData = {
        groupId: gstGroupToEdit.groupId || "",
        groupName: gstGroupToEdit.groupName || "",
        isActive: gstGroupToEdit.isActive || false,
        description: gstGroupToEdit.description || "",
        conditions: conditions.map((condition: any) => ({
          ...condition,
          taxMasterId: condition.taxMasterId?.toString() || "",
        })),
      }
      setFormData(populatedData);
       initialFormDataLoaded.current = populatedData;
    }
  }, [gstGroupToEdit, editMode]);

  // Sync conditionErrors with conditions array
  useEffect(() => {
    if (conditionErrors.length !== formData.conditions.length) {
      setConditionErrors(Array(formData.conditions.length).fill({}));
    }
  }, [formData.conditions.length]);

  // Fetch tax masters
  useEffect(() => {
    getAllTaxMaster();
  }, [searchParam]);

  // Scroll to first section on mount
  useEffect(() => {
    scrollToSection(formSections[0].id);
  }, []);


  useEffect(() => {
    if (shouldScrollToError) {
      const errorSpans = document.querySelectorAll('.text-input-error');
      const firstErrorSpan = Array.from(errorSpans).find(
        (el) => el.textContent?.trim()
      );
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
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsManuallyClicked(true);
    setProgrammaticScroll(true);
    setCurrentStep(stepId);
    const element = document.getElementById(`step-${stepId}`);
    const contentContainer = document.querySelector(`.${styles.verticalFormContent}`);

    if (element && contentContainer) {
      // Get the element's position relative to the content container
      const elementOffsetTop = element.offsetTop;

      // Scroll to the element with some padding from top
      contentContainer.scrollTo({
        top: elementOffsetTop - (editMode ? 200 : 150), // 20px padding from top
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
    rootMargin: editMode ? "-200px 0px -35% 0px" : "-200px 0px -52% 0px",
  });


  useEffect(() => {
    if (!isTabletView) {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  }, [isTabletView]);

    // Check if form has changed
    const hasFormChanged = useMemo(() => {
    if (!initialFormDataLoaded.current) return false;
    const initial = initialFormDataLoaded.current;
    const current = formData;
    if (deepEqual(initial, current)) return false; //deepEqual function to check if objects are equal
    return true;
  }, [formData]);
  
  // Check if form has unsaved changes and show popup
   const { UnsavedChangesPopup } = useUnsavedChanges({
    hasUnsavedChanges: hasFormChanged,isFormSubmitted :  isSubmitted
  });


  const getAllTaxMaster = async () => {
    try {
      const response = await getAllTaxApi(searchParam);
      const data = response.data;
      if (data && data.rdata) {
        setTaxMasters(
          data.rdata.map((item: any) => ({
            label: item.displayName,
            value: item.displayValue.toString(),
          }))
        );
      }
    } catch (error) {
      console.error("Error fetching tax masters:", error);
    }
  };

  const validateForm = (): Partial<GstGroupSetupFormData>  => {
    const newErrors: Partial<GstGroupSetupFormData> = {};
    const newConditionErrors: { [key: string]: string }[] = formData.conditions.map(() => ({}));

    if (!formData.groupName.trim()) {
      newErrors.groupName = ValidationMessages.groupName;
    }
    else if (formData.groupName.length < 2) {
      newErrors.groupName = ValidationMessages.groupNameMinlength;
    }
    else if (formData.groupName.length > 50) {
      newErrors.groupName = ValidationMessages.groupNameMaxlength;
    }

    // Check for special characters
    else if (!/^[a-zA-Z0-9\s%.]+$/.test(formData.groupName)) {
      newErrors.groupName = ValidationMessages.groupNameInvalid;
    }

    formData.conditions.forEach((condition, index) => {
      if (!condition.amount && condition.amount !== 0) {
        newConditionErrors[index].amount = ValidationMessages.amount;
      }
      if (!condition.priority && condition.priority !== 0) {
        newConditionErrors[index].priority = ValidationMessages.priority;
      }
      if (!condition.taxMasterId) {
        newConditionErrors[index].taxMasterId = ValidationMessages.taxMasterId;
      }
      if (/["]/.test(formData.description)) {
        newErrors.description = "Please enter a valid description.";
      }
    });

    setErrors(newErrors);
    setConditionErrors(newConditionErrors);
    return {
      formErrors: newErrors,
      conditionErrors: newConditionErrors,
    };
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof GstGroupSetupFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleConditionChange = (
    index: number,
    field: keyof Condition,
    value: any
  ) => {
    const updatedConditions = [...formData.conditions];
    updatedConditions[index] = {
      ...updatedConditions[index],
      [field]: field === "isActive" ? value === "true" : value,
    };
    setFormData((prev) => ({ ...prev, conditions: updatedConditions }));

    if (conditionErrors[index]?.[field]) {
      setConditionErrors((prev) => {
        const updatedErrors = [...prev];
        updatedErrors[index] = { ...updatedErrors[index], [field]: undefined };
        return updatedErrors;
      });
    }
  };

  const addNewCondition = () => {
    const newCondition: Condition = {
      operator: "<=",
      priority: formData.conditions.length + 1,
      amount: 100,
      isActive: true,
      taxMasterId: "",
    };
    setFormData((prev) => ({
      ...prev,
      conditions: [...prev.conditions, newCondition],
    }));
    setConditionErrors((prev) => [...prev, {}]);
  };

  const removeCondition = (index: number) => {
    if (formData.conditions.length <= 1) return;
    setFormData((prev) => ({
      ...prev,
      conditions: prev.conditions.filter((_, i) => i !== index),
    }));
    setConditionErrors((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateForm();

    console.log("validation", validation);

    const { formErrors, conditionErrors } = validation;

// Check if any form-level errors exist
    const hasFormErrors = Object.keys(formErrors).length > 0;

// Check if any condition-level errors exist
    const hasConditionErrors = conditionErrors.some(errObj => Object.keys(errObj).length > 0);

    if (hasFormErrors || hasConditionErrors) {

      // Scroll + focus first form error
      if (hasFormErrors) {
        const firstField = Object.keys(formErrors)[0];
        setShouldScrollToError(true);
        focusField(firstField);
      }

      // Scroll + focus first condition error (optional)
      if (!hasFormErrors && hasConditionErrors) {
        const firstConditionIndex = conditionErrors.findIndex(errObj => Object.keys(errObj).length > 0);
        const firstField = Object.keys(conditionErrors[firstConditionIndex])[0];

        setShouldScrollToError(true);

        // your own function for condition fields:
        focusField(`conditions.${firstConditionIndex}.${firstField}`);
      }

      return;
    }
    setIsSubmitted(true)


    setLoading(true);
    try {
      const payload = {
        groupId: formData.groupId || null,
        groupName: formData.groupName,
        isActive: formData.isActive,
        description: formData.description,
        conditions: formData.conditions,
      };
      const response = await addGstGroup(payload);
      const res = response.data;

      if (res.rcode === 200) {
        navigate(ROUTES.GST_GROUP_SETUP);
      } else {
      }
    } catch (error) {
      console.error(`Error ${editMode ? "updating" : "adding"} GST group:`, error);
    } finally {
      setLoading(false);
    }
  };

  const clearField = async () => {
    setFormData(prev => ({
      ...prev,
      groupName: "",
      isActive: false,
      description: "",
      conditions: [
        {
          operator: "<=",
          priority: 1,
          amount: 100,
          isActive: true,
          taxMasterId: "",
        },
      ],
    }));
    setErrors(prev => ({
      ...prev,
      groupName: undefined,
      description: undefined
    }));
  }


  return (
    <div className={styles.appContainer}>


      <div className={styles.pageContainer}>
        {editMode && (
          <div className={styles.screenHeaderWrapper}>
            <ScreenHeader
              screenName="GST Group Update"
              itemName={formData.groupName || "New GST Group"}
              status={formData.isActive ? "Active" : "Inactive"}
            />
          </div>
        )}
        <div id="FormContainer" className={`${styles.verticalFormContainer} ${editMode ? styles.formContainerEdit : ""}`}>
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
            <form onSubmit={handleSubmit}>
              {/* Group Details Section */}
              <div id="step-groupDetails" className="formSectionAnchor">
                <div className={styles.userProfileFormSection}>
                  <div className={styles.sectionHeader}>
                    <h3>Group Details</h3>
                  </div>
                  <div className={styles.fieldsContainer}>
                    <div className={styles.fieldRow}>
                      <div className={styles.fieldColumn}>
                        <Input
                          label={GST_GROUP_FORM_STRINGS.GST_GROUP_NAME}
                          name="groupName"
                          placeholder={GST_GROUP_FORM_STRINGS.GST_GROUP_NAME_PLACEHOLDER_TEXT}
                          value={formData.groupName}
                          onChange={handleInputChange}
                          required
                          errorMessage={errors.groupName}
                          autoFocus={editMode ? false : true}
                          toolTipText={GST_GROUP_FORM_STRINGS.GST_GROUP_NAME_TOOLTIP_TEXT}
                        />
                      </div>
                      <div className={styles.fieldColumn}>
                        <SelectInput required={true}
                          label={STRINGS.STATUS}
                          options={[
                            { label: "Active", value: "true" },
                            { label: "In Active", value: "false" },
                          ]}
                          value={formData.isActive.toString()}
                          onChange={(value) => {
                            if (value) {
                              setFormData((prev) => {
                                // always trigger state update (even if same)
                                return { ...prev, isActive: value === "true" ? true : false };
                              });
                            }
                          }}
                          placeholder={STRINGS.SELECT_STATUS}
                        />
                      </div>
                    </div>
                    <div className={styles.fieldColumn}>
                      <TextArea
                          label={STRINGS.DESCRIPTION}
                          name="description"
                          placeholder={STRINGS.DESCRIPTION_PLACEHOLDER_TEXT}
                          value={formData.description}
                          onChange={handleInputChange}
                          errorMessage={errors.description}
                          rows={4}
                          toolTipText={[
                            STRINGS.DESCRIPTION_PLACEHOLDER_TEXT
                          ]}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Conditions Section */}
              <div id="step-conditions" className="formSectionAnchor">
                <div className={styles.userProfileFormSection}>
                  <div className={styles.sectionHeader}>
                    <h3>Conditions</h3>
                  </div>
                  <div className={styles.fieldsContainer}>
                    {formData.conditions.map((condition, index) => (
                      <div key={index} className={styles.conditionBlock}>
                        {index > 0 && (
                          <div className={styles.conditionHeader}>
                            <h4>Condition {index + 1}</h4>
                            <button
                              tabIndex={-1}
                              type="button"
                              className="remove-item-btn"
                              onClick={() => removeCondition(index)}
                            >
                              <img src={Delete} />
                            </button>
                          </div>
                        )}
                        <div className={styles.fieldRow}>
                          <div className={styles.fieldColumn}>
                            <SelectInput
                              label={GST_GROUP_FORM_STRINGS.OPERATOR}
                              options={[
                                { label: "<=", value: "<=" },
                                { label: ">=", value: ">=" },
                              ]}
                              value={condition.operator}
                              onChange={(value) => handleConditionChange(index, "operator", value)}
                              placeholder={GST_GROUP_FORM_STRINGS.OPERATOR_PLACEHOLDER_TEXT}
                            />
                          </div>
                          <div className={styles.fieldColumn}>
                            <Input
                              label={GST_GROUP_FORM_STRINGS.PRIOROTY}
                              name={`priority-${index}`}
                              type="number"
                              placeholder={GST_GROUP_FORM_STRINGS.PRIOROTY_PLACEHOLDER_TEXT}
                              value={condition.priority.toString()}
                              onChange={(e) =>
                                handleConditionChange(index, "priority", parseInt(e.target.value))
                              }
                              required
                              errorMessage={conditionErrors[index]?.priority}
                            />
                          </div>
                          <div className={styles.fieldColumn}>
                            <Input
                              label={GST_GROUP_FORM_STRINGS.AMOUNT}
                              name={`amount-${index}`}
                              type="number"
                              placeholder={GST_GROUP_FORM_STRINGS.AMOUNT_PLACEHOLDER_TEXT}
                              value={condition.amount.toString()}
                              onChange={(e) =>
                                handleConditionChange(index, "amount", parseFloat(e.target.value))
                              }
                              required
                              errorMessage={conditionErrors[index]?.amount}
                            />
                          </div>
                          <div className={styles.fieldColumn}>
                            <SelectInput
                                label={STRINGS.STATUS}
                                options={[
                                  { label: "Active", value: "true" },
                                  { label: "In Active", value: "false" },
                                ]}
                                value={condition.isActive.toString()}
                                onChange={(value) => {
                                  if (value) {
                                    handleConditionChange(index, "isActive", value === "true")
                                  }
                                }
                                }
                                placeholder={STRINGS.SELECT_STATUS}
                            />
                          </div>
                        </div>
                        <div className={styles.fieldRow}>
                          <div className={styles.fieldColumn}>
                            <SearchableSelectInput
                              label={GST_GROUP_FORM_STRINGS.TEXT_MASTER}
                              options={taxMasters}
                              value={condition.taxMasterId}
                              onChange={(value) => handleConditionChange(index, "taxMasterId", value)}
                              onSearch={(searchTerm) => setSearchParam(searchTerm)}
                              placeholder={GST_GROUP_FORM_STRINGS.TEXT_MASTER_PLACEHOLDER_TEXT}
                              required
                              errorMessage={conditionErrors[index]?.taxMasterId}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="repeating-section-footer">
                    <button
                        type="button"
                        className="add-item-btn"
                        tabIndex={-1}
                        onClick={addNewCondition}
                    >
                      <img src={AddCircular} />
                      <span>{STRINGS.ADD_NEW_SECTION}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className={styles.formNavigation}>
                <Button
                  type="button"
                  variant="tertiary"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.preventDefault();
                    window.location.reload();
                  }}
                >
                  {STRINGS.RESET_FIELDS}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={clearField}
                  tabIndex={-1}
                >
                  {STRINGS.CLEAR_FIELD}
                </Button>
                <Button type="submit" variant="primary" disabled={loading}>
                  {editMode ? GST_GROUP_FORM_STRINGS.UPDATE_GST_GROUP : GST_GROUP_FORM_STRINGS.SAVE_GST_GROUP}
                </Button>
              </div>
            </form>

          </div>
        </div>
      </div>
      {UnsavedChangesPopup}
    </div>
  );
};

export default CreateGstGroupSetup;