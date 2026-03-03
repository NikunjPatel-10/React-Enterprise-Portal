import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useBreadcrumb } from "../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import { TabName } from "../../core/utilities/enums/core.enum.ts";
import styles from "../JvForm/Components/JvForm.module.css";
import Button from "../../shared/components/Buttons/Button.tsx";
import { STRINGS } from "../../core/utilities/constants/strings.tsx";
import { AddCircular2, Delete } from "../../shared/utilities/assets/shared.assets.ts";
import SearchableSelectInput from "../../shared/components/Inputs/SearchableSelectInput/SearchableSelectInput.tsx";
import SelectInput from "../../shared/components/Inputs/SelectInput/SelectInput.tsx";
import Input from "../../shared/components/Inputs/Input/Input.tsx";
import axiosInstance, { endpoints } from "../../utils/axios.ts";
import JvSuccessPopup from "./Components/JvSuccess/JvSuccess.tsx";
import JvValidationErrorPopup from "./Components/JvValidationError/JvValidationError.tsx";
import { deepEqual } from "../../shared/utilities/functions/deepEqual.ts";
import { useUnsavedChanges } from "../../shared/utilities/hooks/useUnsavedChanges.tsx";
import FileUploader from "../../shared/components/FileUploader/FileUploader.tsx";
import { lockScroll, unlockScroll } from "../../shared/utilities/functions/scrollLock.ts";
import { TRANSACTION_STRINGS } from "./utilities/transactionStrings.tsx";

// Types for JV Form
interface JvEntry {
    id: string;
    byTo: 'By' | 'To';
    ledgerAccountId: string;
    debitAmount: number | null;
    creditAmount: number | null;
    narration: string;
    chequeNo?: string;
}

interface ValidationError {
    field: string;
    message: string;
}


interface JvInitialForm {
    transactionDate: any;
    financialYearId: any;
    referenceNo: any;
    mainNarration: any;
    entries: JvEntry[];
}


// Utility function to convert number to words
const convertAmountToWords = (num: number): string => {
    if (isNaN(num)) return "";

    const units = [
        "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
        "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
        "Seventeen", "Eighteen", "Nineteen"
    ];

    const tens = [
        "", "", "Twenty", "Thirty", "Forty", "Fifty",
        "Sixty", "Seventy", "Eighty", "Ninety"
    ];

    const convertLessThanThousand = (n: number): string => {
        if (n === 0) return "";
        if (n < 20) return units[n] + " ";
        if (n < 100) return tens[Math.floor(n / 10)] + " " + convertLessThanThousand(n % 10);
        return units[Math.floor(n / 100)] + " Hundred " + convertLessThanThousand(n % 100);
    };

    const segments = [
        { value: 1000000000000, name: "Kharab" },
        { value: 10000000000, name: "Arab" },
        { value: 10000000, name: "Crore" },
        { value: 100000, name: "Lakh" },
        { value: 1000, name: "Thousand" }
    ];

    const convertIntegerPart = (n: number): string => {
        if (n === 0) return "Zero";

        let result = "";

        for (const seg of segments) {
            if (n >= seg.value) {
                const segmentValue = Math.floor(n / seg.value);
                result += convertLessThanThousand(segmentValue) + seg.name + " ";
                n %= seg.value;
            }
        }

        result += convertLessThanThousand(n);
        return result.trim();
    };

    // Split integer + decimal
    const [intStr, decStr] = num.toString().split(".");
    const rupees = parseInt(intStr ?? "0");
    const paise = parseInt((decStr ?? "").padEnd(2, "0").slice(0, 2));

    let words = `${convertIntegerPart(rupees)} Rupees`;

    if (paise > 0) {
        words += ` and ${convertIntegerPart(paise)} Paise`;
    }

    return words + " Only";
};

// Function to get day name from date
const getDayName = (dateString: string): string => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { weekday: 'long' });
};

