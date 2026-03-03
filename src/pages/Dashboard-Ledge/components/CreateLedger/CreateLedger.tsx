"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./CreateLedger.module.css";
import Input from "../../../../shared/components/Inputs/Input/Input";
import Button from "../../../../shared/components/Buttons/Button";
import TextArea from "../../../../shared/components/Inputs/TextArea/TextArea";
import SelectInput from "../../../../shared/components/Inputs/SelectInput/SelectInput";
import { useNavigate, useSearchParams } from "react-router-dom";
import axiosInstance, { endpoints } from "../../../../utils/axios";
import { AddCircular, Delete } from "../../../../shared/utilities/assets/shared.assets";
import ScreenHeader from "../../../../shared/components/ScreenHeader/ScreenHeader";
import { lockScroll, unlockScroll } from "../../../../shared/utilities/functions/scrollLock";
import { useIsTabletView } from "../../../../shared/utilities/hooks/useIsTabletView";
import { useManualScrollDetection } from "../../../../shared/utilities/hooks/useManualScrollDetection";
import { useKeyboardFocusNavigation } from "../../../../shared/utilities/functions/useKeyboardFocusNavigation";
import { useScrollObserver } from "../../../../shared/utilities/hooks/useScrollObserver";
import { STRINGS } from "../../../../core/utilities/constants/strings.tsx";
import { useBreadcrumb } from "../../../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";
import { TabName } from "../../../../core/utilities/enums/core.enum.ts";
import LedgerCreateSuccessPopup from "../Popups/LedgerCreateSuccessPopup/LedgerCreateSuccessPopup.tsx";
import { deepEqual } from "../../../../shared/utilities/functions/deepEqual.ts";
import { useUnsavedChanges } from "../../../../shared/utilities/hooks/useUnsavedChanges.tsx";
import { focusField } from "../../../../shared/utilities/functions/focusFields.ts";
import { LEDGER_FORM_STRINGS } from "../../constants/strings.tsx";

interface IBankDetail {
    id: string;
    bankName: string;
    accountNumber: string;
    accountType: string;
    ifscCode: string;
    micrCode: string;
    accountCategory: string;
}

interface ILedgerAccount {
    ledgerAccountId?: number | null;
    accountName: string;
    accountCode: string;
    accountType: string;
    ledgerHeadId: string;
    openingBalance: number | null;
    panNumber: string;
    gstNumber: string;
    description: string;
    bankDetails: IBankDetail[];
    openingBalanceType: string;
}

interface IBankDetailErrors {
    bankName?: string;
    accountNumber?: string;
    ifscCode?: string;
    micrCode?: string;
}

const ValidationMessages = {
    AccountName_Required: "An account name is required to proceed.",
    AccountName_MinLength: "Account name must be at least 2 characters.",
    AccountName_MaxLength: "Account name cannot exceed 50 characters.",
    AccountName_Unique: "An account name must be unique.",
    AccountName_Invalid: "Please enter a valid account name.",
    AccountCode_Required: "An account code is required to proceed.",
    AccountCode_MinLength: "Account code must be at least 2 characters.",
    AccountCode_MaxLength: "Account code cannot exceed 50 characters.",
    AccountCode_Invalid: "Please enter a valid account code.",
    AccountCode_Unique: "This code has already been used to create another account. Please use a different code.",
    AccountType_Required: "An account type is required to proceed.",
    LedgerHeadId_Required: "A ledger head is required to proceed.",
    OpeningBalance_Required: "An opening balance is required to proceed.",
    OpeningBalance_Invalid: "An opening balance must be a number with up to 13 digits before and 2 digits after the decimal point.",
    BankName_Invalid: "Bank name must be at least 3 characters.",
    AccountNumber_Invalid: "An account number must be 9-18 digits.",
    IFSCCode_Invalid: "IFSC code must be 11 characters (e.g., ABCD0123456).",
    MICRCode_Invalid: "MICR code must be 9 digits.",
    PanNumber_Required: "A PAN number is required to proceed.",
    PanNumber_Invalid: "Please enter a valid PAN number (e.g., ABCDE1234F).",
    PanNumber_Length: "PAN number must be 10 characters.",
    GstNumber_Required: "GST number is required to proceed.",
    GstNumber_Invalid: "GST number must be 15 characters (e.g., 22ABCDE1234F1Z2).",
    GSTNumber_Length: "GST number must be 15 characters.",
    Description_Invalid: "Please enter a valid description"
};

