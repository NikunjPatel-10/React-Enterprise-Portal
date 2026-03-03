import React, {useState, useEffect, useRef, useMemo} from "react";
import {useNavigate, useSearchParams} from "react-router-dom";
import styles from "./CreateTcs.module.css";
import Input from "../../../../shared/components/Inputs/Input/Input";
import Button from "../../../../shared/components/Buttons/Button";
import TextArea from "../../../../shared/components/Inputs/TextArea/TextArea";
import SelectInput from "../../../../shared/components/Inputs/SelectInput/SelectInput";
import {ITdsTCS} from "../../../TdsSetup/utilities/models/tds.model";
import {getSingleTcs, saveTcs} from "../../utilities/services/tcs.service";

import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";
import {lockScroll, unlockScroll} from "../../../../shared/utilities/functions/scrollLock";
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";
import {ROUTE_LABELS} from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {useBreadcrumb} from "../../../../store/breadcrumbContext.tsx";
import {deepEqual} from "../../../../shared/utilities/functions/deepEqual.ts";
import {useUnsavedChanges} from "../../../../shared/utilities/hooks/useUnsavedChanges.tsx";
import { focusField } from "../../../../shared/utilities/functions/focusFields.ts";
import { TCS_FORM_STRINGS } from "../../utilities/constants/strings.tsx";

const TcsValidationMessages = {
    TcsName_Required: "A TCS name is required to proceed.",
    TcsNameMinlength: 'TCS name must be at least 2 characters.',
    TcsNameMaxlength: 'TCS name cannot exceed 50 characters.',
    TcsNameInvalid: 'Please enter a valid TCS name.',
    Percentage_Required: "A percentage is required to proceed.",
    Percentage_Invalid: "Percentage must be a valid number between 0 and 100.",
    Description_Required: "A description is required to proceed.",
};

const initialFormData: ITdsTCS = {
    tdsTcsId: "",
    tcsName: "",
    percentage: 0,
    isActive: true,
    description: "",
};

const activeStatusOptions = [
    {label: "Active", value: "true"},
    {label: "In Active", value: "false"},
];

