import React, { useMemo, useState, useEffect, useRef } from "react";
import Button from "../../shared/components/Buttons/Button";
import Input from "../../shared/components/Inputs/Input/Input";
import styles from "./Book-Settings-Form.module.css";
import SelectInput from "../../shared/components/Inputs/SelectInput/SelectInput.tsx";
import TextArea from "../../shared/components/Inputs/TextArea/TextArea.tsx";
import BookSettingsDesignerForm from "./Dynamic-Form-Book-Settings/Book-Settings-Designer-Form.tsx";
import { jsonSchemaModel } from "./model/json-schema.model.ts";
import { FormSchema } from "../../shared/utilities/model/form.model.ts";
import axiosInstance, { endpoints } from "../../utils/axios.ts";
import SearchableMultiSelectInput
    from "../../shared/components/Inputs/SearchableMultiSelectInput/SearchableMultiSelectInput.tsx";
import { lockScroll } from "../../shared/utilities/functions/scrollLock.ts";
import { useKeyboardFocusNavigation } from "../../shared/utilities/functions/useKeyboardFocusNavigation.ts";
import { useScrollObserver } from "../../shared/utilities/hooks/useScrollObserver.ts";
import { useIsTabletView } from "../../shared/utilities/hooks/useIsTabletView.ts";
import {
    BalanceType,
    BookTypes,
    CommonFlag,
    InvoiceModeType,
    PaymentTypes,
    RateSourceType, RateType, TabName
} from "../../core/utilities/enums/core.enum.ts";
import BookSettingsSuccessPopup from "../../shared/components/BookSettingSuccess/BookSettingsSuccess.tsx";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getBookDetailsApiService } from "./utilities/services/book-form.service.ts";
import { useManualScrollDetection } from "../../shared/utilities/hooks/useManualScrollDetection.ts";
import SearchableSelectInput from "../../shared/components/Inputs/SearchableSelectInput/SearchableSelectInput.tsx";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import { useBreadcrumb } from "../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import CheckboxButton from "../../shared/components/CheckBox/CheckBox.tsx";
import { ledgerHeadId } from "../../shared/utilities/constants/shared.constant.ts";
import { deepEqual } from "../../shared/utilities/functions/deepEqual.ts";
import { useUnsavedChanges } from "../../shared/utilities/hooks/useUnsavedChanges.tsx";
import { BOOKS_STRINGS } from "./utilities/books-strings.tsx";

interface FlowDetail {
    id: string;
    bookFlowMastId: string;
    active: boolean;
    required: boolean;
    qcAllowed: boolean;
    defaultPayMode: string;
    cashLedgerId: string;
    serialNoPrefix: string;
    serialNoMode: string;
    agentSelection: boolean;
    empSelection: boolean;
    locGdownAllowed: boolean;
    emailTemplateId: string;
    smsTemplateId: string;
    whatsappTempId: string;
    termConditions: string;
}

interface FormData {
    // Book Settings specific fields
    bookId: string;
    bookName: string;
    bookTypeId: string;
    flowDetailRequestDtoList: FlowDetail[];
    ledgerAccountCode: string;
    openBalance: string;
    openBalanceType: string;
    invoiceFormatId: string;
    rateType: string;
    NegativeStkAllowed: boolean;
    rulesRegulations: string;
    rateSource: string;
    projectSelection: boolean;
    tdsApplicable: boolean;
    backDateEntryAllowed: boolean;
    formulaList: string[];
    json: any;
}