const initialFormData: ILedgerAccount = {
    ledgerAccountId: null,
    accountName: "",
    accountCode: "",
    accountType: "",
    ledgerHeadId: "",
    openingBalance: null,
    panNumber: "",
    gstNumber: "",
    description: "",
    bankDetails: [
        {
            id: "",
            bankName: "",
            accountNumber: "",
            accountType: "",
            ifscCode: "",
            micrCode: "",
            accountCategory: "",
        },
    ],
    openingBalanceType: "",
};

const accountTypeOptions = [
    { label: "Receivable", value: "RECEIVABLE" },
    { label: "Payable", value: "PAYABLE" },
    { label: "Receivable and Payable", value: "RECEIVABLE_AND_PAYABLE" },
    { label: "Asset", value: "ASSET" },
    { label: "Liability", value: "LIABILITY" },
    { label: "Income", value: "INCOME" },
    { label: "Expense", value: "EXPENSE" },
    { label: "Equity", value: "EQUITY" },
];

const bankAccountTypeOptions = [
    { label: "Savings", value: "SAVINGS" },
    { label: "Current", value: "CURRENT" },
    { label: "Fixed Deposit", value: "FIXED_DEPOSIT" },
];

const accountCategoryOptions = [
    { label: "Primary", value: "PRIMARY" },
    { label: "Secondary", value: "SECONDARY" },
    { label: "Corporate", value: "CORPORATE" },
];

const openingBalanceTypeOptions = [
    { label: "Credit", value: "CREDIT" },
    { label: "Debit", value: "DEBIT" },
];

