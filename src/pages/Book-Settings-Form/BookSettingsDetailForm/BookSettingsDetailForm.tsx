import React, { useRef, useState, useEffect } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { lockScroll, unlockScroll } from "../../../shared/utilities/functions/scrollLock";
import { useKeyboardFocusNavigation } from "../../../shared/utilities/functions/useKeyboardFocusNavigation";
import { useIsTabletView } from "../../../shared/utilities/hooks/useIsTabletView";
import { useManualScrollDetection } from "../../../shared/utilities/hooks/useManualScrollDetection";
import { useScrollObserver } from "../../../shared/utilities/hooks/useScrollObserver";
import axiosInstance, { endpoints } from "../../../utils/axios";
import BookSettingsHeader from "../../Dashboard-BookSettings/Components/BookSettingsHeader/BookSettingsHeader";
import { jsonSchemaModel } from "../model/json-schema.model";
import styles from './BookSettingsDetailForm.module.css'
import ShareEntry from "../../ResourceEnrichmentDetails/components/ShareEntry/ShareEntry";
import {
    EntityState,
    TabName
} from "../../../core/utilities/enums/core.enum";
import { getBookData } from "../../BookSettingsResourceDetails/utilities/services/books-service";
import { useBreadcrumb } from "../../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { ROUTES } from "../../../core/utilities/constants/routes.tsx";
import { tabBreadcrumbMapBook } from "../../../core/utilities/constants/Tabs-constants.tsx";
import { ledgerHeadId } from "../../../shared/utilities/constants/shared.constant.ts";
import {BOOKS_STRINGS} from "../utilities/books-strings.tsx";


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


interface BookSettingsFormProps {
    isEditMode?: boolean;
}