const BookSettingsForm: React.FC = () => {
    const contentRef = useRef<HTMLDivElement | null>(null);
    const isTabletView = useIsTabletView();
    const { isManuallyClicked, setIsManuallyClicked, setProgrammaticScroll } = useManualScrollDetection({
        contentRef,
    });
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [pdfFormateData, setPdfFormateData] = useState([]);
    const [searchParams] = useSearchParams();
    const isActive = searchParams.get("isActive");
    const bookId = searchParams.get("bookId");
    const [currentStep, setCurrentStep] = useState(BOOKS_STRINGS.PRIMARY_INFO_SECTION);
    const [validationMessage, setValidationMessage] = useState<string | null>(null);
    const baseSections = [
        { id: BOOKS_STRINGS.PRIMARY_INFO_SECTION, title: BOOKS_STRINGS.PRIMARY_INFO_SECTION_TITLE },
        { id: BOOKS_STRINGS.ADDITIONAL_INFO, title: BOOKS_STRINGS.ADDITIONAL_INFO_TEXT },
    ];
    const [formSections, setFormSections] = useState(baseSections);
    const [bookTypeValue, setBookTypeValue] = useState([]);
    const [selectedBookTypeBillingImpact, setSelectedBookTypeBillingImpact] = useState(false);
    const [branchFormData, setBranchFormData] = useState<any>(jsonSchemaModel);
    const [formulas, setFormulas] = useState([]);

    // Updated initial form state - removed deprecated root-level fields
    const [formData, setFormData] = useState<FormData>({
        bookId: "",
        bookName: "",
        bookTypeId: "",
        flowDetailRequestDtoList: [],
        ledgerAccountCode: "",
        openBalance: "",
        openBalanceType: "",
        invoiceFormatId: "",
        rateType: "",
        NegativeStkAllowed: true,
        rulesRegulations: "",
        rateSource: "",
        projectSelection: true,
        tdsApplicable: true,
        backDateEntryAllowed: false,
        formulaList: [],
        json: jsonSchemaModel
    });
    const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
    const [touched, setTouched] = useState<Partial<Record<string, boolean>>>({});
    const navigate = useNavigate();
    const [submitResponseData, setSubmitResponseData] = useState(null);

    const [isSubmitDone, setIsSubmitDone] = useState(false);
    const [emailTemplate, setEmailTemplate] = useState([]);
    const [smsTemplate, setSmsTemplate] = useState([]);
    const sectionRefs = useRef<(HTMLDivElement | null)[]>([]);

    const initialFormDataLoaded = useRef<FormData | null>(formData);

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
        hasUnsavedChanges: hasFormChanged, isFormSubmitted: isSubmitDone, isDraftForm: false
    });


    // Handle checkbox toggle for ANY checkbox inside flowDetailRequestDtoList
    const handleCheckboxChange =
        (rowIndex: number, field: keyof FlowDetail) =>
            (_value: string, checked: boolean) => {
                setFormData((prev) => {
                    const updated = [...prev.flowDetailRequestDtoList];

                    updated[rowIndex] = {
                        ...updated[rowIndex],
                        [field]: checked,
                    };

                    return {
                        ...prev,
                        flowDetailRequestDtoList: updated,
                    };
                });
            };


    // Update any field inside flowDetailRequestDtoList[index]
    const updateFlowDetailField = (
        rowIndex: number,
        field: keyof FlowDetail,
        value: any
    ) => {
        setFormData((prev) => {
            const updated = [...prev.flowDetailRequestDtoList];
            updated[rowIndex] = {
                ...updated[rowIndex],
                [field]: value,
            };
            return {
                ...prev,
                flowDetailRequestDtoList: updated,
            };
        });
    };


    const { setBreadcrumbs } = useBreadcrumb();
    const tab = searchParams.get("mainTab");
    useEffect(() => {
        setBreadcrumbs([
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            { label: ROUTE_LABELS[ROUTES.BOOK_SETTINGS], link: ROUTES.BOOK_SETTINGS },
            ...(tab === TabName.BOOK_SETTING_LIST
                ? [{
                    label: TabName.BOOK_SETTING_BREADCRUMB_LIST,
                    link: `${ROUTES.BOOK_SETTINGS}?mainTab=${TabName.BOOK_SETTING_LIST}`
                }]
                : []),
            { label: bookId ? TabName.EDIT_BOOK : ROUTE_LABELS[ROUTES.BOOKS_SETTING_FORM], active: true },
        ]);
    }, [tab, setBreadcrumbs]);

    useEffect(() => {
        getBookTypeListApi();
    }, []);


    // UseEffect to Lock the scroll of the body using lockscroll function
    useEffect(() => {
        lockScroll();
    }, []);

    // List of book types that require special handling
    const specialBookTypes = [
        BookTypes.SALES_JOB_INVOICE,
        BookTypes.PURCHASE_JOB_INVOICE,
        BookTypes.SALES_INVOICE,
        BookTypes.PURCHASE_INVOICE,
        BookTypes.SALES_RETURN,
        BookTypes.PURCHASE_RETURN,
        BookTypes.DEBIT_NOTE,
        BookTypes.CREDIT_NOTE,
    ];

    // Check if the current book type is one of the special types
    const isSpecialBookType = useMemo(() => {
        return specialBookTypes.includes(formData.bookTypeId);
    }, [formData.bookTypeId]);

    const isDefaultPaymentModeNotCash = useMemo(() => {
        return formData.flowDetailRequestDtoList.every(
            (item) => item?.defaultPayMode !== PaymentTypes.CASH
        );
    }, [formData.flowDetailRequestDtoList]);

    useEffect(() => {
        if (!isDefaultPaymentModeNotCash) {
            getledgerDDLApi();
        }
    }, [!isDefaultPaymentModeNotCash]);

    const [ledgerDDLData, setLedgerDDLData] = useState([]);

    useEffect(() => {
        if (bookId) {
            getBookDetailsApi();
        }
        getAllFormulaDDLApi();
    }, []);


    // Call getPdfFormateDDLApi and getBookFlowListApi when bookTypeId changes or when the component mounts with an existing bookTypeId
    useEffect(() => {
        if (formData.bookTypeId) {
            const bookType = bookTypeValue.find((bookType: any) => bookType.displayValue === formData.bookTypeId)?.pdfCode;
            getPdfFormateDDLApi(bookType);
            if (!bookId) {
                getBookFlowListApi();
            }
        }
    }, [formData.bookTypeId]);


    const getBookDetailsApi = async () => {
        try {
            const response = await getBookDetailsApiService({
                bookId: bookId ?? "",
                isActive: isActive ?? '',
            });
            const res = response.data;
            if (res.rcode === 200 && res.rdata) {
                const mappedData = {
                    ...formData,
                    bookId: res?.rdata?.bookId ?? '',
                    bookName: res?.rdata?.bookName ?? '',
                    bookTypeId: res?.rdata?.bookTypeId ?? '',
                    ledgerAccountCode: res?.rdata?.ledgerAccountCode ?? '',
                    openBalance: res?.rdata?.openingBalance ?? '',
                    openBalanceType: res?.rdata?.openingBalanceType ?? '',
                    invoiceFormatId: res?.rdata?.printFormatId ?? '',
                    defaultPayMode: res?.rdata?.defaultPayMode ?? '',
                    cashLedgerId: res?.rdata?.cashLedgerId ?? '',
                    serialNoPrefix: res?.rdata?.invoicePrefix ?? '',
                    serialNoMode: res?.rdata?.invoiceMode ?? '',
                    rateType: res?.rdata?.rateType ?? '',
                    NegativeStkAllowed: res?.rdata?.negativeStkAllowed ?? false,
                    rulesRegulations: res?.rdata?.description ?? '',
                    agentSelection: res?.rdata?.agentRequired ?? false,
                    empSelection: res?.rdata?.employeeRequired ?? false,
                    rateSource: res?.rdata?.rateSource ?? '',
                    projectSelection: res?.rdata?.projectSelection ?? false,
                    locGdownAllowed: res?.rdata?.godownSelection ?? false,
                    emailTemplateId: res?.rdata?.emailTemplateId ?? '',
                    smsTemplateId: res?.rdata?.smsTemplateId ?? '',
                    tdsApplicable: res?.rdata?.tdsApplicable ?? false,
                    backDateEntryAllowed: res?.rdata?.backDateEntryAllowed ?? false,
                    customerInfoRequiredCashBill:
                        res?.rdata?.customerInfoRequiredCashBill ?? false,
                    formulaList: res?.rdata?.formulaList ?? [],
                    json: res?.rdata?.json ?? {},
                };

                const initialFlowDetail =
                    (res?.rdata?.responseDtoList ?? [])
                        .map(entry => ({
                            id: entry?.id ?? '',
                            bookFlowMastId: entry?.bookFlowMastId ?? '',
                            active: entry?.active ?? false,
                            required: entry?.required ?? false,
                            stepName: entry?.stepName ?? '',
                            qcAllowed: res?.rdata?.bookId ? entry?.qcAllowed ?? false : false,
                            qcApplicable: entry?.qcApplicable ?? false,
                            stepOrder: entry?.stepOrder ?? 0,
                            agentSelection: entry?.agentSelection ?? false,
                            defaultPayMode: entry?.defaultPayMode ?? '',
                            empSelection: entry?.empSelection ?? false,
                            locGdownAllowed: entry?.locGdownAllowed ?? false,
                            serialNoMode: entry?.serialNoMode ?? '',
                            serialNoPrefix: entry?.serialNoPrefix ?? '',
                            termConditions: entry?.termConditions ?? '',
                            bookMasterId: entry?.bookMasterId ?? '',
                            bookTypeMasterId: entry?.bookTypeMasterId ?? '',
                            cashLedgerId: entry?.cashLedgerId ?? '',
                            emailTemplateId: null,
                            smsTemplateId: null,
                            whatsappTempId: null,
                            stepCode: entry?.stepCode ?? '',
                        }))
                        .sort((a, b) => a.stepOrder - b.stepOrder);

                setFormData(prev => ({
                    ...prev,
                    ...mappedData,
                    flowDetailRequestDtoList: initialFlowDetail,
                }));

                setBranchFormData(res?.rdata?.json);
                // Find the selected book type and check its billingImpact
                if (res.rdata.bookTypeId) {
                    const selectedBookType = bookTypeValue.find((bookType: any) => bookType.displayValue === res.rdata.bookTypeId);
                    const hasBillingImpact = selectedBookType ? selectedBookType.billingImpact : false;
                    setSelectedBookTypeBillingImpact(hasBillingImpact);
                }
                // Build dynamic sections
                const dynamicSections = initialFlowDetail.map(f => ({
                    id: f.stepName.replace(/\s+/g, ''),
                    title: f.stepName,
                }));

                // ❗ Overwrite previous state (avoid duplicates)
                setFormSections([
                    ...baseSections,
                    ...dynamicSections
                ]);
                initialFormDataLoaded.current = mappedData;

            }
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    const getPdfFormateDDLApi = async (code: string) => {
        if (!code) return; // Don't make the API call if code is empty

        try {
            const response = await axiosInstance.get(
                `${endpoints.pdfFormate.getPdfFormate}?code=${code}`
            );
            const res = response.data;
            if (res.rcode === 200 && res.rdata) {
                setPdfFormateData(res.rdata);
            }
        } catch (error) {
            console.error("Error fetching PDF format data:", error);
        }
    };

    const getAllFormulaDDLApi = async () => {
        try {
            const response = await axiosInstance.get(
                `${endpoints.formulaApis.getAllFormula}?isActive=true`
            );
            const res = response.data;
            if (res.rcode === 200 && res.rdata) {
                setFormulas(res.rdata);
            }
        } catch (error) {
            console.error("Error fetching PDF format data:", error);
        }
    };


    const getledgerDDLApi = async () => {
        try {
            const response = await axiosInstance.get(
                `${endpoints.ledgerddl.getledgerddl}?includeInactive=true&ledgerHeadId=${ledgerHeadId}`
            );
            const res = response.data;
            if (res.rcode === 200 && res.rdata) {
                setLedgerDDLData(res.rdata);
            }
        } catch (error) {
            console.error("Error fetching PDF format data:", error);
        }
    };

    const getSmsTempleteDDL = async () => {
        try {
            const response = await axiosInstance.get(
                `${endpoints.template.smsTemplate}?eventId=${1}`
            );
            const res = response.data;
            if (res.rcode === 200 && res.rdata) {
                setSmsTemplate(res.rdata);
            }
        } catch (error) {
            console.error("Error fetching PDF format data:", error);
        }
    };


    const getEmailTempleteDDL = async () => {
        try {
            const response = await axiosInstance.get(
                `${endpoints.template.emailTemplate}?eventId=${1}`
            );
            const res = response.data;
            if (res.rcode === 200 && res.rdata) {
                setEmailTemplate(res.rdata);
            }
        } catch (error) {
            console.error("Error fetching PDF format data:", error);
        }
    };

    // Validation patterns for specific fields
    const validationPatterns: Record<string, { pattern: RegExp; message: string }> = {
        // Book Settings specific validation patterns
        openingBalance: {
            pattern: /^\d*\.?\d*$/,
            message: BOOKS_STRINGS.OPENING_BALANCE_MUST_BE,
        },
        srInvoiceNoPrefix: {
            pattern: /^[a-zA-Z0-9\s-]*$/,
            message: BOOKS_STRINGS.INVOICE_NO_PREFIX_MUST_CONTAIN,
        },
    };

    const validateField = (name: string, value: any): string | undefined => {
        // Required field validation
        switch (name) {
            case "bookName":
                if (!value || value.trim() === "") {
                    return BOOKS_STRINGS.BOOK_NAME_IS_REQUIRED;
                } else if (value.length < 3) return BOOKS_STRINGS.BOOK_NAME_MIN_LENGTH;
                else if (value.length > 50) return BOOKS_STRINGS.BOOK_NAME_MAX_LENGTH;
                else if (!/^[a-zA-Z0-9\s]{3,50}$/.test(value)) return BOOKS_STRINGS.BOOK_NAME_VALIDATE;
                break;
            case "ledgerAccountCode":
                // Only required if billingImpact is true
                if (selectedBookTypeBillingImpact && (!value || value.trim() === "")) {
                    return BOOKS_STRINGS.LEDGER_ACCOUNT_CODE_IS_REQUIRED;
                } else if (selectedBookTypeBillingImpact && (value.length < 1)) return BOOKS_STRINGS.LEDGER_ACCOUNT_CODE_MIN_LENGTH;
                else if (selectedBookTypeBillingImpact && (value.length > 20)) return BOOKS_STRINGS.LEDGER_ACCOUNT_CODE_MAX_LENGTH;
                else if (selectedBookTypeBillingImpact && (!/^[a-zA-Z0-9.,_\-\s]+$/.test(value))) return BOOKS_STRINGS.LEDGER_ACCOUNT_CODE_VALIDATE;
                break;
            case "openingBalance":
                // Only required if billingImpact is true
                if (selectedBookTypeBillingImpact && (!value || value === "")) {
                    return BOOKS_STRINGS.OPENING_BALANCE_IS_REQUIRED;
                } else if (selectedBookTypeBillingImpact && (!/^\d{1,13}(\.\d{1,2})?$/.test(value))) return BOOKS_STRINGS.OpeningBalance_Invalid;
                break;
            case "openingBalanceType":
                // Only required if billingImpact is true
                if (selectedBookTypeBillingImpact && (!value || value.trim() === "")) {
                    return BOOKS_STRINGS.OPENING_BALANCE_TYPE_IS_REQUIRED;
                }
                break;

            case "bookTypeId":
                if (!value || value.trim() === "") {
                    return BOOKS_STRINGS.BOOK_TYPE_IS_REQUIRED;
                }
                break;
            case "serialNoPrefix":
                if (!value || value.trim() === "") {
                    return BOOKS_STRINGS.INVOICE_NO_PREFIX_IS_REQUIRED;
                }
                break;
            case "serialNoMode":
                if (!value || value.trim() === "") {
                    return BOOKS_STRINGS.INVOICE_NO_MODE_IS_REQUIRED;
                }
                break;
            case "rateType":
                if (!value || value.trim() === "") {
                    return BOOKS_STRINGS.RATE_IS_REQUIRED;
                }
                break;
            case "rateSource":
                if (!value || value.trim() === "") {
                    return BOOKS_STRINGS.RATE_SOURCE_IS_REQUIRED;
                }
                break;
            case "defaultPayMode":
                if (!value || value.trim() === "") {
                    return BOOKS_STRINGS.DEFAULT_PAYMENT_MODE_IS_REQUIRED;
                }
                break;
            case "invoiceFormatId":
                if (!value || value.trim() === "") {
                    return BOOKS_STRINGS.INVOICE_FORMAT_IS_REQUIRED;
                }
                break;
            case "rulesRegulations":
                if (/["]/.test(value)) {
                    return BOOKS_STRINGS.PLEASE_ENTER_VALID_DESCRIPTION;
                }
                break;
        }

        // Pattern validation
        if (validationPatterns[name] && typeof value === "string") {
            if (value && !validationPatterns[name].pattern.test(value)) {
                return validationPatterns[name].message;
            }
        }

        return undefined;
    };

    const isFormValid = useMemo(() => {
        let requiredFields = [
            "bookName",
            "bookTypeId",
            "invoiceFormatId",
            "rateType",
            "rateSource",
        ];

        if (selectedBookTypeBillingImpact) {
            requiredFields.push(
                "ledgerAccountCode",
                "openBalance",
                "openBalanceType"
            );
        }

        const newErrors: any = {};

        // --------------------------
        // 🔥 1. VALIDATE MAIN FIELDS
        // --------------------------
        requiredFields.forEach((field) => {
            const value = field.includes(".")
                ? field.split(".").reduce((obj, key) => obj?.[key], formData as any)
                : formData[field as keyof FormData];

            const error = validateField(field, value);
            if (error) newErrors[field] = error;
        });

        // ----------------------------------------------------
        // 🔥 2. VALIDATE FLOW-DETAIL REQUIRED FIELDS (dynamic)
        // ----------------------------------------------------
        formData.flowDetailRequestDtoList.forEach((entry, index) => {
            if (entry.required) {
                const flowRequiredFields = [
                    "serialNoPrefix",
                    "serialNoMode",
                    "defaultPayMode",
                    "agentSelection",
                    "empSelection",
                    "locGdownAllowed",
                ];

                flowRequiredFields.forEach((field) => {
                    const value = entry[field as keyof FlowDetail];

                    const error = validateField(
                        `flowDetailRequestDtoList.${index}.${field}`,
                        value
                    );

                    if (error) {
                        if (!newErrors.flowDetailRequestDtoList) {
                            newErrors.flowDetailRequestDtoList = [];
                        }
                        if (!newErrors.flowDetailRequestDtoList[index]) {
                            newErrors.flowDetailRequestDtoList[index] = {};
                        }

                        newErrors.flowDetailRequestDtoList[index][field] = error;
                    }
                });
            }
        });

        // -------------------------------------------------
        // 🔥 3. UPDATE ONLY TOUCHED ERRORS FOR UI DISPLAY
        // -------------------------------------------------
        const touchedErrors: any = {};

        Object.keys(newErrors).forEach((key) => {
            if (key === "flowDetailRequestDtoList") {
                touchedErrors.flowDetailRequestDtoList = [];

                newErrors.flowDetailRequestDtoList.forEach((rowErr: any, i: number) => {
                    if (!rowErr) return;

                    Object.keys(rowErr).forEach((field) => {
                        if (
                            touched.flowDetailRequestDtoList?.[i]?.[field]
                        ) {
                            if (!touchedErrors.flowDetailRequestDtoList[i]) {
                                touchedErrors.flowDetailRequestDtoList[i] = {};
                            }
                            touchedErrors.flowDetailRequestDtoList[i][field] =
                                rowErr[field];
                        }
                    });
                });
            } else {
                if (touched[key]) touchedErrors[key] = newErrors[key];
            }
        });

        setErrors(touchedErrors);

        // -------------------------------------------------
        // 🔥 4. CHECK IF ALL REQUIRED FIELDS ARE FILLED
        // -------------------------------------------------

        const mainFieldsFilled = requiredFields.every((field) => {
            const value = field.includes(".")
                ? field.split(".").reduce((obj, key) => obj?.[key], formData as any)
                : formData[field as keyof FormData];

            return value !== "" && value !== null && value !== undefined;
        });

        const flowFieldsFilled = formData.flowDetailRequestDtoList.every(
            (entry, index) => {
                if (!entry.required) return true;

                const flowRequiredFields = [
                    "serialNoPrefix",
                    "serialNoMode",
                    "defaultPayMode",
                    "agentSelection",
                    "empSelection",
                    "locGdownAllowed",
                ];

                return flowRequiredFields.every((field) => {
                    const value = entry[field as keyof FlowDetail];
                    return value !== "" && value !== null && value !== undefined;
                });
            }
        );

        const noErrors = Object.values(newErrors).length === 0;

        return mainFieldsFilled && flowFieldsFilled && noErrors;
    }, [formData, touched, selectedBookTypeBillingImpact]);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> | {
            target: { name: string; value: any }
        }
    ) => {
        const { name, value } = e.target;

        // Mark field as touched
        setTouched((prev) => ({ ...prev, [name]: true }));

        if (name.includes(".")) {
        } else {
            // Special handling for bookTypeId changes
            if (name === "bookTypeId") {
                const isSpecial = specialBookTypes.includes(value);

                // Find the selected book type and check its billingImpact
                const selectedBookType = bookTypeValue.find((bookType: any) => bookType.displayValue === value);
                const hasBillingImpact = selectedBookType ? selectedBookType.billingImpact : false;

                // Update the billingImpact state
                setSelectedBookTypeBillingImpact(hasBillingImpact);

                // Update formData with the new value and set serialNoMode to YEARLY if special book type
                setFormData((prev) => ({
                    ...prev,
                    [name]: value,
                    // If it's a special book type, set serialNoMode to YEARLY
                    ...(isSpecial && { serialNoMode: InvoiceModeType.YEARLY })
                }));

                // No need to call getPdfFormateDDLApi here as it will be called by the useEffect hook
            } else {
                setFormData((prev) => ({ ...prev, [name]: value }));
            }

            if (touched[name]) {
                setErrors((prev) => ({
                    ...prev,
                    [name]: validateField(name, value),
                }));
            }
        }
    };


    const handleSubmit = async (e: React.FormEvent, isDraft: boolean = false) => {
        e.preventDefault();
        const newErrors: Partial<Record<string, string>> = {};
        setErrors(newErrors);

        // Check if there are any validation errors
        if (!isDraft && Object.values(newErrors).some((error) => error)) {
            // Set validation message
            setValidationMessage(BOOKS_STRINGS.PLEASE_FILL_ALL_REQUIRED_FIELD);
            // Scroll to the first field with an error
            // scrollToFirstError(newErrors);
            return;
        }

        // Clear validation message if validation passes
        setValidationMessage(null);

        const submitData = new FormData();
        // Book Settings specific fields
        submitData.append("bookId", formData.bookId);
        submitData.append("bookName", formData.bookName);
        submitData.append("bookTypeId", formData.bookTypeId);
        submitData.append("ledgerAccountCode", formData.ledgerAccountCode);
        submitData.append("openingBalance", formData.openBalance);
        submitData.append("openingBalanceType", formData.openBalanceType);
        submitData.append("printFormatId", formData.invoiceFormatId);
        submitData.append("rateType", formData.rateType);
        submitData.append("negativeStkAllowed", formData.NegativeStkAllowed);
        submitData.append("description", formData.rulesRegulations);
        submitData.append("rateSource", formData.rateSource);
        submitData.append("projectSelection", formData.projectSelection);
        submitData.append("favourite", 'false');
        submitData.append("tdsApplicable", formData.tdsApplicable);
        submitData.append("backDateEntryAllowed", formData.backDateEntryAllowed);

        // Append formulaList values as a JSON string since it's an array
        submitData.append("formulaList", JSON.stringify(formData.formulaList));

        submitData.append("flowDetailRequestDtoList", JSON.stringify(formData.flowDetailRequestDtoList));
        if (branchFormData) {
            submitData.append("json", JSON.stringify(branchFormData));
        }

        try {
            // Create a plain object with all form fields
            const submitDataObject = Object.fromEntries(submitData);

            // Parse the stringified dynamiJson back to an object
            if (submitDataObject.json) {
                submitDataObject.json = JSON.parse(submitDataObject.json);
            }

            // Parse the stringified formulaList back to an array if it exists
            if (submitDataObject.formulaList) {
                submitDataObject.formulaList = JSON.parse(submitDataObject.formulaList);
            }
            if (submitDataObject.flowDetailRequestDtoList) {
                submitDataObject.flowDetailRequestDtoList = JSON.parse(submitDataObject.flowDetailRequestDtoList);
            }

            // Log the updated schema when Save and Continue is clicked

            const response = await axiosInstance.post(endpoints.bookSetting.addBook, submitDataObject);
            const res = response.data;
            if (res.rcode === 200) {
                setSubmitResponseData(submitDataObject);
                setIsSubmitDone(true);
            }
        } catch (error) {
            console.error("Error saving product:", error);
        }
    };

    const handleUpdateSchema = (updatedSchema: FormSchema) => {
        setBranchFormData(updatedSchema);
    };

    // Update selectedBookTypeBillingImpact when bookTypeValue or formData.bookTypeId changes
    useEffect(() => {
        if (formData.bookTypeId && bookTypeValue.length > 0) {
            const selectedBookType = bookTypeValue.find((bookType: any) => bookType.displayValue === formData.bookTypeId);
            const hasBillingImpact = selectedBookType ? selectedBookType.billingImpact : false;
            setSelectedBookTypeBillingImpact(hasBillingImpact);
        }
    }, [bookTypeValue, formData.bookTypeId]);

    const getBookTypeListApi = async () => {
        try {
            const response = await axiosInstance.get(endpoints.bookSetting.getAllBookTypes);
            const res = response.data;
            if (res.rcode === 200) {
                if (response?.data?.rdata) {
                    setBookTypeValue(response?.data?.rdata);
                }
            }
        } catch (error) {
        }
    };

    const getBookFlowListApi = async () => {
        try {
            const response = await axiosInstance.get(`${endpoints.bookSetting.subFlowDDl}?bookTypeMasterId=${formData.bookTypeId}`);
            const res = response.data;

            if (res.rcode === 200 && res?.rdata) {

                const initialFlowDetail = res.rdata
                    .map(entry => ({
                        id: entry.id ?? "",
                        bookFlowMastId: entry.bookFlowId,
                        active: entry.active ?? false,
                        required: entry.required ?? false,
                        stepName: entry.stepName ?? '',
                        qcAllowed: bookId ? entry.qcAllowed : false,
                        qcApplicable: entry.qcApplicable,
                        stepOrder: entry.stepOrder ?? 0,
                        agentSelection: false,
                        defaultPayMode: "",
                        empSelection: false,
                        locGdownAllowed: false,
                        serialNoMode: "",
                        serialNoPrefix: "",
                        termConditions: "",
                    }))
                    .sort((a, b) => a.stepOrder - b.stepOrder);

                setFormData(prev => ({
                    ...prev,
                    flowDetailRequestDtoList: initialFlowDetail,
                }));

                // Build dynamic sections
                const dynamicSections = initialFlowDetail.map(f => ({
                    id: f.stepName.replace(/\s+/g, ''),
                    title: f.stepName,
                }));

                // ❗ Overwrite previous state (avoid duplicates)
                setFormSections([
                    ...baseSections,
                    ...dynamicSections
                ]);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const scrollToSection = (stepId: string) => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        setIsManuallyClicked(true);
        setProgrammaticScroll(true);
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
            timeoutRef.current = setTimeout(() => {
                setProgrammaticScroll(false)
            }, 1000);
        }
    };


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
        rootMargin: "-100px 0px -40% 0px",
    });

    


    useEffect(() => {
        if (!isTabletView) {
            window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
        }
    }, [isTabletView]);

    const navigateToDashboard = async () => {
        navigate(`${ROUTES.BOOK_SETTINGS}?mainTab=${tab}`, {
            replace: true,
        });
        setIsSubmitDone(false);
        // navigate(-1);
    };
    const addNewBookSetting = async () => {
        setIsSubmitDone(false);
        window.location.reload();
    };

    const clearFields = async () => {
        setFormData({
            bookId: bookId ? bookId : "",
            bookName: "",
            bookTypeId: "",
            ledgerAccountCode: "",
            openBalance: "",
            openBalanceType: "",
            invoiceFormatId: "",
            defaultPayMode: "",
            cashLedgerId: "",
            serialNoPrefix: "",
            serialNoMode: "",
            rateType: "",
            NegativeStkAllowed: true,
            rulesRegulations: "",
            agentSelection: true,
            empSelection: true,
            rateSource: "",
            projectSelection: true,
            locGdownAllowed: true,
            emailTemplateId: "",
            smsTemplateId: "",
            whatsappTempId: "",
            tdsApplicable: true,
            backDateEntryAllowed: false,
            customerInfoRequiredCashBill: true,
            formulaList: [],
            flowDetailRequestDtoList: [],
            json: jsonSchemaModel
        });
    }

    return (
        <div className={styles.appContainer}>
            <div className={styles.pageContainer}>
                <div className={styles.screenHeaderWrapper}>
                </div>
                <div id="FormContainer" className={styles.formContainer}>
                    <div className={styles.formSidebar}>
                        {formSections.map((section) => (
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
                                {formSections.length - 1 > formSections.indexOf(section) &&
                                    <span className="vertical-form-divider"></span>}
                            </div>
                        ))}
                    </div>


                    <div ref={contentRef} className={`${styles.formContent} ${styles.hideScrollbar}`}>
                        <form onSubmit={(e) => handleSubmit(e, false)}>

                            <div id="step-primaryInformation" className="formSectionAnchor">
                                <div className={styles.formSectionWrapper}>
                                    <h3>Primary Information</h3>
                                    <div className={styles.gridFormSectionBooks}>
                                        <Input
                                            label={BOOKS_STRINGS.BOOK_NAME}
                                            name="bookName"
                                            value={formData.bookName}
                                            onChange={handleChange}
                                            placeholder={BOOKS_STRINGS.ENTER_BOOK_NAME}
                                            required
                                            errorMessage={touched.bookName ? errors.bookName : undefined}
                                            autoFocus={true}
                                            toolTipText={[
                                                "Book Name must be 2-50 characters long",
                                                "Can include letters, numbers, and spaces only."
                                            ]}
                                        />
                                        <SearchableSelectInput
                                            label={BOOKS_STRINGS.BOOK_TYPE}
                                            options={bookTypeValue.map((item) => ({
                                                label: item.displayName,
                                                value: item.displayValue,
                                            }))}
                                            value={formData.bookTypeId}
                                            onChange={(value) =>
                                                handleChange({
                                                    target: { name: "bookTypeId", value },
                                                })
                                            }
                                            placeholder={BOOKS_STRINGS.SELECT_BOOK_TYPE}
                                            required
                                            disabled={!!formData.bookId}
                                            errorMessage={touched.bookTypeId ? errors.bookTypeId : undefined}
                                        />
                                        {selectedBookTypeBillingImpact && (<Input
                                            label={BOOKS_STRINGS.OPENING_BALANCE}
                                            name="openBalance"
                                            type={'number'}
                                            value={formData.openBalance}
                                            onChange={handleChange}
                                            placeholder={BOOKS_STRINGS.ENTER_OPENING_BALANCE}
                                            required={selectedBookTypeBillingImpact}
                                            disabled={isSpecialBookType}
                                            errorMessage={touched.openBalance ? errors.openBalance : undefined}
                                            toolTipText={
                                                [
                                                    BOOKS_STRINGS.OPENING_BALANCE_HELPER_TEXT,
                                                    BOOKS_STRINGS.OPENING_BALANCE_HELPER_TEXT_SECOND,
                                                    BOOKS_STRINGS.OPENING_BALANCE_HELPER_TEXT_Third,
                                                    BOOKS_STRINGS.OPENING_BALANCE_HELPER_TEXT_FOURTH,
                                                    BOOKS_STRINGS.OPENING_BALANCE_HELPER_TEXT_EXAMPLE,
                                                ]
                                            }
                                        />)}
                                        {selectedBookTypeBillingImpact && (<SelectInput
                                            label={BOOKS_STRINGS.OPENING_BALANCE_TYPE}
                                            options={[
                                                { value: BalanceType.DEBIT, label: BalanceType.DEBIT },
                                                { value: BalanceType.CREDIT, label: BalanceType.CREDIT },
                                            ]}
                                            value={formData.openBalanceType}
                                            onChange={(value) =>
                                                handleChange({
                                                    target: { name: "openBalanceType", value },
                                                })
                                            }
                                            placeholder={BOOKS_STRINGS.SELECT_OPENING_BALANCE_TYPE}
                                            required={selectedBookTypeBillingImpact}
                                            disabled={isSpecialBookType}
                                            errorMessage={touched.openBalanceType ? errors.openBalanceType : undefined}
                                            toolTipText={[
                                                BOOKS_STRINGS.OPENING_BALANCE_TYPE_HELPER_TEXT,
                                                BOOKS_STRINGS.OPENING_BALANCE_TYPE_HELPER_TEXT_SECOND,
                                            ]}
                                        />)}
                                        {selectedBookTypeBillingImpact && (<Input
                                            label={BOOKS_STRINGS.LEDGER_ACCOUNT_CODE}
                                            name="ledgerAccountCode"
                                            value={formData.ledgerAccountCode}
                                            onChange={handleChange}
                                            placeholder={BOOKS_STRINGS.ENTER_LEDGER_ACCOUNT_CODE}
                                            required={selectedBookTypeBillingImpact}
                                            disabled={isSpecialBookType || !!formData.bookId}
                                            errorMessage={touched.ledgerAccountCode ? errors.ledgerAccountCode : undefined}
                                            toolTipText={[
                                                BOOKS_STRINGS.LEDGER_ACCOUNT_CODE_HELPER_TEXT,
                                                BOOKS_STRINGS.LEDGER_ACCOUNT_CODE_HELPER_TEXT_SECOND,
                                                BOOKS_STRINGS.MUST_BE_THREE_TO_TWENTY_CHAR,
                                                BOOKS_STRINGS.ONLY_LETTERS_NUMBER,
                                                "Example: LH001",
                                            ]}
                                        />)}
                                        <SearchableSelectInput
                                            label={BOOKS_STRINGS.INVOICE_FORMAT}
                                            options={pdfFormateData.map((item) => ({
                                                label: item.name,
                                                value: item.pdfFormatId,
                                            }))}
                                            required
                                            value={formData.invoiceFormatId}
                                            onChange={(value) =>
                                                handleChange({
                                                    target: { name: "invoiceFormatId", value },
                                                })
                                            }
                                            placeholder={BOOKS_STRINGS.SELECT_INVOICE_FORMAT}
                                            errorMessage={touched.invoiceFormatId ? errors.invoiceFormatId : undefined}
                                        />
                                        <SelectInput
                                            label={BOOKS_STRINGS.RATE}
                                            required
                                            options={[
                                                { value: RateType.WHOLESALE, label: RateType.WHOLESALE },
                                                { value: RateType.RETAIL, label: RateType.RETAIL },
                                            ]}
                                            value={formData.rateType}
                                            onChange={(value) =>
                                                handleChange({
                                                    target: { name: "rateType", value },
                                                })
                                            }
                                            placeholder={BOOKS_STRINGS.SELECT_RATE}
                                            errorMessage={touched.rateType ? errors.rateType : undefined}
                                            toolTipText={[
                                                BOOKS_STRINGS.RATE_HELPER_TEXT,
                                            ]}
                                        />
                                        <SelectInput
                                            label={BOOKS_STRINGS.NEGATIVE_STOCK_ALLOWED}
                                            required
                                            options={[
                                                { value: CommonFlag.YES, label: CommonFlag.YES },
                                                { value: CommonFlag.NO, label: CommonFlag.NO },
                                            ]}
                                            value={formData.NegativeStkAllowed ? CommonFlag.YES : CommonFlag.NO}
                                            onChange={(value) =>
                                                handleChange({
                                                    target: {
                                                        name: "NegativeStkAllowed",
                                                        value: value === CommonFlag.YES
                                                    },
                                                })
                                            }
                                            placeholder={BOOKS_STRINGS.SELECT_NEGATIVE_STOCK_ALLOWED}
                                            errorMessage={touched.NegativeStkAllowed ? errors.NegativeStkAllowed : undefined}
                                        />

                                        <SelectInput
                                            label={BOOKS_STRINGS.RATE_SOURCE}
                                            required
                                            options={[
                                                { value: RateSourceType.MASTER, label: BOOKS_STRINGS.MASTER },
                                                {
                                                    value: RateSourceType.LAST_TRANSACTION,
                                                    label: BOOKS_STRINGS.LAST_TRANSACTION
                                                },
                                                { value: RateSourceType.GROUP_SETUP, label: BOOKS_STRINGS.GROUP_SETUP },
                                            ]}
                                            value={formData.rateSource}
                                            onChange={(value) =>
                                                handleChange({
                                                    target: { name: "rateSource", value },
                                                })
                                            }
                                            placeholder={BOOKS_STRINGS.SELECT_RATE_SOURCE}
                                            errorMessage={touched.rateSource ? errors.rateSource : undefined}
                                            toolTipText={[
                                                BOOKS_STRINGS.RATE_SOURCE_HELPER_TEXT,
                                            ]}
                                        />
                                        <SelectInput
                                            label={BOOKS_STRINGS.PROJECT_SELECTION}
                                            required
                                            options={[
                                                { value: CommonFlag.YES, label: CommonFlag.YES },
                                                { value: CommonFlag.NO, label: CommonFlag.NO },
                                            ]}
                                            value={formData.projectSelection ? CommonFlag.YES : CommonFlag.NO}
                                            onChange={(value) =>
                                                handleChange({
                                                    target: { name: "projectSelection", value: value === CommonFlag.YES },
                                                })
                                            }
                                            placeholder={BOOKS_STRINGS.SELECT_PROJECT_SELECTION}
                                            errorMessage={touched.projectSelection ? errors.projectSelection : undefined}
                                        />
                                        <SelectInput
                                            label={BOOKS_STRINGS.TDS_APPLICABLE}
                                            required
                                            options={[
                                                { value: CommonFlag.YES, label: CommonFlag.YES },
                                                { value: CommonFlag.NO, label: CommonFlag.NO },
                                            ]}
                                            value={formData.tdsApplicable ? CommonFlag.YES : CommonFlag.NO}
                                            onChange={(value) =>
                                                handleChange({
                                                    target: { name: "tdsApplicable", value: value === CommonFlag.YES },
                                                })
                                            }
                                            placeholder={BOOKS_STRINGS.SELECTED_TDS_APPLICABLE}
                                            errorMessage={touched.tdsApplicable ? errors.tdsApplicable : undefined}
                                            toolTipText={[
                                                BOOKS_STRINGS.TDS_APPLICABLE_HELPER_TEXT,
                                                BOOKS_STRINGS.TDS_APPLICABLE_HELPER_TEXT_SECOND,
                                            ]}
                                        />
                                        <SelectInput
                                            label={BOOKS_STRINGS.BACK_DATE_ENTRY_ALLOWED}
                                            required
                                            options={[
                                                { value: CommonFlag.YES, label: CommonFlag.YES },
                                                { value: CommonFlag.NO, label: CommonFlag.NO },
                                            ]}
                                            value={formData.backDateEntryAllowed ? CommonFlag.YES : CommonFlag.NO}
                                            onChange={(value) =>
                                                handleChange({
                                                    target: {
                                                        name: "backDateEntryAllowed",
                                                        value: value === CommonFlag.YES
                                                    },
                                                })
                                            }
                                            placeholder={BOOKS_STRINGS.SELECT_BACK_DATE_ENTRY_ALLOWED}
                                            errorMessage={touched.backDateEntryAllowed ? errors.backDateEntryAllowed : undefined}
                                        />
                                        <SearchableMultiSelectInput
                                            label={BOOKS_STRINGS.FORMULA}
                                            options={formulas.map((item) => ({
                                                label: item.displayName,
                                                value: item.displayValue,
                                            }))}
                                            value={formData.formulaList}
                                            onChange={(value) =>
                                                handleChange({
                                                    target: { name: "formulaList", value },
                                                })
                                            }
                                            placeholder={BOOKS_STRINGS.SELECT_FORMULA}
                                            errorMessage={touched.formulaList ? errors.formulaList : undefined}
                                        />
                                        <div style={{ gridColumn: "span 2" }}>
                                            <TextArea
                                                label={BOOKS_STRINGS.DESCRIPTION}
                                                name="rulesRegulations"
                                                value={formData.rulesRegulations}
                                                onChange={handleChange}
                                                placeholder={BOOKS_STRINGS.ENTER_DESCRIPTION}
                                                errorMessage={touched.rulesRegulations ? errors.rulesRegulations : undefined}
                                                rows={4}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div id="step-additionalInfo" className="formSectionAnchor">
                                <BookSettingsDesignerForm
                                    schema={branchFormData}
                                    onUpdateSchema={handleUpdateSchema}
                                    screenName=""
                                />
                            </div>
                            <div >
                                {formData.flowDetailRequestDtoList.map((entry, index) => (
                                    <div
                                        key={index}
                                        id={`step-${entry.stepName.replace(/\s+/g, '')}`}
                                        className="formSectionAnchor"
                                        style={{ marginBottom: '24px' }}
                                    >
                                        <div className={styles.formSectionWrapperBookFlow}>
                                            <h3>{entry?.stepName ?? "-"}</h3>
                                            <div className={styles.gridFormSectionBooks}>
                                                <CheckboxButton
                                                    value="1"
                                                    name={`isActive-${index}`}
                                                    label="Active"
                                                    checked={entry?.active ?? false}
                                                    onChange={handleCheckboxChange(index, "active")}
                                                />

                                                <CheckboxButton
                                                    value="1"
                                                    name={`isRequired-${index}`}
                                                    label="Required"
                                                    checked={entry?.required ?? false}
                                                    onChange={handleCheckboxChange(index, "required")}
                                                />

                                                <CheckboxButton
                                                    value="1"
                                                    name={`isQcAllowed-${index}`}
                                                    label="Qc Allowed"
                                                    checked={entry?.qcAllowed ?? false}
                                                    disabled={entry.qcApplicable === false}
                                                    onChange={handleCheckboxChange(index, "qcAllowed")}
                                                />
                                                <SelectInput
                                                    label={BOOKS_STRINGS.DEFAULT_PAYMENT_MODE}
                                                    required={entry.required}          // <-- dynamic
                                                    options={[
                                                        { value: PaymentTypes.PARTY, label: PaymentTypes.PARTY },
                                                        { value: PaymentTypes.BANK, label: PaymentTypes.BANK },
                                                        { value: PaymentTypes.CASH, label: PaymentTypes.CASH },
                                                    ]}
                                                    value={entry.defaultPayMode}
                                                    onChange={(value) =>
                                                        updateFlowDetailField(index, "defaultPayMode", value)
                                                    }
                                                    placeholder={BOOKS_STRINGS.SELECT_DEFAULT_PAYMENT_MODE}
                                                    errorMessage={
                                                        touched.flowDetailRequestDtoList?.[index]?.defaultPayMode
                                                            ? errors.flowDetailRequestDtoList?.[index]?.defaultPayMode
                                                            : undefined
                                                    }
                                                    toolTipText={[BOOKS_STRINGS.DEFAULT_PAYMENT_MODE_HELPER_TEXT]}
                                                />

                                                <SearchableSelectInput
                                                    label={BOOKS_STRINGS.DEFAULT_CASHBOOK}
                                                    options={ledgerDDLData.map((item) => ({
                                                        label: item.accountName,
                                                        value: item.ledgerAccountId,
                                                    }))}
                                                    value={entry.cashLedgerId}
                                                    onChange={(value) => updateFlowDetailField(index, "cashLedgerId", value)}
                                                    placeholder={BOOKS_STRINGS.SELECT_DEFAULT_CASHBOOK}
                                                    required={
                                                        selectedBookTypeBillingImpact && entry.defaultPayMode === PaymentTypes.CASH
                                                    }
                                                    disabled={entry.defaultPayMode !== PaymentTypes.CASH}
                                                    errorMessage={
                                                        touched.flowDetailRequestDtoList?.[index]?.cashLedgerId
                                                            ? errors.flowDetailRequestDtoList?.[index]?.cashLedgerId
                                                            : undefined
                                                    }
                                                    toolTipText={[
                                                        BOOKS_STRINGS.DEFAULT_CASHBOOK_HELPER_TEXT,
                                                        BOOKS_STRINGS.DEFAULT_CASHBOOK_HELPER_TEXT_SECOND,
                                                    ]}
                                                />

                                                <Input
                                                    label={BOOKS_STRINGS.INVOICE_NO_PREFIX}
                                                    required={entry.required}          // <-- dynamic
                                                    value={entry.serialNoPrefix}
                                                    onChange={(value) => updateFlowDetailField(index, "serialNoPrefix", value.target.value)}
                                                    placeholder={BOOKS_STRINGS.SELECT_INVOICE_NO_PREFIX}
                                                    errorMessage={
                                                        touched.flowDetailRequestDtoList?.[index]?.serialNoPrefix
                                                            ? errors.flowDetailRequestDtoList?.[index]?.serialNoPrefix
                                                            : undefined
                                                    }
                                                    toolTipText={[
                                                        BOOKS_STRINGS.INVOICE_NO_PREFIX_HELPER_TEXT,
                                                        BOOKS_STRINGS.INVOICE_NO_PREFIX_HELPER_TEXT_SECOND,
                                                        "Contain only letters, numbers, spaces, and hyphens.",
                                                    ]}
                                                />

                                                <SelectInput
                                                    label={BOOKS_STRINGS.INVOICE_NO_MODE}
                                                    required={entry.required}          // <-- dynamic
                                                    options={[
                                                        { value: InvoiceModeType.YEARLY, label: InvoiceModeType.YEARLY },
                                                        {
                                                            value: InvoiceModeType.MONTHLY,
                                                            label: InvoiceModeType.MONTHLY
                                                        },
                                                        { value: InvoiceModeType.DAILY, label: InvoiceModeType.DAILY },
                                                    ]}
                                                    value={entry.serialNoMode}
                                                    onChange={(value) => updateFlowDetailField(index, "serialNoMode", value)}
                                                    placeholder={BOOKS_STRINGS.SELECT_INVOICE_NO_MODE}
                                                    disabled={isSpecialBookType}
                                                    errorMessage={
                                                        touched.flowDetailRequestDtoList?.[index]?.serialNoMode
                                                            ? errors.flowDetailRequestDtoList?.[index]?.serialNoMode
                                                            : undefined
                                                    }
                                                    toolTipText={[BOOKS_STRINGS.INVOICE_NO_MODE_HELPER_TEXT]}
                                                />

                                                <SelectInput
                                                    label={BOOKS_STRINGS.AGENT_SELECTION}
                                                    required={entry.required}          // <-- dynamic
                                                    options={[
                                                        { value: CommonFlag.YES, label: CommonFlag.YES },
                                                        { value: CommonFlag.NO, label: CommonFlag.NO },
                                                    ]}
                                                    value={entry.agentSelection ? CommonFlag.YES : CommonFlag.NO}
                                                    onChange={(value) => updateFlowDetailField(index, "agentSelection", value === CommonFlag.YES)}
                                                    placeholder={BOOKS_STRINGS.SELECT_AGENT_SELECTION}
                                                    errorMessage={
                                                        touched.flowDetailRequestDtoList?.[index]?.agentSelection
                                                            ? errors.flowDetailRequestDtoList?.[index]?.agentSelection
                                                            : undefined
                                                    }
                                                />

                                                <SelectInput
                                                    label={BOOKS_STRINGS.EMPLOYEE_SELECTION}
                                                    required={entry.required}          // <-- dynamic
                                                    options={[
                                                        { value: CommonFlag.YES, label: CommonFlag.YES },
                                                        { value: CommonFlag.NO, label: CommonFlag.NO },
                                                    ]}
                                                    value={entry.empSelection ? CommonFlag.YES : CommonFlag.NO}
                                                    onChange={(value) => updateFlowDetailField(index, "empSelection", value === CommonFlag.YES)}
                                                    placeholder={BOOKS_STRINGS.SELECT_EMPLOYEE_SELECTION}
                                                    errorMessage={
                                                        touched.flowDetailRequestDtoList?.[index]?.empSelection
                                                            ? errors.flowDetailRequestDtoList?.[index]?.empSelection
                                                            : undefined
                                                    }
                                                />

                                                <SelectInput
                                                    label={BOOKS_STRINGS.LOCATION_OR_GO_DOWN_SELECTION}
                                                    required={entry.required}          // <-- dynamic
                                                    options={[
                                                        { value: CommonFlag.YES, label: CommonFlag.YES },
                                                        { value: CommonFlag.NO, label: CommonFlag.NO },
                                                    ]}
                                                    value={entry.locGdownAllowed ? CommonFlag.YES : CommonFlag.NO}
                                                    onChange={(value) => updateFlowDetailField(index, "locGdownAllowed", value === CommonFlag.YES)}
                                                    placeholder={BOOKS_STRINGS.SELECT_LOCATION_OR_GO_DOWN_SELECTION}
                                                    errorMessage={
                                                        touched.flowDetailRequestDtoList?.[index]?.locGdownAllowed
                                                            ? errors.flowDetailRequestDtoList?.[index]?.locGdownAllowed
                                                            : undefined
                                                    }
                                                />

                                                <SelectInput
                                                    label={BOOKS_STRINGS.EMAIL_NOTIFICATION_TEMPLATE}
                                                    options={[]}
                                                    value={entry.emailTemplateId}
                                                    onChange={(value) => updateFlowDetailField(index, "emailTemplateId", value)}
                                                    placeholder={BOOKS_STRINGS.SELECT_EMAIL_NOTIFICATION_TEMPLATE}
                                                    errorMessage={
                                                        touched.flowDetailRequestDtoList?.[index]?.emailTemplateId
                                                            ? errors.flowDetailRequestDtoList?.[index]?.emailTemplateId
                                                            : undefined
                                                    }
                                                />

                                                <SelectInput
                                                    label={BOOKS_STRINGS.SMS_NOTIFICATION_TEMPLATE}
                                                    options={[]}
                                                    value={entry.smsTemplateId}
                                                    onChange={(value) => updateFlowDetailField(index, "smsTemplateId", value)}
                                                    placeholder={BOOKS_STRINGS.SELECT_SMS_NOTIFICATION_TEMPLATE}
                                                    errorMessage={
                                                        touched.flowDetailRequestDtoList?.[index]?.smsTemplateId
                                                            ? errors.flowDetailRequestDtoList?.[index]?.smsTemplateId
                                                            : undefined
                                                    }
                                                />
                                                <div style={{ gridColumn: "span 3" }}>
                                                    <TextArea
                                                        label={BOOKS_STRINGS.TERMS_AND_CONDITION}
                                                        value={entry?.termConditions}
                                                        onChange={(value) => updateFlowDetailField(index, "termConditions", value.target.value)}
                                                        placeholder={BOOKS_STRINGS.ENTER_TERMS_AND_CONDITION}
                                                        errorMessage={touched.termConditions ? errors.termConditions : undefined}
                                                        rows={4}
                                                    />
                                                </div>

                                            </div>
                                        </div>
                                    </div>
                                ))}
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
                                    {BOOKS_STRINGS.RESET_FIELDS}
                                </Button>
                                <Button type="button" variant="secondary" onClick={clearFields}>
                                    Clear Fields
                                </Button>
                                <Button type="submit" variant="primary" disabled={!isFormValid}>
                                    {BOOKS_STRINGS.SAVE_AND_CONTINUE}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
                <BookSettingsSuccessPopup
                    title={BOOKS_STRINGS.BOOK_SETTINGS_ADDED_MSG}
                    desc={BOOKS_STRINGS.BOOK_SETTINGS_ADDED_MSG_DESC}
                    onGoHome={navigateToDashboard}
                    isActive={isSubmitDone}
                    data={submitResponseData}
                    onAddNew={addNewBookSetting}
                />
                {UnsavedChangesPopup}
            </div>
        </div>
    );
};

export default BookSettingsForm;