const JvForm: React.FC = () => {
    const [searchParams] = useSearchParams();
    const approvedId = searchParams.get("approvedId");
    const draftId = searchParams.get("draftId");
    const { setBreadcrumbs } = useBreadcrumb();
    const tab = searchParams.get("mainTab");

    // State for JV form
    const [transactionDate, setTransactionDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [financialYearId, setFinancialYearId] = useState(null);
    const [entries, setEntries] = useState<JvEntry[]>([
        {
            id: crypto.randomUUID(),
            byTo: 'By',
            ledgerAccountId: '',
            debitAmount: null,
            creditAmount: null,
            narration: '',
            chequeNo: ''
        }
    ]);
    const [referenceNo, setReferenceNo] = useState<string>('');
    const [mainNarration, setMainNarration] = useState<string>('');
    const [errors, setErrors] = useState<ValidationError[]>([]);
    const [errorsForFields, setErrorsForFields] = useState<ValidationError[]>([]);
    const [showErrorBanner, setShowErrorBanner] = useState(false);
    const [ledgers, setLedgers] = useState<any[]>([]);
    const navigate = useNavigate();
    const [isSubmitDone, setIsSubmitDone] = useState(false);
    const [submitResponseData, setSubmitResponseData] = useState(null);
    const [isOpen, setIsOpen] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [fileError, setFileError] = useState("");
    const [previewUrl, setPreviewUrl] = useState<any>(null);
    // -------------------------------
    // GET CURRENT FORM SNAPSHOT
    // -------------------------------
    const getCurrentFormState = (): JvInitialForm => ({
        transactionDate,
        financialYearId,
        referenceNo,
        mainNarration,
        entries,
    });

    // -------------------------------
    // INITIAL FORM SNAPSHOT REF
    // -------------------------------
    const initialFormDataLoaded = useRef<JvInitialForm>(getCurrentFormState());


    // Refs
    const tableRef = useRef<HTMLTableElement>(null);

    useEffect(() => {
        setBreadcrumbs([
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            { label: ROUTE_LABELS[ROUTES.JV_DASHBOARD], link: ROUTES.JV_DASHBOARD },
            ...(tab === TabName.Jv_LIST
                ? [{ label: TabName.Jv_BREADCRUMB_LIST, link: `${ROUTES.JV_DASHBOARD}?mainTab=${TabName.Jv_LIST}` }]
                : []),
            { label: draftId || approvedId ? TabName.EDIT_JV : ROUTE_LABELS[ROUTES.JV_FORM], active: true },
        ]);
    }, [tab, setBreadcrumbs, draftId, approvedId]);


    useEffect(() => {
        fetchLedgers();
        getFinancialYearData()
        if (approvedId) {
            getByIdBookFlow("", approvedId);
        } else if (draftId) {
            getByIdBookFlow(draftId, "");
        }
    }, []);

    // UseEffect to Lock the scroll of the body using lockscroll function
    useEffect(() => {
        lockScroll();
        return () => {
            unlockScroll();
        };
    }, []);


    const fetchLedgers = async () => {
        try {
            const ledgerResponse = await axiosInstance.get(`${endpoints.ledgerddl.getledgerddl}?includeInactive=false`);
            const ledgerData = ledgerResponse?.data?.rdata || [];
            setLedgers(
                Array.isArray(ledgerData)
                    ? ledgerData.map((item: any) => ({
                        value: item.ledgerAccountId,
                        label: item.accountName,
                        accountCode: item.accountCode,
                        ledgerHeadName: item.ledgerHeadName,
                        accountName: item.accountName,
                    }))
                    : []
            );
        } catch (err) {
            console.error('Error fetching ledgers:', err);
        }
    };

    const getFinancialYearData = async () => {
        try {
            const response = await axiosInstance.get(`${endpoints.getFinancialYear}?isClosed=false&&isCurrent=true&&fyCode=&&sortDir=DESC&&searchParam=`);

            const res = response?.data;

            if (res.rcode === 200 && res.rdata) {
                const data = res.rdata;
                setFinancialYearId((data[0].fyId));
            }
        } catch (err) {
        }
    }


    const getByIdBookFlow = async (id: any, mastId: any) => {
        try {
            const response = await axiosInstance.post(`${endpoints.jvFormApis.journalGetById}`, {
                journalDraftId: id ?? "",
                journalMastId: mastId ?? '',
            });

            const res = response?.data;

            if (res.rcode === 200 && res.rdata) {
                const data = res.rdata;

                // set common fields
                setTransactionDate(data.journalDate);
                setReferenceNo(data.voucherNumber || ""); // voucherNumber in response (no referenceNo field)
                setMainNarration(data.narration);

                // combine debit and credit entries
                const debitEntries = (data.journalDetailsDebitResponseDto || []).map((entry: any) => ({
                    id: entry.id,
                    byTo: "By",
                    ledgerAccountId: entry.ledgerAccountId,
                    debitAmount: entry.amount,
                    creditAmount: null,
                    narration: entry.narration || "",
                }));

                const creditEntries = (data.journalDetailsCreditResponseDto || []).map((entry: any) => ({
                    id: entry.id,
                    byTo: "To",
                    ledgerAccountId: entry.ledgerAccountId,
                    debitAmount: null,
                    creditAmount: entry.amount,
                    narration: entry.narration || "",
                }));

                // merge both arrays
                const allEntries = [...debitEntries, ...creditEntries];

                setEntries(allEntries);
                // ---------------------------------------------------
                // 🔥 SET INITIAL FORM SNAPSHOT (AFTER LOADING DATA)
                // ---------------------------------------------------
                initialFormDataLoaded.current = {
                    transactionDate: data.journalDate,
                    financialYearId: data.financialYearId,
                    referenceNo: data.voucherNumber || "",
                    mainNarration: data.narration,
                    entries: allEntries,
                };
            }
        } catch (err) {
            console.error("Error fetching journal by ID:", err);
        }
    };


    // Calculate totals
    const totals = useMemo(() => {
        return entries.reduce(
            (acc, entry) => {
                acc.debit += entry.debitAmount || 0;
                acc.credit += entry.creditAmount || 0;
                return acc;
            },
            { debit: 0, credit: 0 }
        );
    }, [entries]);


    // Handle entry change
    const handleEntryChange = (id: string, field: keyof JvEntry, value: any) => {
        setEntries(prevEntries =>
            prevEntries.map(entry => {
                if (entry.id === id) {
                    const updatedEntry = { ...entry, [field]: value };

                    // Handle By/To selection
                    if (field === 'byTo') {
                        if (value === 'By') {
                            updatedEntry.creditAmount = null;
                        } else {
                            updatedEntry.debitAmount = null;
                        }
                    }

                    // Clear validation errors for this field
                    setErrors(prev => prev.filter(err => !(err.field === field && err.message.includes(id))));
                    setErrorsForFields(prev => prev.filter(err => !(err.field === field && err.message.includes(id))));

                    return updatedEntry;
                }
                return entry;
            })
        );
    };

    const handleFileChange = (fileData: any) => {
        setFile(fileData.selectedFile);
    };


    // remove empty
    // Add new entry row
    const addEntryRow = (afterId: string) => {
        const newEntry: JvEntry = {
            id: crypto.randomUUID(),
            byTo: 'By',
            ledgerAccountId: '',
            debitAmount: null,
            creditAmount: null,
            narration: '',
            chequeNo: ''
        };

        const index = entries.findIndex(entry => entry.id === afterId);
        if (index !== -1) {
            const newEntries = [...entries];
            newEntries.splice(index + 1, 0, newEntry);
            setEntries(newEntries);
        } else {
            setEntries([...entries, newEntry]);
        }
    };

    // Delete entry row
    const deleteEntryRow = (id: string) => {
        if (entries.length <= 1) return; // Keep at least one row
        setEntries(prevEntries => prevEntries.filter(entry => entry.id !== id));
    };

    // Reset entire form
    const resetForm = () => {
        setTransactionDate(new Date().toISOString().split('T')[0]);
        setEntries([{
            id: crypto.randomUUID(),
            byTo: 'By',
            ledgerAccountId: '',
            debitAmount: null,
            creditAmount: null,
            narration: '',
            chequeNo: ''
        }]);
        setReferenceNo('');
        setMainNarration('');
        setErrors([]);
        setErrorsForFields([]);
        setShowErrorBanner(false);
        window.location.reload();
    };

    // Clear all fields
    const clearFields = () => {
        setErrors([]);
        setErrorsForFields([]);
        setEntries(prevEntries =>
            prevEntries.map(entry => ({
                ...entry,
                ledgerAccountId: '',
                debitAmount: null,
                creditAmount: null,
                narration: '',
                chequeNo: ''
            }))
        );
    };

    // Validate form
    // Validate form
    const validateForm = (isSubmit: boolean): boolean => {
        const bannerErrors: ValidationError[] = []; // top banner
        const fieldErrors: ValidationError[] = []; // inline field errors

        if (!transactionDate) {
            fieldErrors.push({
                field: "date",
                message: TRANSACTION_STRINGS.TRANSACTION_DATE_REQUIRED,
            });
        }

        if (mainNarration) {
            if (/["]/.test(mainNarration)) {
                fieldErrors.push({
                    field: "Description",
                    message: TRANSACTION_STRINGS.VALID_DESCRIPTION_REQUIRED,
                });
            }
        }


        // 🔹 Detect duplicate ledgers
        const ledgerIdOccurrences: Record<string, string[]> = {}; // ledgerId → array of entry IDs
        entries.forEach(entry => {
            if (entry.ledgerAccountId) {
                if (!ledgerIdOccurrences[entry.ledgerAccountId]) {
                    ledgerIdOccurrences[entry.ledgerAccountId] = [];
                }
                ledgerIdOccurrences[entry.ledgerAccountId].push(entry.id);
            }
        });

        // 🔹 Row-level validations
        entries.forEach(entry => {
            // Missing ledger
            if (!entry.ledgerAccountId) {
                fieldErrors.push({
                    field: `ledgerAccountId_${entry.id}`,
                    message: TRANSACTION_STRINGS.LEDGER_ACCOUNT_REQUIRED,
                });
            }

            // Debit/Credit validation
            if (entry.byTo === "By" && (!entry.debitAmount || entry.debitAmount <= 0)) {
                fieldErrors.push({
                    field: `debitAmount_${entry.id}`,
                    message: TRANSACTION_STRINGS.DEBIT_POSITIVE_REQUIRED,
                });
            }

            if (entry.byTo === "To" && (!entry.creditAmount || entry.creditAmount <= 0)) {
                fieldErrors.push({
                    field: `creditAmount_${entry.id}`,
                    message: TRANSACTION_STRINGS.CREDIT_POSITIVE_REQUIRED,
                });
            }
        });

        // 🔹 Duplicate ledger check — shown only in banner
        const hasDuplicateLedger = Object.values(ledgerIdOccurrences).some(ids => ids.length > 1);
        if (hasDuplicateLedger) {
            bannerErrors.push({
                field: "duplicateLedger",
                message: TRANSACTION_STRINGS.LEDGER_ALREADY_SELECTED,
            });
        }

        // 🔹 Totals and debit/credit balance validations
        if (fieldErrors.length === 0) {
            if (isSubmit && totals.debit !== totals.credit) {
                bannerErrors.push({
                    field: "total",
                    message: TRANSACTION_STRINGS.DEBIT_CREDIT_EQUAL_REQUIRED,
                });
            }

            const debitEntries = entries.filter(e => e.byTo === "By");
            const creditEntries = entries.filter(e => e.byTo === "To");

            if (debitEntries.length > 1 && creditEntries.length > 1) {
                bannerErrors.push({
                    field: "byTo",
                    message: TRANSACTION_STRINGS.SINGLE_SIDE_MULTIPLE_ENTRIES,
                });
            }
        }

        // 🔹 Set state
        setErrors(bannerErrors);
        setErrorsForFields(fieldErrors);
        setShowErrorBanner(bannerErrors.length > 0);

        if (bannerErrors.length > 0) {
            setIsOpen(true);
        }

        return fieldErrors.length === 0 && bannerErrors.length === 0;
    };


    // Submit form
    const submitForm = async (action: any) => {
        if (validateForm(true)) {
            try {
                // Prepare data for API
                const requestData = {
                    debitEntries: entries
                        .filter(e => e.byTo === 'By')
                        .map(e => ({
                            ledgerAccountId: e.ledgerAccountId,
                            amount: e.debitAmount,
                            narration: e.narration
                        })),
                    creditEntries: entries
                        .filter(e => e.byTo === 'To')
                        .map(e => ({
                            ledgerAccountId: e.ledgerAccountId,
                            amount: e.creditAmount,
                            narration: e.narration
                        })),
                    narration: mainNarration,
                    journalDate: transactionDate,
                    financialYearId: financialYearId,
                    voucherType: "JV",
                    totalAmount: totals.debit,
                    draftId: draftId || null,
                    approvedId: approvedId || null,
                    action: action
                };

                try {
                    const response = await axiosInstance.post(`${endpoints.jvFormApis.journalSaveDraft}`, requestData);
                    const res = response?.data;
                    if (res.rcode === 200 && res.rdata) {
                        setSubmitResponseData(requestData);
                        setIsSubmitDone(true);
                    }
                } catch (err) {
                    console.error('Error fetching:', err);
                }

            } catch (error) {
                console.error('Error submitting form:', error);
            }
        }
    };

    // ✅ FIXED
    const getFieldError = (field: string): string | null => {
        const error =
            errorsForFields.find(err => err.field === field) ||
            errors.find(err => err.field === field);
        return error ? error.message : null;
    };


    // Format currency
    const formatCurrency = (amount: number | null): string => {
        if (amount === null) return '';
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2
        }).format(amount);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (["e", "E", "+", "-"].includes(e.key)) {
            e.preventDefault();
        }
    };

    // Validate amount using regex pattern
    const validateAmount = (value: string): boolean => {
        const regex = /^\d{1,13}(\.\d{1,2})?$/;
        return value === '' || regex.test(value);
    };


    const navigateToDashboard = async () => {
        navigate(-1);
    };
    const addNew = async () => {
        window.location.reload();
    };

    // ================================================================
    // DETECT UNSAVED CHANGES
    // ================================================================
    const hasFormChanged = useMemo(() => {
        const initial = initialFormDataLoaded.current;
        const current = getCurrentFormState();
        return !deepEqual(initial, current);
    }, [transactionDate, financialYearId, referenceNo, mainNarration, entries]);

    //--------------------------------------------------
    // UNSAVED POPUP BINDING
    //--------------------------------------------------
    const { UnsavedChangesPopup } = useUnsavedChanges({
        hasUnsavedChanges: hasFormChanged,
        isFormSubmitted: isSubmitDone,
        isDraftForm: true
    });

    const getAvailableLedgersForRow = (currentEntryId: string) => {
        return ledgers.filter(ledger => {
          return !entries.some(entry =>
            entry.id !== currentEntryId &&
            entry.ledgerAccountId === ledger.value
          );
        });
      };
      


    return (
        <div className={styles.appContainer} style={{ overflow: 'auto' }}>
            <div className={styles.formSectionWrapperHeader}>
                {/* Transaction Date */}
                <div className={styles.gridFormSection}>
                    <div className={styles.formField}>
                        <div className={styles.dateWithDay}>
                            <Input
                                type="date"
                                label={TRANSACTION_STRINGS.DATE}
                                required={true}
                                value={transactionDate}
                                onChange={(e) => {
                                    const selectedDate = e.target.value;
                                    const today = new Date().toISOString().split('T')[0];

                                    // Prevent future dates manually
                                    if (selectedDate > today) {
                                        setTransactionDate(today);
                                        return;
                                    }

                                    setTransactionDate(selectedDate);
                                }}
                            />
                            {transactionDate && (
                                <span className={styles.dayName}>{getDayName(transactionDate)}</span>
                            )}
                        </div>

                        {getFieldError('date') && (
                            <div className={styles.errorMessage}>{getFieldError('date')}</div>
                        )}
                    </div>
                    <div className={styles.formField}>
                        <Input
                            type="text"
                            placeholder={TRANSACTION_STRINGS.NARRATION_DESCRIPTION}
                            label={TRANSACTION_STRINGS.NARRATION_DESCRIPTION}
                            value={mainNarration}
                            onChange={(e) => setMainNarration(e.target.value)}
                            toolTipText={[
                                TRANSACTION_STRINGS.AVOID_DOUBLE_QUOTES,
                            ]}
                            errorMessage={errorsForFields.find(err => err.field === "Description")?.message}
                        />
                    </div>
                    <div className={styles.formField}>
                        <Input
                            type="text"
                            placeholder={TRANSACTION_STRINGS.SR_NO}
                            label={TRANSACTION_STRINGS.SR_NO}
                            disabled={true}
                            readOnly={true}
                            value={referenceNo}
                            onChange={(e) => setReferenceNo(e.target.value)}
                            toolTipText={[
                                TRANSACTION_STRINGS.EDIT_MODE_READ_ONLY,
                                TRANSACTION_STRINGS.EDIT_MODE_NO_CHANGES_ALLOWED,
                            ]}
                        />
                    </div>
                </div>
            </div>
            <div className={styles.formSectionWrapper}>
                {/* JV Entries Table */}
                <div className={styles.tableSection}>
                    <div className={styles.tableContainer}>
                        <table className={styles.jvTable} ref={tableRef}>
                            <thead>
                                <tr>
                                    <th style={{ textAlign: "left" }}>By/To</th> {/* Text → left */}
                                    <th style={{ textAlign: "left" }}>Debit/Credit Account Selection *</th> {/* Text → left */}
                                    <th style={{ textAlign: "center" }}>Debit Amount</th> {/* Numeric → right */}
                                    <th style={{ textAlign: "center" }}>Credit Amount</th> {/* Numeric → right */}
                                    <th style={{ textAlign: "center" }}>Actions</th> {/* Action buttons → center */}
                                </tr>
                            </thead>
                            <tbody>
                                {entries.map((entry) => {
                              
                                    return (
                                        <tr key={entry.id}>
                                            <td style={{ display: 'flex' }}>
                                                <SelectInput
                                                    value={entry.byTo}
                                                    onChange={(value) => {
                                                        if (value) {
                                                            handleEntryChange(entry.id, 'byTo', value);
                                                        }
                                                    }}
                                                    options={[
                                                        { value: 'By', label: 'By' },
                                                        { value: 'To', label: 'To' },
                                                    ]}
                                                />
                                            </td>
                                            <td style={{ width: '30%', alignContent: "start", textAlign: "start" }}>
                                                <div style={{ height: errorsForFields.length > 0 ? '60px' : null }}>
                                                    <SearchableSelectInput
                                                        options={getAvailableLedgersForRow(entry.id)}
                                                        value={entry.ledgerAccountId}
                                                        onChange={(value) => handleEntryChange(entry.id, 'ledgerAccountId', value)}
                                                        placeholder={TRANSACTION_STRINGS.SELECT_LEDGER}
                                                        errorMessage={
                                                            errorsForFields.find(err => err.field === `ledgerAccountId_${entry.id}`)?.message ?? ''
                                                        }
                                                    />
                                                </div>
                                                <div style={{ marginTop: '10px' }}>
                                                    <Input
                                                        type="text"
                                                        value={entry.narration}
                                                        onChange={(e) => handleEntryChange(entry.id, 'narration', e.target.value)}
                                                        placeholder={TRANSACTION_STRINGS.NARRATION_DESCRIPTION}
                                                    />
                                                </div>
                                            </td>
                                            <td colSpan={2} className={styles.amountRowWrapper}>
                                                <div style={{ height: errorsForFields.length > 0 ? '60px' : null }} className={styles.amountInputsRow}>
                                                    <Input
                                                        type="number"
                                                        value={entry.debitAmount || ''}
                                                        onChange={(e) => {
                                                            const value = e.target.value;
                                                            if (validateAmount(value)) {
                                                                handleEntryChange(entry.id, 'debitAmount', parseFloat(value) || null);
                                                            }
                                                        }}
                                                        disabled={entry.byTo === 'To'}
                                                        placeholder="0.00"
                                                        onKeyDown={handleKeyDown}
                                                        onWheel={(e) => e.target.blur()}
                                                        min="0"
                                                        errorMessage={
                                                            errorsForFields.find(err => err.field === `debitAmount_${entry.id}`)?.message
                                                        }
                                                    />
                                                    <Input
                                                        type="number"
                                                        value={entry.creditAmount || ""}
                                                        onChange={(e) => {
                                                            const value = e.target.value;
                                                            if (validateAmount(value)) {
                                                                handleEntryChange(
                                                                    entry.id,
                                                                    "creditAmount",
                                                                    parseFloat(value) || null
                                                                );
                                                            }
                                                        }}
                                                        disabled={entry.byTo === "By"}
                                                        placeholder="0.00"
                                                        onKeyDown={handleKeyDown}
                                                        onWheel={(e) => e.target.blur()}
                                                        min="0"
                                                        errorMessage={
                                                            errorsForFields.find(
                                                                (err) =>
                                                                    err.field === `creditAmount_${entry.id}`
                                                            )?.message
                                                        }
                                                    />
                                                </div>

                                                <div className={styles.amountInWordsPerRow}>
                                                    {convertAmountToWords(entry.debitAmount || entry.creditAmount || 0)}
                                                </div>
                                            </td>
                                            <td >
                                                <div className={styles.rowActions}>
                                                    <button
                                                        type="button"
                                                        onClick={() => addEntryRow(entry.id)}
                                                        className={styles.actionButton}
                                                    >
                                                        <img src={AddCircular2} alt="Add" height={20} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => deleteEntryRow(entry.id)}
                                                        className={styles.actionButton}
                                                        disabled={entries.length <= 1}
                                                    >
                                                        <img src={Delete} alt="Delete" height={20} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}

                            </tbody>
                        </table>

                    </div>

                </div>
                <tr style={{ display: 'flex', justifyContent: 'space-evenly', alignItems: 'center' }}>
                    <td></td>
                    <td></td>
                    <td colSpan={3} className={styles.totalLabel}>Total</td>
                    <td className={styles.totalAmount}> Debit Total: {formatCurrency(totals.debit)}</td>
                    <td className={styles.totalAmount}> Credit Total: {formatCurrency(totals.credit)}</td>
                    <td></td>
                </tr>
            </div>
            <div className={styles.formSectionWrapperHeader}>
                <div className={styles.gridFormSection}>
                    <div className={styles.formField}>
                        <FileUploader
                            maxSizeInBytes={null}
                            acceptedFileTypes={[
                                "application/pdf",
                                "application/msword",
                                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                                "application/vnd.ms-excel",
                                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                                "image/jpeg",
                                "image/png",
                            ]}
                            onChange={(fileData: any) => {
                                handleFileChange(fileData);
                                // Clear error when user selects a file
                                if (fileError) setFileError("");
                            }}
                            value={file ? { file, previewUrl } : null}
                            url={previewUrl}
                        />
                        {fileError && <p className="text-input-error">{fileError}</p>}
                    </div>

                </div>
            </div>

            {/* Form Navigation Buttons */}
            <div className={styles.formNavigation}>
                <Button
                    type="button"
                    variant="tertiary"
                    tabIndex={-1}
                    onClick={resetForm}
                >
                    {STRINGS.RESET_FIELDS}
                </Button>
                <Button
                    type="button"
                    variant="secondary"
                    onClick={clearFields}
                    tabIndex={-1}
                >
                    {STRINGS.CLEAR_FIELD}
                </Button>
                <Button
                    type="button"
                    variant="secondary"
                    onClick={() => submitForm('DRAFT')}
                >
                    {STRINGS.SAVE_DRAFT}
                </Button>
                <Button
                    type="button"
                    onClick={() => submitForm('SUBMIT')}
                >
                    {STRINGS.SUBMIT}
                </Button>
            </div>
            <JvValidationErrorPopup
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                errors={errors}
            />
            <JvSuccessPopup
                title={STRINGS.Jv_ADDED_MSG}
                desc={STRINGS.Jv_MSG_DESC}
                onGoHome={navigateToDashboard}
                isActive={isSubmitDone}
                data={submitResponseData}
                onAddNew={addNew}
            />
            {UnsavedChangesPopup}
        </div>
    );
}

export default JvForm;