const CreateTcs = () => {
    const [formData, setFormData] = useState<ITdsTCS>(initialFormData);
    const [values, setValues] = useState<string[]>([]);
    const [editIndex, setEditIndex] = useState<number | null>(null);
    const [errors, setErrors] = useState<Partial<ITdsTCS>>({});
    const [loading, setLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState("tcsDetails");
    const navigate = useNavigate();
    const [tcsData, setTcsData] = useState<any>(null)
    const editMode = tcsData !== null;
    const [searchParams] = useSearchParams();
    const tcsId: any = searchParams.get("tcsId");
    const {setBreadcrumbs} = useBreadcrumb();
    const [isSubmitDone, setIsSubmitDone] = useState(false);

    const initialFormDataLoaded = useRef<ITdsTCS | null>(initialFormData);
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
        hasUnsavedChanges: hasFormChanged, isFormSubmitted: isSubmitDone, isDraftForm: false
    });
    // Define form sections for the sidebar

    useEffect(() => {
        const breadcrumbs = [
            {label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME},
            {
                label: ROUTE_LABELS[ROUTES.TCS_SETUP],
                link: ROUTES.TCS_SETUP,
            },
            {
                label: tcsId
                    ? ROUTE_LABELS[ROUTES.UPDATE_TCS]
                    : ROUTE_LABELS[ROUTES.CREATE_TCS],
                link: tcsId ? `${ROUTES.UPDATE_TCS}?tcsId=${tcsId}` : ROUTES.CREATE_TCS,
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
                const data = {
                  ...response.data.rdata,
                  tcsName: response.data.rdata.tdsName,
                };
                setFormData(data)
                initialFormDataLoaded.current = data;
                // Scroll to the section on mount
                scrollToSection(formSections[0].id);
            } catch (error) {
            }
        };
        fetchData();
    }, [tcsId]);

    // Define form sections for the sidebar
    const formSections = [{id: "tcsDetails", title: "TCS Details"}];


    // UseEffect to Lock the scroll of the body using lockscroll function
    useEffect(() => {
        lockScroll();
        return () => {
            unlockScroll();
        };
    }, []);


    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const {name, value} = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === "percentage" ? parseFloat(value) || 0 : value,
        }));
        if (errors[name as keyof ITdsTCS]) {
            setErrors((prev) => ({...prev, [name]: undefined}));
        }
    };

    const handleActiveStatusChange = (value: string | string[]) => {
        if (value) {
            setFormData((prev) => ({
                ...prev,
                isActive: value === "true",
            }));
        }
    };

    const validateForm = (): Partial<ITdsTCS> => {
        const newErrors: Partial<ITdsTCS> = {};
        if (!formData?.tcsName?.trim()) {
            newErrors.tcsName = TcsValidationMessages.TcsName_Required;
        } else if (formData.tcsName.length < 2) {
            newErrors.tcsName = TcsValidationMessages.TcsNameMaxlength;
        } else if (formData.tcsName.length > 50) {
            newErrors.tcsName = TcsValidationMessages.TcsNameMinlength;
        } else if (!/^[a-zA-Z0-9\s.,'()-]*$/.test(formData.tcsName.trim())) {
            newErrors.tcsName = TcsValidationMessages.TcsNameInvalid;
        }
        if (!formData.percentage) newErrors.percentage = TcsValidationMessages.Percentage_Required;
        else if (formData.percentage < 0 || formData.percentage > 100)
            newErrors.percentage = TcsValidationMessages.Percentage_Invalid;
        if (!formData.description) newErrors.description = TcsValidationMessages.Description_Required;
        else if (/["]/.test(formData.description)) {
            newErrors.description = "Please enter a valid description.";
        }
        setErrors(newErrors);
        return newErrors;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
           const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      const firstErrorField = Object.keys(validationErrors)[0];
      focusField(firstErrorField);
      return;
    }
        setIsSubmitDone(true);
        if (editIndex !== null) {
            setValues((prev) => {
                const updated = [...prev];
                updated[editIndex] = formData.tcsName;
                return updated;
            });
            setEditIndex(null);
        } else {
            try {
                const saveTcsPayload = {
                    tdsTcsId: formData.tdsTcsId || null,
                    tdsName: formData.tcsName,
                    type: "TCS",
                    percentage: formData.percentage,
                    isActive: formData.isActive,
                    description: formData.description,
                };
                setLoading(true);
                const response = await saveTcs(saveTcsPayload);
                const res = response.data;
                if (res.rcode === 200) {
                    setLoading(false);
                    navigate(ROUTES.TCS_SETUP);
                } else {
                    setLoading(false);
                }
            } catch (error) {
                console.log(error);
                setLoading(false);
            }
            setValues((prev) => [...prev, formData.tcsName]);
        }

        setFormData(initialFormData);
    };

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


    const handleClear = () => {
        setFormData({
            tcsName: "",
            percentage: "",
            isActive: true,
            description: "",
        });
        setErrors({});
        setTimeout(() => {
            scrollToSection(formSections[0].id);
        }, 100);
    };


    return (
        <div className={styles.appContainer}>
            <div className={styles.pageContainer}>
                {editMode && (
                    <div className={styles.screenHeaderWrapper}>
                        <ScreenHeader
                            screenName="TCS Update"
                            itemName={formData.tcsName || "TCS"}
                            status={formData.isActive ? "Active" : "Inactive"}
                        />
                    </div>
                )}
                <div className={`${styles.formContainer} ${editMode ? styles.formContainerEdit : ""}`}>
                    {/* Side Menu */}
                    <div className={`${styles.formSidebar} ${editMode ? styles.formSidebarEdit : ""}`}>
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

                    {/* Form Content */}
                    <div
                        className={`${styles.formContent} ${editMode ? styles.formContentEdit : ""
                        } ${styles.hideScrollbar}`}
                    >
                        <form onSubmit={handleSubmit}>
                            {/* TCS Details Section */}
                            <div id="step-tcsDetails" className={styles.formSectionAnchor}>
                                <div className={styles.formSectionWrapper}>
                                    <h3>TCS Details</h3>
                                    <div className={styles.gridFormSection}
                                         style={{gridTemplateColumns: "repeat(3, 1fr)"}}>
                                        <Input
                                            label={TCS_FORM_STRINGS.TCS_NAME}
                                            name="tcsName"
                                            placeholder={TCS_FORM_STRINGS.TCS_NAME_PLACEHOLDER_TEXT}
                                            value={formData.tcsName}
                                            onChange={handleInputChange}
                                            required
                                            errorMessage={errors.tcsName}
                                            autoFocus={true}
                                            toolTipText={TCS_FORM_STRINGS.TCS_NAME_TOOLTIP_TEXT}
                                        />
                                        <Input
                                            label={TCS_FORM_STRINGS.PERCENTAGE}
                                            name="percentage"
                                            type="number"
                                            placeholder={TCS_FORM_STRINGS.PERCENTAGE_PLACEHOLDER_TEXT}
                                            value={formData.percentage.toString()}
                                            onChange={handleInputChange}
                                            required
                                            errorMessage={errors.percentage}
                                        />
                                        <SelectInput
                                            label={STRINGS.STATUS}
                                            options={activeStatusOptions}
                                            value={formData.isActive.toString()}
                                            onChange={handleActiveStatusChange}
                                            required
                                            placeholder="Select Status"
                                        />
                                        <div style={{gridColumn: "span 3"}}>
                                            <TextArea
                                                label={STRINGS.DESCRIPTION}
                                                name="description"
                                                maxLength={50}
                                                placeholder={STRINGS.DESCRIPTION_PLACEHOLDER_TEXT}
                                                value={formData.description}
                                                onChange={handleInputChange}
                                                required
                                                errorMessage={errors.description}
                                                toolTipText={[
                                                    STRINGS.DESCRIPTION_TOOLTIP_TEXT
                                                ]}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Submit Button */}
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
                                <Button type="button"
                                        variant="secondary"
                                        onClick={handleClear} tabIndex={-1}>
                                    {STRINGS.CLEAR_FIELD}
                                </Button>
                                <Button type="submit" disabled={loading}>
                                    {editMode ? "Update" : "Save"}
                                </Button>
                            </div>
                        </form>
                        {UnsavedChangesPopup}
                    </div>
                </div>
            </div>
        </div>

    );
};

export default CreateTcs;