const LedgerAccountForm = () => {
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
            { label: ledgerAccountId ? TabName.EDIT_LEDGER : ROUTE_LABELS[ROUTES.CREATE_LEDGER], active: true },
        ]);
    }, [tab, setBreadcrumbs]);



    const [formData, setFormData] = useState<ILedgerAccount>(initialFormData);
    const [errors, setErrors] = useState<Partial<ILedgerAccount> & { bankDetails?: IBankDetailErrors[] }>({});
    const [loading, setLoading] = useState(false);
    const [ledgerHeadOptions, setLedgerHeadOptions] = useState<
        { label: string; value: string }[]
    >([]);
    const [deletedBankDetailIds, setDeletedBankDetailIds] = useState<string[]>([]);
    const [currentStep, setCurrentStep] = useState("ledgerDetails");
    const [shouldScrollToError, setShouldScrollToError] = useState(false);
    const navigate = useNavigate();
    const contentRef = useRef<HTMLDivElement | null>(null);
    const isTabletView = useIsTabletView();
    const { isManuallyClicked, setIsManuallyClicked, setProgrammaticScroll } = useManualScrollDetection({
        contentRef,
    });
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const editMode = !!ledgerAccountId;
    const [showSuccessPopup, setShowSuccessPopup] = useState(false);


    const initialFormDataLoaded = useRef<ILedgerAccount | null>(initialFormData);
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
        hasUnsavedChanges: hasFormChanged, isFormSubmitted: showSuccessPopup, isDraftForm: false
    });


    // Define form sections for the sidebar
    const formSections = [
        { id: "ledgerDetails", title: "Ledger Details" },
        { id: "bankDetails", title: "Bank Details" },
    ];
    useEffect(() => {
        lockScroll();
        return () => {
            unlockScroll();
        };
    }, []);

    useEffect(() => {
        const fetchLedgerData = async () => {
            if (editMode && ledgerAccountId) {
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
                        const ledgerAccountData = res.rdata;
                        const data = {
                            ledgerAccountId: ledgerAccountData.ledgerAccountId || null,
                            accountName: ledgerAccountData.accountName,
                            accountCode: ledgerAccountData.accountCode,
                            accountType: ledgerAccountData.accountType,
                            ledgerHeadId: String(ledgerAccountData.ledgerHeadId),
                            openingBalance: ledgerAccountData.openingBalance,
                            panNumber: ledgerAccountData.panNumber,
                            gstNumber: ledgerAccountData.gstNumber,
                            description: ledgerAccountData.description,
                            bankDetails: ledgerAccountData.bankDetails?.length
                                ? ledgerAccountData.bankDetails.map((bankDetail: any) => ({
                                    id: bankDetail.id || "",
                                    bankName: bankDetail.bankName || "",
                                    accountNumber: bankDetail.accountNumber || "",
                                    accountType: bankDetail.accountType || "",
                                    ifscCode: bankDetail.ifscCode || "",
                                    micrCode: bankDetail.micrCode || "",
                                    accountCategory: bankDetail.accountCategory || "",
                                }))
                                : [
                                    {
                                        id: "",
                                        bankName: "",
                                        accountNumber: "",
                                        accountType: "",
                                        ifscCode: "",
                                        micrCode: "",
                                        accountCategory: "",
                                    },
                                ],
                            openingBalanceType: ledgerAccountData.openingBalanceType || "",
                        };
                        setFormData(data);
                        initialFormDataLoaded.current = data;
                    }
                } catch (error) {
                    console.error("Error fetching ledger data:", error);

                } finally {
                    setLoading(false);
                }
            } else {
                setFormData(initialFormData);
            }
        };

        fetchLedgerData();
        // Scroll to the first section on mount
        scrollToSection(formSections[0].id);
    }, [ledgerAccountId, editMode]);

    useEffect(() => {
        const getAllLedgerHeads = async () => {
            try {
                const response = await axiosInstance.get(`${endpoints.getLedgerHeads.ddl}`);
                const res = response.data;
                if (res.rcode === 200 && res.rdata) {
                    const responseData = res.rdata.map((item: any) => ({
                        label: item.ledgerHeadName,
                        value: item.ledgerHeadId,
                    }));
                    setLedgerHeadOptions(responseData);
                }
            } catch (error) {
                console.error("Error fetching ledger head data:", error);

            }
        };
        getAllLedgerHeads();
    }, []);


    const scrollToSection = (stepId: string) => {
        if (editMode) return;
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        setIsManuallyClicked(true);
        setProgrammaticScroll(true);
        setCurrentStep(stepId);
        const element = document.getElementById(`step-${stepId}`);
        const contentContainer = document.querySelector(`.${styles.formContent}`);
        if (element && contentContainer) {
            const elementOffsetTop = element.offsetTop;
            contentContainer.scrollTo({
                top: elementOffsetTop - 200,
                behavior: "smooth",
            });
            timeoutRef.current = setTimeout(() => {
                setProgrammaticScroll(false);
            }, 1000);
        }
    };

    useKeyboardFocusNavigation({
        currentSectionId: currentStep,
        onSectionChange: scrollToSection,
        contentRef,
        sectionSelector: ".formSectionAnchor",
        enabled: !editMode,
    });

    const { visibleSection } = useScrollObserver({
        contentRef,
        sectionSelector: ".formSectionAnchor",
        rootMargin: "-100px 0px -40% 0px",
    });


    useEffect(() => {
        if (shouldScrollToError) {
            const errorSpans = document.querySelectorAll('.text-input-error');
            const firstErrorSpan = Array.from(errorSpans).find(
                (el) => el.textContent?.trim()
            );
            if (firstErrorSpan) {
                const nearestFormAnchor = firstErrorSpan.closest('.formSectionAnchor');
                const nearestFormAnchorId = nearestFormAnchor?.id;
                if (nearestFormAnchorId) {
                    scrollToSection(nearestFormAnchorId.slice(5));
                }
            }
            setShouldScrollToError(false);
        }
    }, [shouldScrollToError]);


    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === "openingBalance" ? (value ? parseFloat(value) : null) : value,
        }));
        if (errors[name as keyof ILedgerAccount]) {
            setErrors((prev) => ({ ...prev, [name]: undefined }));
        }
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
        if (errors[name as keyof ILedgerAccount]) {
            setErrors((prev) => ({ ...prev, [name]: undefined }));
        }
    };

    const handleBankDetailChange = (
        index: number,
        field: keyof IBankDetail,
        value: string
    ) => {
        setFormData((prev) => {
            const updatedBankDetails = [...prev.bankDetails];
            updatedBankDetails[index] = {
                ...updatedBankDetails[index],
                [field]: value,
            };
            return { ...prev, bankDetails: updatedBankDetails };
        });

        setErrors((prev) => {
            const updatedBankErrors = [...(prev.bankDetails || [])];
            updatedBankErrors[index] = {
                ...updatedBankErrors[index],
                [field]: undefined,
            };
            return { ...prev, bankDetails: updatedBankErrors };
        });
    };

    const addBankDetail = () => {
        setFormData((prev) => ({
            ...prev,
            bankDetails: [
                ...prev.bankDetails,
                {
                    id: "",
                    bankName: "",
                    accountNumber: "",
                    accountType: "",
                    ifscCode: "",
                    micrCode: "",
                    accountCategory: "",
                },
            ],
        }));
    };

    const removeBankDetail = (index: number) => {
        if (formData.bankDetails.length <= 1) {
            return;
        }

        const bankDetailToRemove = formData.bankDetails[index];

        if (bankDetailToRemove.id) {
            setDeletedBankDetailIds((prev) => [...prev, bankDetailToRemove.id]);
        }

        setFormData((prev) => ({
            ...prev,
            bankDetails: prev.bankDetails.filter((_, i) => i !== index),
        }));

        setErrors((prev) => ({
            ...prev,
            bankDetails: (prev.bankDetails || []).filter((_, i) => i !== index),
        }));
    };

    const validateForm = (): Partial<ILedgerAccount> & { bankDetails?: IBankDetailErrors[] } => {
        const newErrors: Partial<ILedgerAccount> & { bankDetails?: IBankDetailErrors[] } = {};

        if (/["]/.test(formData.description)) {
            newErrors.description = ValidationMessages.Description_Invalid;
        }
        if (!formData.accountName) {
            newErrors.accountName = ValidationMessages.AccountName_Required;
        }
        else if (formData.accountName.length < 2) {
            newErrors.accountName = ValidationMessages.AccountName_MinLength;
        }
        else if (formData.accountName.length > 50) {
            newErrors.accountName = ValidationMessages.AccountName_MaxLength;
        }
        // Check for special characters
        else if (!/^[a-zA-Z0-9\s]+$/.test(formData.accountName)) {
            newErrors.accountName = ValidationMessages.AccountName_Invalid;
        }


        if (!formData.accountCode) {
            newErrors.accountCode = ValidationMessages.AccountCode_Required;
        }
        else if (formData.accountCode.length < 2) {
            newErrors.accountCode = ValidationMessages.AccountCode_MinLength;
        }
        else if (formData.accountCode.length > 50) {
            newErrors.accountCode = ValidationMessages.AccountCode_MaxLength;
        }
        else if (!/^[a-zA-Z0-9.,_\-\s]+$/.test(formData.accountCode)) {
            newErrors.accountCode = ValidationMessages.AccountCode_Invalid;
        }

        if (!formData.accountType) {
            newErrors.accountType = ValidationMessages.AccountType_Required;
        }

        if (!formData.ledgerHeadId) {
            newErrors.ledgerHeadId = ValidationMessages.LedgerHeadId_Required;
        }

        if (formData.openingBalance === null || formData.openingBalance === undefined) {
            newErrors.openingBalance = ValidationMessages.OpeningBalance_Required;
        } else if (!/^\d{1,13}(\.\d{1,2})?$/.test(formData.openingBalance.toString())) {
            newErrors.openingBalance = ValidationMessages.OpeningBalance_Invalid;
        }
        if (formData.panNumber) {
            if (formData.panNumber.length !== 10) {
                newErrors.panNumber = ValidationMessages.PanNumber_Length;
            } else if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.panNumber)) {
                newErrors.panNumber = ValidationMessages.PanNumber_Invalid;
            }
        }

        if (formData.gstNumber) {
            if (formData.gstNumber.length !== 15) {
                newErrors.gstNumber = ValidationMessages.GSTNumber_Length;
            }
            else if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(formData.gstNumber)) {
                newErrors.gstNumber = ValidationMessages.GstNumber_Invalid;
            }

        }


        const bankDetailsErrors: IBankDetailErrors[] = [];
        formData.bankDetails.forEach((bankDetail, index) => {
            const bankErrors: IBankDetailErrors = {};

            if (bankDetail.bankName && bankDetail.bankName.length < 3) {
                bankErrors.bankName = ValidationMessages.BankName_Invalid;
            }

            if (bankDetail.accountNumber && !/^\d{9,18}$/.test(bankDetail.accountNumber)) {
                bankErrors.accountNumber = ValidationMessages.AccountNumber_Invalid;
            }

            if (bankDetail.ifscCode && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(bankDetail.ifscCode)) {
                bankErrors.ifscCode = ValidationMessages.IFSCCode_Invalid;
            }

            if (bankDetail.micrCode && !/^\d{9}$/.test(bankDetail.micrCode)) {
                bankErrors.micrCode = ValidationMessages.MICRCode_Invalid;
            }

            if (Object.keys(bankErrors).length > 0) {
                bankDetailsErrors[index] = bankErrors;
            }
        });

        if (bankDetailsErrors.length > 0) {
            newErrors.bankDetails = bankDetailsErrors;
        }

        setErrors(newErrors);
        return (newErrors);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const validationErrors = validateForm();

        if (Object.keys(validationErrors).length > 0) {
            const firstErrorField = Object.keys(validationErrors)[0];
            setShouldScrollToError(true)
            focusField(firstErrorField);
            return;
        }

        try {
            setLoading(true);

            const ledgerBankDetails = formData.bankDetails
                .filter(bankDetail => !deletedBankDetailIds.includes(bankDetail.id))
                .map(bankDetail => ({
                    id: bankDetail.id || "",
                    bankName: bankDetail.bankName,
                    accountType: bankDetail.accountType,
                    accountNumber: bankDetail.accountNumber,
                    ifscCode: bankDetail.ifscCode,
                    micrCode: bankDetail.micrCode,
                    accountCategory: bankDetail.accountCategory,
                }));

            const saveLedgerAccountPayload = {
                ledgerAccountId: editMode ? formData.ledgerAccountId : null,
                accountName: formData.accountName,
                accountCode: formData.accountCode,
                accountType: formData.accountType,
                ledgerHeadId: Number(formData.ledgerHeadId),
                openingBalance: formData.openingBalance,
                panNumber: formData.panNumber,
                gstNumber: formData.gstNumber,
                description: formData.description,
                ledgerBankDetails: ledgerBankDetails,
                openingBalanceType: formData.openingBalanceType,
                isImportant: "No",
            };

            const response = await axiosInstance.post(
                endpoints.dashboardLedger.createDashboardLedger,
                saveLedgerAccountPayload
            );
            const res = response.data;

            if (res.rcode === 200) {
                setCurrentStep(formSections[0].id); // Reset to first section
                setShowSuccessPopup(true);
            }
        } catch (error) {
            console.error("Error saving ledger account:", error);
            if (error.response?.data?.rcode === 400) {
                if (error.response.data.message.includes("accountName")) {
                    setErrors((prev) => ({
                        ...prev,
                        accountName: ValidationMessages.AccountName_Unique,
                    }));
                }
                if (error.response.data.message.includes("accountCode")) {
                    setErrors((prev) => ({
                        ...prev,
                        accountCode: ValidationMessages.AccountCode_Unique,
                    }));
                }
            }
        } finally {
            setLoading(false);
        }
    };


    const handleClear = () => {
        setFormData({
            accountName: "",
            accountCode: "",
            accountType: "",
            ledgerHeadId: "",
            openingBalance: null,
            panNumber: "",
            gstNumber: "",
            description: "",
            bankDetails: [
                {
                    id: "",
                    bankName: "",
                    accountNumber: "",
                    accountType: "",
                    ifscCode: "",
                    micrCode: "",
                    accountCategory: "",
                },
            ],
            openingBalanceType: "",
        });
        setErrors({});
        setTimeout(() => {
            scrollToSection(formSections[0].id);
        }, 100);
    };
    const handleAddLedger = () => {
        handleClear();
        setErrors({});
        setShowSuccessPopup(false);
        const url = window.location.origin + window.location.pathname;
        window.history.replaceState({}, "", url);
        window.location.reload();
    };

    return (
        <div className={styles.appContainer}>
            <div className={styles.pageContainer}>
                {editMode && (
                    <div className={styles.screenHeaderWrapper}>
                        <ScreenHeader
                            screenName="Ledger Update"
                            itemName={formData?.accountName || "Ledger"}
                            code={formData?.accountCode}
                            GST={formData?.gstNumber}
                            panNumber={formData?.panNumber}
                        />
                    </div>
                )}
                <div id="FormContainer" className={`${styles.formContainer} ${editMode ? styles.formContainerEdit : ""}`}>
                    {/* Side Menu */}
                    <div className={`${styles.formSidebar} ${editMode ? styles.formSidebarEdit : ""}`}>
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
                                {formSections.length - 1 > formSections.indexOf(section) && <span className="vertical-form-divider"></span>}
                            </div>
                        ))}
                    </div>

                    {/* Form Content */}
                    <div
                        ref={contentRef}
                        className={`${styles.formContent} ${editMode ? styles.formContentEdit : ""
                            } ${styles.hideScrollbar}`}
                    >
                        <form onSubmit={handleSubmit}>
                            {/* Ledger Details */}
                            <div id="step-ledgerDetails" className="formSectionAnchor">
                                <div className={styles.formSectionWrapper}>
                                    <h3>Ledger Details</h3>
                                    <div className={styles.gridFormSection}>
                                        <Input
                                            label={LEDGER_FORM_STRINGS.ACCOUNT_NAME}
                                            name="accountName"
                                            type="text"
                                            placeholder={LEDGER_FORM_STRINGS.ACCOUNT_NAME_PLACEHOLDER_TEXT}
                                            value={formData.accountName}
                                            onChange={handleInputChange}
                                            required
                                            errorMessage={errors.accountName}
                                            autoFocus={true}
                                            toolTipText={LEDGER_FORM_STRINGS.ACCOUNT_NAME_TOOLTIP_TEXT}
                                        />
                                        <Input
                                            label={LEDGER_FORM_STRINGS.ACCOUNT_CODE}
                                            name="accountCode"
                                            type="text"
                                            placeholder={LEDGER_FORM_STRINGS.ACCOUNT_CODE_PLACEHOLDER_TEXT}
                                            value={formData.accountCode}
                                            onChange={handleInputChange}
                                            required
                                            errorMessage={errors.accountCode}
                                            toolTipText={LEDGER_FORM_STRINGS.ACCOUNT_CODE_TOOLTIP_TEXT}
                                        />
                                        <SelectInput
                                            label={LEDGER_FORM_STRINGS.ACCOUNT_TYPE}
                                            name="accountType"
                                            options={accountTypeOptions}
                                            value={formData.accountType}
                                            onChange={(value) => handleSelectChange("accountType", value)}
                                            required
                                            placeholder={LEDGER_FORM_STRINGS.ACCOUNT_TYPE_PLACEHOLDER_TEXT}
                                            errorMessage={errors.accountType}
                                        />
                                        <SelectInput
                                            label={LEDGER_FORM_STRINGS.LEDGER_HEAD}
                                            name="ledgerHeadId"
                                            options={ledgerHeadOptions}
                                            value={formData.ledgerHeadId}
                                            onChange={(value) => handleSelectChange("ledgerHeadId", value)}
                                            required
                                            placeholder={LEDGER_FORM_STRINGS.LEDGER_HEAD_PLACEHOLDER_TEXT}
                                            errorMessage={errors.ledgerHeadId}
                                        />
                                        <Input
                                            label={LEDGER_FORM_STRINGS.OPENING_BALANCE}
                                            name="openingBalance"
                                            type="number"
                                            placeholder={LEDGER_FORM_STRINGS.OPENING_BALANCE_PLACEHOLDER_TEXT}
                                            value={formData.openingBalance ?? ""}
                                            onChange={handleInputChange}
                                            required
                                            errorMessage={errors.openingBalance}
                                            toolTipText={LEDGER_FORM_STRINGS.OPENING_BALANCE_TOOLTIP_TEXT}
                                        />
                                        <SelectInput
                                            label={LEDGER_FORM_STRINGS.OPENING_BALANCE_TYPE}
                                            name="openingBalanceType"
                                            options={openingBalanceTypeOptions}
                                            value={formData.openingBalanceType}
                                            onChange={(value) => handleSelectChange("openingBalanceType", value)}
                                            placeholder={LEDGER_FORM_STRINGS.OPENING_BALANCE_TYPE_PLACEHOLDER_TEXT}
                                        />
                                        <Input
                                            label={LEDGER_FORM_STRINGS.PAN_NUMBER}
                                            name="panNumber"
                                            type="text"
                                            placeholder={LEDGER_FORM_STRINGS.PAN_NUMBER_PLACEHOLDER_TEXT}
                                            value={formData.panNumber}
                                            onChange={handleInputChange}
                                            errorMessage={errors.panNumber}
                                            toolTipText={LEDGER_FORM_STRINGS.PAN_NUMBER_TOOLTIP_TEXT}
                                        />
                                        <Input
                                            label={LEDGER_FORM_STRINGS.GST_NUMBER}
                                            name="gstNumber"
                                            type="text"
                                            placeholder={LEDGER_FORM_STRINGS.GST_NUMBER_PLACEHOLDER_TEXT}
                                            value={formData.gstNumber}
                                            onChange={handleInputChange}
                                            errorMessage={errors.gstNumber}
                                            toolTipText={LEDGER_FORM_STRINGS.GST_NUMBER_TOOLTIP_TEXT}
                                        />
                                        <div style={{ gridColumn: "span 2" }}>
                                            <TextArea
                                                label={STRINGS.DESCRIPTION}
                                                name="description"
                                                placeholder={STRINGS.DESCRIPTION_PLACEHOLDER_TEXT}
                                                value={formData.description}
                                                errorMessage={errors.description}
                                                onChange={handleInputChange}
                                                toolTipText={[STRINGS.DESCRIPTION_TOOLTIP_TEXT]}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Bank Details */}
                            <div id="step-bankDetails" className="formSectionAnchor">
                                <div className={styles.formSectionWrapper}>
                                    <h3>Bank Details</h3>
                                    <div className={styles.bankDetailsWrapper}>
                                        {formData.bankDetails.map((bankDetail, index) => (
                                            <div key={index} className={styles.bankDetail}>
                                                <div className={styles.bankDetailHeader}>
                                                    <h4 className={styles.bankDetailTitle}>Bank Detail {index + 1}</h4>
                                                    <button
                                                        tabIndex={-1}
                                                        type="button"
                                                        className="remove-item-btn"
                                                        onClick={() => removeBankDetail(index)}
                                                        disabled={formData.bankDetails.length <= 1}
                                                    >
                                                        <img src={Delete} />
                                                    </button>
                                                </div>
                                                <div className={styles.gridFormSection}>
                                                    <Input
                                                        label={LEDGER_FORM_STRINGS.BANK_NAME}
                                                        name={`bankName-${index}`}
                                                        type="text"
                                                        placeholder={LEDGER_FORM_STRINGS.BANK_NAME_PLACEHOLDER_TEXT}
                                                        value={bankDetail.bankName}
                                                        onChange={(e) =>
                                                            handleBankDetailChange(index, "bankName", e.target.value)
                                                        }
                                                        errorMessage={errors.bankDetails?.[index]?.bankName}
                                                        toolTipText={LEDGER_FORM_STRINGS.BANK_NAME_TOOLTIP_TEXT}
                                                    />
                                                    <Input
                                                        label={LEDGER_FORM_STRINGS.ACCOUNT_NUMBER}
                                                        name={`accountNumber-${index}`}
                                                        type="text"
                                                        placeholder={LEDGER_FORM_STRINGS.ACCOUNT_NUMBER_PLACEHOLDER_TEXT}
                                                        value={bankDetail.accountNumber}
                                                        onChange={(e) =>
                                                            handleBankDetailChange(index, "accountNumber", e.target.value)
                                                        }
                                                        errorMessage={errors.bankDetails?.[index]?.accountNumber}
                                                        toolTipText={LEDGER_FORM_STRINGS.ACCOUNT_NUMBER_TOOLTIP_TEXT}
                                                    />
                                                    <SelectInput
                                                        label={LEDGER_FORM_STRINGS.ACCOUNT_TYPE}
                                                        name={`accountType-${index}`}
                                                        options={bankAccountTypeOptions}
                                                        value={bankDetail.accountType}
                                                        onChange={(value) =>
                                                            handleBankDetailChange(index, "accountType", value)
                                                        }
                                                        placeholder={LEDGER_FORM_STRINGS.ACCOUNT_TYPE_PLACEHOLDER_TEXT}
                                                    />
                                                    <Input
                                                        label={LEDGER_FORM_STRINGS.IFSC_CODE}
                                                        name={`ifscCode-${index}`}
                                                        type="text"
                                                        placeholder={LEDGER_FORM_STRINGS.IFSC_CODE_PLACEHOLDER_TEXT}
                                                        value={bankDetail.ifscCode}
                                                        onChange={(e) =>
                                                            handleBankDetailChange(index, "ifscCode", e.target.value)
                                                        }
                                                        errorMessage={errors.bankDetails?.[index]?.ifscCode}
                                                        toolTipText={LEDGER_FORM_STRINGS.IFSC_CODE_TOOLTIP_TEXT}
                                                    />
                                                    <Input
                                                        label={LEDGER_FORM_STRINGS.MICR_CODE}
                                                        name={`micrCode-${index}`}
                                                        type="text"
                                                        placeholder={LEDGER_FORM_STRINGS.MICR_CODE_PLACEHOLDER_TEXT}
                                                        value={bankDetail.micrCode}
                                                        onChange={(e) =>
                                                            handleBankDetailChange(index, "micrCode", e.target.value)
                                                        }
                                                        errorMessage={errors.bankDetails?.[index]?.micrCode}
                                                        toolTipText={LEDGER_FORM_STRINGS.MICR_CODE_TOOLTIP_TEXT}
                                                    />
                                                    <SelectInput
                                                        label={LEDGER_FORM_STRINGS.ACCOUNT_CATEGORY}
                                                        name={`accountCategory-${index}`}
                                                        options={accountCategoryOptions}
                                                        value={bankDetail.accountCategory}
                                                        onChange={(value) =>
                                                            handleBankDetailChange(index, "accountCategory", value)
                                                        }
                                                        placeholder={LEDGER_FORM_STRINGS.ACCOUNT_CATEGORY_PLACEHOLDER_TEXT}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                        <div className="repeating-section-footer">
                                            <button
                                                type="button"
                                                className="add-item-btn"
                                                tabIndex={-1}
                                                onClick={addBankDetail}
                                            >
                                                <img src={AddCircular} />
                                                <span>{STRINGS.ADD_NEW_SECTION}</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Submit */}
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
                        <LedgerCreateSuccessPopup
                            isActive={showSuccessPopup}
                            onClose={() => setShowSuccessPopup(false)}
                            title={STRINGS.SUCCESS_LEDGER_TITLE}
                            message={STRINGS.SUCCESS_LEDGER_HEAD_DESC}
                            name={formData.accountName}
                            textOne={formData.accountCode}
                            textTwo={formData.panNumber}
                            textThree={formData.gstNumber}
                            textFour={formData.openingBalance}
                            primaryLabel={STRINGS.ADD_NEW_LEDGER_HEAD}
                            secondaryLabel={STRINGS.VIEW_LEDGER_HEAD}
                            onPrimaryAction={handleAddLedger}
                            onSecondaryAction={() => navigate(ROUTES.LEDGER_DASHBOARD)}
                        />
                        {UnsavedChangesPopup}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LedgerAccountForm;