const BookSettingsDetailForm: React.FC<BookSettingsFormProps> = () => {

    const [searchParams] = useSearchParams();
    const bookId = searchParams.get("bookId");
    const isActive = searchParams.get("isActive");

    const contentRef = useRef<HTMLDivElement | null>(null);
    const isTabletView = useIsTabletView();
    const { isManuallyClicked, setIsManuallyClicked, setProgrammaticScroll } = useManualScrollDetection({
        contentRef,
    });
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [pdfFormateData, setPdfFormateData] = useState<any>(null);
    const [currentStep, setCurrentStep] = useState(BOOKS_STRINGS.PRIMARY_INFO_SECTION);
    const baseSections = [
        { id: BOOKS_STRINGS.PRIMARY_INFO_SECTION, title: BOOKS_STRINGS.PRIMARY_INFO_SECTION_TITLE },
    ];
    const [formSections, setFormSections] = useState(baseSections);
    const [bookTypeValue, setBookTypeValue] = useState([]);
    const [branchFormData, setBranchFormData] = useState<any>(jsonSchemaModel);
    const [showShareEntry, setShowShareEntry] = useState(false);
    const [bookType, setBookType] = useState<string>("")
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
    const [cashLedger, setCashLedger] = useState<any>(null);

    const navigate = useNavigate();

    const { setBreadcrumbs } = useBreadcrumb();
    const tab = searchParams.get("mainTab");
    const location = useLocation();

    useEffect(() => {
        // Get the current tab from state or URL
        const currentTab = tab || searchParams.get("mainTab") || TabName.DASHBOARD;

        // Base breadcrumbs
        const baseCrumbs = [
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            { label: ROUTE_LABELS[ROUTES.BOOK_SETTINGS], link: ROUTES.BOOK_SETTINGS },
        ];

        // Optional dynamic breadcrumb based on currentTab
        const dynamicCrumb = tabBreadcrumbMapBook[currentTab]
            ? [
                {
                    label: tabBreadcrumbMapBook[currentTab].label,
                    link: tabBreadcrumbMapBook[currentTab].link,
                },
            ]
            : [];

        // Last breadcrumb (active)
        const lastCrumb = [
            ...(location && location.state && location.state.from === "profileDetail"
                ? [{
                    label: ROUTE_LABELS[ROUTES.BOOK_SETTING_DETAIL],
                    link: `${ROUTES.BOOK_SETTING_DETAIL}?mainTab=${tab}&screenName=${EntityState.BOOK_SETTING}&bookId=${bookId}`
                }]
                : []),
            { label: ROUTE_LABELS[ROUTES.BOOK_SETTING_DETAILS_FORM], active: true }
        ];

        setBreadcrumbs([...baseCrumbs, ...dynamicCrumb, ...lastCrumb]);
    }, [tab, searchParams, setBreadcrumbs]);



    useEffect(() => {
        lockScroll();
        return () => {
            unlockScroll();
        };
    }, []);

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
            console.log(error);
        }
    };
    useEffect(() => {
        getBookTypeListApi();
    }, []);

    useEffect(() => {
        if (formData.bookTypeId) {
            const selectedBookType: any = bookTypeValue.find((bookType: any) => bookType.displayValue === formData.bookTypeId);
            console.log("selectedBookType", selectedBookType)
            setBookType(selectedBookType?.displayName)
            getPdfFormateDDLApi(selectedBookType?.pdfCode);
        }
    }, [formData.bookTypeId, bookTypeValue]);

    useEffect(() => {
        getBookDetailsApi();
    }, [bookId]);

    useEffect(() => {
        if (formData.cashLedgerId){
            getledgerDDLApi()
        }
    }, [formData.cashLedgerId])



    const getBookDetailsApi = async () => {
        try {
            const response = await getBookData({
                bookId: bookId ?? "",
                isActive: isActive ?? true,
            });
            const res = response.data;
            if (res.rcode === 200 && res.rdata) {
                const data = {
                    ...formData,
                    bookId: res.rdata.bookId ?? '',
                    bookName: res.rdata.bookName ?? '',
                    bookTypeId: res.rdata.bookTypeId ?? '',
                    ledgerAccountCode: res.rdata.ledgerAccountCode ?? '',
                    openBalance: res.rdata.openingBalance ?? '',
                    openBalanceType: res.rdata.openingBalanceType ?? '',
                    invoiceFormatId: res.rdata.printFormatId ?? '',
                    defaultPayMode: res.rdata.defaultPayMode ?? '',
                    cashLedgerId: res.rdata.cashLedgerId ?? '',
                    serialNoPrefix: res.rdata.invoicePrefix ?? '',
                    serialNoMode: res.rdata.invoiceMode ?? '',
                    rateType: res.rdata.rateType ?? '',
                    lotSetting: res.rdata.lotSetting ?? '',
                    NegativeStkAllowed: res.rdata.negativeStkAllowed ?? '',
                    rulesRegulations: res.rdata.description ?? '',
                    agentSelection: res.rdata.agentRequired ?? '',
                    empSelection: res.rdata.employeeRequired ?? '',
                    rateSource: res.rdata.rateSource ?? '',
                    projectSelection: res.rdata.projectSelection ?? '',
                    locGdownAllowed: res.rdata.godownSelection ?? '',
                    emailTemplateId: res.rdata.emailTemplateId ?? '',
                    smsTemplateId: res.rdata.smsTemplateId ?? '',
                    zeroRateProductAllowed: res.rdata.zeroRateProductAllowed ?? '',
                    tdsApplicable: res.rdata.tdsApplicable ?? '',
                    backDateEntryAllowed: res.rdata.backDateEntryAllowed ?? '',
                    customerInfoRequiredCashBill: res.rdata.customerInfoRequiredCashBill ?? '',
                    formulaList: res.rdata.formulaList ?? [],
                    flowDetailRequestDtoList: (res?.rdata?.responseDtoList ?? [])
                        .sort((a, b) => (a.stepOrder ?? 0) - (b.stepOrder ?? 0)),
                    json: res.rdata.json
                };
                // Set form data
                setFormData(data);
                setBranchFormData(res?.rdata?.json);
                if (res.rdata.bookTypeId) {
                    const selectedBookType: any = bookTypeValue.find(
                        (bookType: any) => bookType.displayValue === res.rdata.bookTypeId
                    );
                    console.log("selectedBookType", selectedBookType)

                }
                // Build dynamic sections
                const dynamicSections = data.flowDetailRequestDtoList.map(f => ({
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
            console.error("Error fetching data:", error);
        }
    };

    const getPdfFormateDDLApi = async (code: string) => {
        if (!code) return;
        try {
            const response = await axiosInstance.get(`${endpoints.pdfFormate.getPdfFormate}?code=${code}`);
            const res = response.data;
            if (res.rcode === 200 && res.rdata) {
                console.log("data", res?.rdata)

                const selectedPdfFormat: any = res?.rdata.find((data: any) => data.pdfFormatId === formData.invoiceFormatId);
                console.log("selectedPdfFormat", selectedPdfFormat)
                setPdfFormateData(selectedPdfFormat.name);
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
                console.log("data in cash", res?.rdata)
                console.log("cashID", formData.cashLedgerId)
                const selectedCashLedger: any = res?.rdata.find((data: any) => data.ledgerAccountId === formData.cashLedgerId);
                console.log("selectedCashLedger", selectedCashLedger)
                setCashLedger(selectedCashLedger.accountName);
            }
        } catch (error) {
            console.error("Error fetching PDF format data:", error);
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


    return (
        <>
            <BookSettingsHeader
                bookDataSetting={formData}
                setShowShareEntry={setShowShareEntry}
                isActive={isActive}
            />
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
                        <form>
                            <div id="step-primaryInformation" className="formSectionAnchor">
                                <div className={styles.formSectionWrapper}>
                                    <h3>Primary Information</h3>
                                    <div className={styles.gridFormSection}>
                                        <div className="field-wrapper">
                                            <div className="field-label-book-setting-text">
                                                {BOOKS_STRINGS.BOOK_NAME}
                                            </div>
                                            <div className="field-value-book-setting-text">{formData.bookName || '-'}</div>
                                        </div>
                                        <div className="field-wrapper">
                                            <div className="field-label-book-setting-text">
                                                {BOOKS_STRINGS.BOOK_TYPE}
                                            </div>
                                            <div className="field-value-book-setting-text">{bookType || '-'}</div>
                                        </div>
                                        <div className="field-wrapper">
                                            <div className="field-label-book-setting-text">
                                                {BOOKS_STRINGS.OPENING_BALANCE}
                                            </div>
                                            <div className="field-value-book-setting-text">{formData.openBalance || '-'}</div>
                                        </div>
                                        <div className="field-wrapper">
                                            <div className="field-label-book-setting-text">
                                                {BOOKS_STRINGS.OPENING_BALANCE_TYPE}
                                            </div>
                                            <div className="field-value-book-setting-text">{formData.openBalanceType || '-'}</div>
                                        </div>
                                        <div className="field-wrapper">
                                            <div className="field-label-book-setting-text">
                                                {BOOKS_STRINGS.LEDGER_ACCOUNT_CODE}
                                            </div>
                                            <div className="field-value-book-setting-text">{formData.ledgerAccountCode || '-'}</div>
                                        </div>
                                        <div className="field-wrapper">
                                            <div className="field-label-book-setting-text">
                                                {BOOKS_STRINGS.INVOICE_FORMAT}
                                            </div>
                                            <div className="field-value-book-setting-text">{pdfFormateData || '-'}</div>
                                        </div>
                                        <div className="field-wrapper">
                                            <div className="field-label-book-setting-text">
                                                {BOOKS_STRINGS.RATE}
                                            </div>
                                            <div className="field-value-book-setting-text">{formData.rateType || '-'}</div>
                                        </div>
                                        <div className="field-wrapper">
                                            <div className="field-label-book-setting-text">
                                                {BOOKS_STRINGS.NEGATIVE_STOCK_ALLOWED}
                                            </div>
                                            <div className="field-value-book-setting-text">{formData.NegativeStkAllowed ? 'Yes' : "No" || '-'}</div>
                                        </div>


                                        <div className="field-wrapper">
                                            <div className="field-label-book-setting-text">
                                                {BOOKS_STRINGS.RATE_SOURCE}
                                            </div>
                                            <div className="field-value-book-setting-text">{formData.rateSource || '-'}</div>
                                        </div>
                                        <div className="field-wrapper">
                                            <div className="field-label-book-setting-text">
                                                {BOOKS_STRINGS.PROJECT_SELECTION}
                                            </div>
                                            <div className="field-value-book-setting-text">{formData.projectSelection ? 'Yes' : "No" || '-'}</div>
                                        </div>


                                        <div className="field-wrapper">
                                            <div className="field-label-book-setting-text">
                                                {BOOKS_STRINGS.TDS_APPLICABLE}
                                            </div>
                                            <div className="field-value-book-setting-text">{formData.tdsApplicable ? 'Yes' : "No" || '-'}</div>
                                        </div>
                                        <div className="field-wrapper">
                                            <div className="field-label-book-setting-text">
                                                {BOOKS_STRINGS.BACK_DATE_ENTRY_ALLOWED}
                                            </div>
                                            <div className="field-value-book-setting-text">{formData.backDateEntryAllowed || '-'}</div>
                                        </div>
                                        <div className="field-wrapper">
                                            <div className="field-label-book-setting-text">
                                                {BOOKS_STRINGS.FORMULA}
                                            </div>
                                            <div className="field-value-book-setting-text">{formData.formulaList.length === 0 ? "-" : formData.formulaList.join(',') || '-'}</div>
                                        </div>
                                        <div className="field-wrapper">
                                            <div className="field-label-book-setting-text">
                                                {BOOKS_STRINGS.DESCRIPTION}
                                            </div>
                                            <div className="field-value-book-setting-text">{formData.rulesRegulations || '-'}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="formSectionAnchor">
                                {formData.flowDetailRequestDtoList.map((entry) => (
                                    <div id={`step-${entry?.stepName.replace(/\s+/g, '')}`}  key={entry?.id} style={{marginBottom: '24px'}} className={styles.formSectionWrapper}>
                                        <h3>{entry?.stepName ?? "-"}</h3>
                                        <div className={styles.gridFormSection}>
                                            <div className="field-wrapper">
                                                <div className="field-label-book-setting-text">
                                                    Active
                                                </div>
                                                <div className="field-value-book-setting-text">{entry.active ? "Yes" : "No"}</div>
                                            </div>
                                            <div className="field-wrapper">
                                                <div className="field-label-book-setting-text">
                                                    Required
                                                </div>
                                                <div className="field-value-book-setting-text">{entry?.required ? "Yes" : "No"}</div>
                                            </div>
                                            <div className="field-wrapper">
                                                <div className="field-label-book-setting-text">
                                                    Qc Allowed
                                                </div>
                                                <div className="field-value-book-setting-text">{entry.qcAllowed ? "Yes" : "No"}</div>
                                            </div>
                                            <div className="field-wrapper">
                                                <div className="field-label-book-setting-text">
                                                    {BOOKS_STRINGS.DEFAULT_PAYMENT_MODE}
                                                </div>
                                                <div className="field-value-book-setting-text">{entry?.defaultPayMode || '-'}</div>
                                            </div>
                                            <div className="field-wrapper">
                                                <div className="field-label-book-setting-text">
                                                    {BOOKS_STRINGS.DEFAULT_CASHBOOK}
                                                </div>
                                                <div className="field-value-book-setting-text">{entry?.cashLedger || '-'}</div>
                                            </div>
                                            <div className="field-wrapper">
                                                <div className="field-label-book-setting-text">
                                                    {BOOKS_STRINGS.INVOICE_NO_PREFIX}
                                                </div>
                                                <div className="field-value-book-setting-text">{entry?.serialNoPrefix || '-'}</div>
                                            </div>
                                            <div className="field-wrapper">
                                                <div className="field-label-book-setting-text">
                                                    {BOOKS_STRINGS.INVOICE_NO_MODE}
                                                </div>
                                                <div className="field-value-book-setting-text">{entry?.serialNoMode || '-'}</div>
                                            </div>
                                            <div className="field-wrapper">
                                                <div className="field-label-book-setting-text">
                                                    {BOOKS_STRINGS.AGENT_SELECTION}
                                                </div>
                                                <div className="field-value-book-setting-text">{entry?.agentSelection ? 'Yes' : "No" || '-'}</div>
                                            </div>
                                            <div className="field-wrapper">
                                                <div className="field-label-book-setting-text">
                                                    {BOOKS_STRINGS.EMPLOYEE_SELECTION}
                                                </div>
                                                <div className="field-value-book-setting-text">{entry?.empSelection ? 'Yes' : "No" || '-'}</div>
                                            </div>

                                            <div className="field-wrapper">
                                                <div className="field-label-book-setting-text">
                                                    {BOOKS_STRINGS.TERMS_AND_CONDITION}
                                                </div>
                                                <div className="field-value-book-setting-text">{entry?.termConditions|| '-'}</div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                        </form>
                    </div>
                </div>
                {
                    showShareEntry && <ShareEntry
                        isActive={showShareEntry}
                        onCancel={() => setShowShareEntry(false)}
                        resourceId={bookId}
                        resourceType={EntityState.BOOK_SETTING}
                    />
                }
            </div>
        </>
    );
};

export default BookSettingsDetailForm;