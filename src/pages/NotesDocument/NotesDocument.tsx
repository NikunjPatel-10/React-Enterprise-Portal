import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import "./NotesDocument.css";
import NotesHeader from "./components/NotesHeader/NotesHeader";
import NotesDocHeader from "./components/NotesDocHeader/NotesDocHeader";
import Tabs from "../../shared/components/Tab/Tabs";
import AddNoteForm from "./components/AddNoteForm/AddNoteForm";
import NotesDocGrid from "./components/NotesDocGrid/NotesDocGrid";
import AddDocumentForm from "./components/AddDocument/AddDocument";
import Pagination from "../../shared/components/Pagination/Pagination";
import {
    deleteDocument,
    deleteNote,
    getAllDocuments,
    getAllNotes,
} from "./utilities/services/notes-document.service";
import {
    deleteResourceInfo,
    documentData,
    notesData,
} from "./utilities/model/notes-document.model";
import NotesTable from "./components/NotesTable/NotesTable";
import DocumentTable from "./components/DocumentTable/DocumentTable";
import { getBranchFormDraft } from "../Branch-Form/utilities/services/branch-form.service.ts";
import { getCustomerFormDraft } from "../Customer-Form/utilities/services/customer-form.service.ts";
import { getEmployeeFormDraft } from "../Employee-Form/utilities/services/employee-form.service.ts";
import { getVendorFormDraft } from "../Vendor-Form/utilities/services/vendor-form.service.ts";
import { findPrimaryContact } from "../../shared/utilities/helpers/contactHelpers";
import { DeletePopup, DocumentPopup, NotePopup } from "../../shared/components/Popups/Popups.ts";
import { EntityState, TabName } from "../../core/utilities/enums/core.enum.ts";
import { STRINGS } from "../../core/utilities/constants/strings.tsx";
import { getBookData } from "../BookSettingsResourceDetails/utilities/services/books-service.ts";
import { useBreadcrumb } from "../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import {
    tabBreadcrumbMap, tabBreadcrumbMapBook,
    tabBreadcrumbMapCustomer, tabBreadcrumbMapEmployee, tabBreadcrumbMapJv, tabBreadcrumbMapInvoice,tabBreadcrumbMapProduct,
    tabBreadcrumbMapVendor
} from "../../core/utilities/constants/Tabs-constants.tsx";
import axiosInstance, { endpoints } from "../../utils/axios.ts";
import { CheckRolesAccessForLoggedInUser, DOCUMENT_ADD_ROLE, NOTE_ADD_ROLE, ORG_ADMIN_ROLE } from "../../core/components/routes/RoleConstants.ts";
import { lockScroll, unlockScroll } from "../../shared/utilities/functions/scrollLock.ts";


const NotesDocument = () => {
    const [queryParams, setQueryParams] = useSearchParams();
    const notesOrDoc = queryParams.get('notesOrDoc');
    const screenName = queryParams.get('screenName');
    const approvedId = queryParams.get('approvedId');
    const isActive = queryParams.get('isActive');
    const bookId = queryParams.get('bookId');
    const navigate = useNavigate()
    const location = useLocation();
    const nodeData = location.state;

    const [activeTab, setActiveTab] = useState<string>(
        queryParams.get("tab") || notesOrDoc || "Notes"
    );
    const [viewType, setViewType] = useState<"list" | "grid">(() =>
        queryParams.get("view") === "grid" ? "grid" : "list"
    );
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(25);
    const [searchParam, setSearchParam] = useState("");
    const [sortBy, setSortBy] = useState("updatedAt");
    const [sortDir, setSortDir] = useState<"ASC" | "DESC">("DESC");
    const [totalRecords, setTotalRecords] = useState(0);
    const [openDeleteNotePopup, setOpenDeleteNotePopup] =
        useState<boolean>(false);
    const [openDeleteDocumentPopup, setOpenDeleteDocumentPopup] =
        useState<boolean>(false);
    const [loading, setLoading] = useState(false);
    const [singleNoteData, setSingleNoteData] = useState<notesData | null>(null);
    const { setBreadcrumbs } = useBreadcrumb();
    const tab = queryParams.get("mainTab");

    const [resourceInfo, setResourceInfo] = useState<deleteResourceInfo>({
        noteId: '',
        documentId: '',
        resourceId: '',
        resource: ''
    });
    const [showNotePopup, setShowNotePopup] = useState<boolean>(false);
    const [notes, setNotes] = useState<notesData[]>([]);
    const [documentsData, setDocumentsData] = useState<documentData[]>([]);
    const [singleDocumentData, setSingleDocumentData] =
        useState<documentData | null>(null);
    const [documentId, setDocumentId] = useState<string>("");
    const [showDocumentPopup, setShowDocumentPopup] = useState<boolean>(false);
    const totalPages = Math.ceil(totalRecords / rowsPerPage);
    const [selectedUserIds, setSelectedUserIds] = useState('');
    const [selectedFileTypes, setSelectedFileTypes] = useState<string>("");
    const [editMode, setEditMode] = useState(false);
    const [contactInfoSection, setContactInfoSection] = useState({
        contactPersonName: "",
        phoneNumber: "",
        emailAddress: "",
        code: "",
        type: "",
        gstNumber: "",
        panNumber: "",
        title: "",
        status: "",
        ownership: "",
        comment: "",
    });


    const [booksInfoSection, setBooksInfoSection] = useState({
        bookName: '',
        openBalance: '',
        openBalanceType: ''
    })
    const [deleteMode, setDeleteMode] = useState(false);


useEffect(() => {
 lockScroll();
 return () => {
  unlockScroll();   
 }
}, []);

    // Keep URL in sync when user changes tab
useEffect(() => {
    setQueryParams(prev => {
        if (activeTab === "Notes") {
            prev.delete("tab"); // optional: clean URL
        } else {
            prev.set("tab", activeTab);
        }
        return prev;
    });
}, [activeTab, setQueryParams]);

// Keep URL in sync when user changes view (list/grid)
useEffect(() => {
    setQueryParams(prev => {
        if (viewType === "list") {
            prev.delete("view"); // optional: cleaner URL
        } else {
            prev.set("view", viewType);
        }
        return prev;
    });
}, [viewType, setQueryParams]);

    useEffect(() => {
        // Get the current tab from state or URL
        const currentTab = tab || queryParams.get("mainTab") || TabName.DASHBOARD;

        // Base breadcrumbs
        const baseCrumbs = [
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            {
                label: screenName === EntityState.BRANCH_APPROVED
                    ? ROUTE_LABELS[ROUTES.BRANCH_DASHBOARD]
                    : screenName === EntityState.CUSTOMER_APPROVED
                        ? ROUTE_LABELS[ROUTES.CUSTOMER_DASHBOARD]
                        : screenName === EntityState.VENDOR_APPROVED
                            ? ROUTE_LABELS[ROUTES.VENDOR_DASHBOARD]
                            : screenName === EntityState.BOOK_SETTING
                                ? ROUTE_LABELS[ROUTES.BOOK_SETTINGS]
                                : screenName === EntityState.PRODUCT_APPROVED
                                    ? ROUTE_LABELS[ROUTES.PRODUCT_DASHBOARD]
                                    : screenName === EntityState.JOURNAL_APPROVED
                                        ? ROUTE_LABELS[ROUTES.JV_DASHBOARD]
                                        :screenName === EntityState.INVOICE_APPROVED
                                        ? ROUTE_LABELS[ROUTES.INVOICE_DASHBOARD]
                                        : ROUTE_LABELS[ROUTES.EMPLOYEE_DASHBOARD],
                link: screenName === EntityState.BRANCH_APPROVED
                    ? ROUTES.BRANCH_DASHBOARD
                    : screenName === EntityState.CUSTOMER_APPROVED
                        ? ROUTES.CUSTOMER_DASHBOARD
                        : screenName === EntityState.VENDOR_APPROVED
                            ? ROUTES.VENDOR_DASHBOARD
                            : screenName === EntityState.BOOK_SETTING
                                ? ROUTES.BOOK_SETTINGS
                                : screenName === EntityState.PRODUCT_APPROVED
                                    ? ROUTES.PRODUCT_DASHBOARD
                                    : screenName === EntityState.JOURNAL_APPROVED
                                        ? ROUTES.JV_DASHBOARD
                                        :screenName === EntityState.INVOICE_APPROVED
                                        ? ROUTES.INVOICE_DASHBOARD
                                        : ROUTES.EMPLOYEE_DASHBOARD
            },
        ];

        // Optional dynamic breadcrumb based on currentTab

        let dynamicCrumb: { label: string; link: string }[] = [];

        if (screenName === EntityState.BRANCH_APPROVED) {
            dynamicCrumb = [
                {
                    label: tabBreadcrumbMap[currentTab].label,
                    link: tabBreadcrumbMap[currentTab].link,
                },
            ];
        } else if (screenName === EntityState.CUSTOMER_APPROVED) {
            dynamicCrumb = [
                {
                    label: tabBreadcrumbMapCustomer[currentTab].label,
                    link: tabBreadcrumbMapCustomer[currentTab].link,
                },
            ];
        } else if (screenName === EntityState.VENDOR_APPROVED) {
            dynamicCrumb = [
                {
                    label: tabBreadcrumbMapVendor[currentTab].label,
                    link: tabBreadcrumbMapVendor[currentTab].link,
                },
            ];
        } else if (screenName === EntityState.BOOK_SETTING) {
            dynamicCrumb = [
                {
                    label: tabBreadcrumbMapBook[currentTab].label,
                    link: tabBreadcrumbMapBook[currentTab].link,
                },
            ];
        } else if (screenName === EntityState.EMPLOYEE_APPROVED) {
            dynamicCrumb = [
                {
                    label: tabBreadcrumbMapEmployee[currentTab].label,
                    link: tabBreadcrumbMapEmployee[currentTab].link,
                },
            ];
        } else if (screenName === EntityState.PRODUCT_APPROVED) {
            dynamicCrumb = [
                {
                    label: tabBreadcrumbMapProduct[currentTab].label,
                    link: tabBreadcrumbMapProduct[currentTab].link,
                },
            ];
        } else if (screenName === EntityState.JOURNAL_APPROVED) {
            dynamicCrumb = [
                {
                    label: tabBreadcrumbMapJv[currentTab].label,
                    link: tabBreadcrumbMapJv[currentTab].link,
                },
            ];
        }else if (screenName === EntityState.INVOICE_APPROVED) {
            dynamicCrumb =  [
                {
                    label: tabBreadcrumbMapInvoice[currentTab].label,
                    link: tabBreadcrumbMapInvoice[currentTab].link,
                },
            ];
        }


        // Last breadcrumb (active)
        const lastCrumb = [
            ...(location && location.state && location.state.from === "profileDetail"
                ? [{
                    label: screenName === EntityState.BRANCH_APPROVED
                        ? ROUTE_LABELS[ROUTES.BRANCH_DETAILS]
                        : screenName === EntityState.CUSTOMER_APPROVED
                            ? ROUTE_LABELS[ROUTES.CUSTOMER_DETAILS]
                            : screenName === EntityState.VENDOR_APPROVED
                                ? ROUTE_LABELS[ROUTES.VENDOR_DETAILS]
                                : screenName === EntityState.BOOK_SETTING
                                    ? ROUTE_LABELS[ROUTES.BOOK_SETTING_DETAIL]
                                    : screenName === EntityState.PRODUCT_APPROVED
                                        ? ROUTE_LABELS[ROUTES.PRODUCT_DETAIL]
                                        : screenName === EntityState.JOURNAL_APPROVED
                                            ? ROUTE_LABELS[ROUTES.jv_DETAILS]
                                            :screenName === EntityState.INVOICE_APPROVED
                                            ? ROUTE_LABELS[ROUTES.INVOICE_DETAILS]
                                            : ROUTE_LABELS[ROUTES.EMPLOYEE_DETAILS],
                    link: screenName === EntityState.BRANCH_APPROVED
                        ? `${ROUTES.BRANCH_DETAILS}??mainTab=${tab}&screenName=${screenName}&approvedId=${approvedId}`
                        : screenName === EntityState.CUSTOMER_APPROVED
                            ? `${ROUTES.CUSTOMER_DETAILS}??mainTab=${tab}&screenName=${screenName}&approvedId=${approvedId}`
                            : screenName === EntityState.VENDOR_APPROVED
                                ? `${ROUTES.VENDOR_DETAILS}??mainTab=${tab}&screenName=${screenName}&approvedId=${approvedId}`
                                : screenName === EntityState.BOOK_SETTING
                                    ? `${ROUTES.BOOK_SETTING_DETAIL}??mainTab=${tab}&screenName=${screenName}&bookId=${bookId}`
                                    : screenName === EntityState.PRODUCT_APPROVED
                                        ? `${ROUTES.PRODUCT_DETAIL}??mainTab=${tab}&screenName=${screenName}&approvedId=${approvedId}`
                                        : screenName === EntityState.JOURNAL_APPROVED
                                            ? `${ROUTES.jv_DETAILS}??mainTab=${tab}&screenName=${screenName}&approvedId=${approvedId}`
                                            :screenName === EntityState.INVOICE_APPROVED
                                            ? `${ROUTES.INVOICE_DETAILS}??mainTab=${tab}&screenName=${screenName}&approvedId=${approvedId}`
                                            : `${ROUTES.EMPLOYEE_DETAILS}??mainTab=${tab}&screenName=${screenName}&approvedId=${approvedId}`

                }]
                :  location && location.state && location.state.from === "editForm" ? [{
label: screenName === EntityState.INVOICE_APPROVED
                        ? ROUTE_LABELS[ROUTES.INVOICE_UPDATE]
                        : '',
                    link:screenName === EntityState.INVOICE_APPROVED
                        ? `${ROUTES.INVOICE_UPDATE}?mainTab=${tab}&screenName=${screenName}&approvedId=${approvedId}`
                        : '',
                }] : []),
            {
                label: screenName === EntityState.BRANCH_APPROVED
                    ? ROUTE_LABELS[ROUTES.BRANCH_NOTES_DOCUMENT]
                    : screenName === EntityState.CUSTOMER_APPROVED
                        ? ROUTE_LABELS[ROUTES.CUSTOMER_NOTES_DOCUMENT]
                        : screenName === EntityState.VENDOR_APPROVED
                            ? ROUTE_LABELS[ROUTES.VENDOR_NOTES_DOCUMENT]
                            : screenName === EntityState.BOOK_SETTING
                                ? ROUTE_LABELS[ROUTES.BOOK_SETTINGS_NOTES_DOCUMENT]
                                : screenName === EntityState.PRODUCT_APPROVED
                                    ? ROUTE_LABELS[ROUTES.PRODUCT_NOTES_DOCUMENT]
                                    : screenName === EntityState.JOURNAL_APPROVED
                                        ? ROUTE_LABELS[ROUTES.jv_NOTES_DOCUMENT]
                                        :screenName === EntityState.INVOICE_APPROVED
                                        ? ROUTE_LABELS[ROUTES.INVOICE_NOTES_DOCUMENT]
                                        : ROUTE_LABELS[ROUTES.EMPLOYEE_NOTES_DOCUMENT],
                active: true
            }
        ];

        setBreadcrumbs([...baseCrumbs, ...dynamicCrumb, ...lastCrumb]);
    }, [tab, queryParams, setBreadcrumbs]);




    // notes
    useEffect(() => {
        if (activeTab === "Notes") {
            if (searchParam) {
                const timer = setTimeout(() => {
                    if (searchParam.length > 0) {
                        fetchNotes();
                    }
                }, 500);
                return () => clearTimeout(timer);
            } else {
                fetchNotes();
            }
        }
    }, [
        searchParam,
        sortBy,
        sortDir,
        currentPage,
        rowsPerPage,
        activeTab,
        selectedUserIds,
    ]);


    useEffect(() => {
        if (activeTab === "Documents") {
            if (searchParam) {
                const timer = setTimeout(() => {
                    if (searchParam.length > 0) {
                        fetchDocuments();
                    }
                }, 500);
                return () => clearTimeout(timer);
            } else {
                fetchDocuments();
            }
        }
    }, [
        searchParam,
        sortBy,
        sortDir,
        currentPage,
        rowsPerPage,
        activeTab,
        selectedUserIds,
        selectedFileTypes,
    ]);


    useEffect(() => {
        setSelectedUserIds('');
        setSelectedFileTypes("");
    }, [activeTab]);


    /**
     * Reset note and document data when pagination changes
     */
    useEffect(() => {
        setSingleNoteData(null);
        setSingleDocumentData(null);
    }, [rowsPerPage, currentPage]);


    /// DRAFT API CALL FUNCTION FOR VENDOR,CUSTOMER,EMPLOYEE,BRANCH


    useEffect(() => {
        if (approvedId && (screenName === EntityState.BRANCH_APPROVED)) {
            getBranchDraftApi("", approvedId);
        } else if (approvedId && (screenName === EntityState.CUSTOMER_APPROVED)) {
            getCustomerDraftApi("", approvedId);
        } else if (approvedId && (screenName === EntityState.EMPLOYEE_APPROVED)) {
            getEmployeeDraftApi("", approvedId);
        } else if (approvedId && (screenName === EntityState.VENDOR_APPROVED)) {
            getVendorDraftApi("", approvedId);
        } else if (screenName === EntityState.JOURNAL_APPROVED){
            getByIdJvData("", approvedId);
        }
        if (screenName === EntityState.BOOK_SETTING) {
            getBookDataApi(bookId, isActive)
        }
        if (screenName === EntityState.PRODUCT_APPROVED) {
            setContactInfoSection({
                contactPersonName: nodeData?.productData?.productName ?? '',
                phoneNumber: '',
                emailAddress: '',
                code: nodeData?.productData?.productCode,
                type: '',
                gstNumber: '',
                panNumber: '',
                title: nodeData?.productData?.productName ?? '',
                status: nodeData?.productData?.status ?? '',
                ownership: '',
                comment: nodeData?.productData?.comment ?? ''
            })
        }
    }, []);


    const getByIdJvData = async (id: any, mastId: any) => {
        try {
            const response = await axiosInstance.post(`${endpoints.jvFormApis.journalGetById}`, {
                journalDraftId: id ?? "",
                journalMastId: mastId ?? '',
            });
            const res = response?.data;
            if (res.rcode === 200 && res.rdata) {
                const data = res.rdata;
                setContactInfoSection({
                    contactPersonName: data?.voucherNumber ?? '',
                    code: "",
                    comment: '',
                    emailAddress: '',
                    gstNumber: '',
                    panNumber: '',
                    phoneNumber: '',
                    status: '',
                    title: data?.voucherNumber ?? '',
                    type: '',
                    ownership: '',
                })
            }
        } catch (err) {
            console.error("Error fetching journal by ID:", err);
        }
    };


    /**
     * Handle tab change between Notes and Documents
     * Resets pagination to first page when switching tabs
     * @param label - The tab label to switch to
     */
    const handleTabChange = (label: string) => {
        setActiveTab(label);
        setSortDir('DESC');
        setSortBy('updatedAt');
        setActiveTab(label);
        setCurrentPage(1);
        setSingleNoteData(null);
        setSingleDocumentData(null);
        setEditMode(false);
    };


    /**
     * Fetch all notes data with pagination and filtering
     * Updates the notes state and total records count
     */
    const fetchNotes = async () => {
        try {
            const payload = {
                searchParam,
                page: currentPage,
                pageSize: rowsPerPage,
                userId: selectedUserIds,
                resourceType: screenName ?? '',
                resourceId: bookId ?? approvedId ?? '',
                sortBy:sortBy,
                sortDir:sortDir,
            };


            const response = await getAllNotes(payload);
            const res = response.data;


            if (res.rcode === 200) {
                setNotes(res.rdata);
                setTotalRecords(res.pagination.totalRecords || 0);
                setDeleteMode(false);
            }
        } catch (error) {
            console.error("Error fetching notes:", error);
        }
    };


    /**
     * Fetch all document data with pagination and filtering
     * Updates the documentsData state and total records count
     */
    const fetchDocuments = async () => {
        try {
            const payload = {
                searchParam,
                page: currentPage,
                pageSize: rowsPerPage,
                userId: selectedUserIds,
                extension: selectedFileTypes ?? '',
                resourceType: screenName ?? '',
                resourceId: bookId ?? approvedId ?? '',
                sortBy:sortBy,
                sortDir:sortDir,
            };


            const response = await getAllDocuments(payload);
            const res = response.data;


            if (res.rcode === 200) {
                setDocumentsData(res.rdata);
                setTotalRecords(res.pagination.totalRecords || 0);
                setDeleteMode(false);
            }
        } catch (error) {
            console.error("Error fetching documents:", error);
        }
    };


    /** --------------------------------------------------------------
     *  View a single note → push the required query-params and open popup
     *  -------------------------------------------------------------- */
    const handleNoteDetails = (data: notesData) => {
        // 1. Build the new search string (keep everything that already exists)
        const currentParams = new URLSearchParams(window.location.search);

        // 2. Override / add the three note-specific params
        currentParams.set("notesId", data.noteId);
        currentParams.set("resourceId", data.resourceId);
        currentParams.set("resourceType", data.resource ?? "");

        // 3. Push the new URL (replace = false → creates a new history entry)
        navigate(`${window.location.pathname}?${currentParams.toString()}`, {
            replace: false,
            state: location.state,               // keep any state you already pass
        });

        // 4. Open the popup (your existing code)
        setSingleNoteData(data);
        setShowNotePopup(true);
    };


    const handleDocumentDetails = (data: documentData) => {
        const currentParams = new URLSearchParams(window.location.search);

        currentParams.set("documentId", data.documentId);
        currentParams.set("resourceId", data.resourceId);
        currentParams.set("resourceType", data.resource ?? "");

        //    Push the new URL (replace = false → creates a new history entry)
        navigate(`${window.location.pathname}?${currentParams.toString()}`, {
            replace: false,
            state: location.state,
        });
        setSingleDocumentData(data);
        setShowDocumentPopup(true);
    }


    /**
     * Set note data for editing
     * @param data - The note data to edit
     */
    const handleEditNoteData = (data: notesData) => {
        setSingleNoteData(data);
        setEditMode(true);
    };


    /**
     * delete single note
     * @param data
     */
    const handleDeleteNoteData = (data: notesData) => {
        if (data) {
            setOpenDeleteNotePopup(true);
            // setNoteId(data.noteId);
            setResourceInfo({
                noteId: data.noteId,
                resource: data.resource,
                resourceId: data.resourceId,
            });
        }
    };
    /**
     * delete note from list
     */
    const deleteNoteHandler = async () => {
        if (resourceInfo) {
            setLoading(true);
            const response = await deleteNote(resourceInfo);
            const res = response.data;


            if (res.rcode === 200) {
                setLoading(false);
                setResourceInfo({
                    noteId: "",
                    resource: "",
                    resourceId: "",
                });
                setShowNotePopup(false);
                setEditMode(false);
                setDeleteMode(true);
                await fetchNotes();
            }
        }
    };


    /**
     * Set document data for editing
     * @param data - The document data to edit
     */
    const handleEditDocumentData = (data: documentData) => {
        setSingleDocumentData(data);
        setEditMode(true);
    };


    /**
     * delete document
     * @param data
     */
    const handleDeleteDocumentData = (data: documentData) => {
        if (data) {
            setOpenDeleteDocumentPopup(true);
            setDocumentId(data.documentId);
            setResourceInfo({
                documentId: data.documentId,
                resource: data.resource,
                resourceId: data.resourceId,
            });
        }
    };


    /**
     * Delete document from list
     * Removes a document based on the documentId
     */
    const deleteDocumentHandler = async () => {
        if (resourceInfo) {
            setLoading(true);
            const response = await deleteDocument(resourceInfo);
            const res = response.data;


            if (res.rcode === 200) {
                setLoading(false);
                setResourceInfo({
                    documentId: "",
                    resource: "",
                    resourceId: "",
                });
                setShowDocumentPopup(false);
                setEditMode(false);
                setDeleteMode(true);
                setSingleDocumentData(null);
                await fetchDocuments();
            }
        }
    };


    const getBranchDraftApi = async (id: any, branchId: any) => {
        try {
            const response = await getBranchFormDraft({
                draftId: id ?? "",
                branchId: branchId ?? '',
            });
            const res = response.data;
            if (res.rcode === 200) {
                if (response?.data?.rdata?.dataJson?.draftRecord) {
                    const data = response?.data?.rdata?.dataJson?.draftRecord;
                    setContactInfoSection({
                        contactPersonName: data?.contactInfoSection?.contactPersonName ?? "",
                        phoneNumber: data?.contactInfoSection?.phoneNumber ?? "",
                        emailAddress: data?.contactInfoSection?.emailAddress ?? "",
                        type: data?.companyPrimaryInfoSection?.branchType ?? "",
                        gstNumber: data?.companyPrimaryInfoSection?.gstNumber ?? "",
                        panNumber: data?.companyPrimaryInfoSection?.panNumber ?? "",
                        title: data?.companyPrimaryInfoSection?.branchTitle ?? "",
                        status: response?.data?.rdata?.metaData?.status ?? "",
                        ownership: response?.data?.rdata?.metaData?.ownership ?? "",
                        comment: response?.data?.rdata?.metaData?.comment ?? "",
                        code: "",
                    });
                }
            }
        } catch (error) {
        }
    };
    const getCustomerDraftApi = async (id: any, customerId: any) => {
        try {
            const response = await getCustomerFormDraft({
                draftId: id ?? "",
                customerId: customerId ?? '',
            });
            const res = response.data;
            if (res.rcode === 200) {
                if (response?.data?.rdata?.dataJson?.draftRecord) {
                    const data = response?.data?.rdata?.dataJson?.draftRecord;
                    // Find the primary contact or default to the first contact
                    const primaryContact = findPrimaryContact(data?.contactInfoSection?.repeatableContactSection);
                    setContactInfoSection({
                        contactPersonName: primaryContact?.contactPersonName ?? "",
                        phoneNumber: primaryContact?.phoneNumber ?? "",
                        emailAddress: primaryContact?.emailAddress ?? "",
                        code: "",
                        type: data?.companyInfoSection?.customerType ?? "",
                        gstNumber: data?.companyInfoSection?.gstNumber ?? "",
                        panNumber: data?.companyInfoSection?.panNumber ?? "",
                        title: data?.companyInfoSection?.legalName ?? "",
                        status: response?.data?.rdata?.metaData?.status ?? "",
                        ownership: response?.data?.rdata?.metaData?.ownership ?? "",
                        comment: response?.data?.rdata?.metaData?.comment ?? "",
                    });
                }
            }
        } catch (error) {
        }
    };
    const getEmployeeDraftApi = async (id: any, employeeId: any) => {
        try {
            const response = await getEmployeeFormDraft({
                draftId: id ?? '',
                employeeId: employeeId ?? "",
            });
            const res = response.data;
            if (res.rcode === 200) {
                if (response?.data?.rdata?.dataJson?.draftRecord) {
                    const data = response?.data?.rdata?.dataJson?.draftRecord;
                    const primaryContact = findPrimaryContact(data?.contactInfoSection?.repeatableContactSection);
                    setContactInfoSection({
                        contactPersonName: primaryContact?.contactPersonName ?? "",
                        phoneNumber: primaryContact?.phoneNumber ?? "",
                        emailAddress: primaryContact?.emailAddress ?? "",
                        type: data?.primaryInfoSection?.employeeType ?? "",
                        gstNumber: data?.primaryInfoSection?.gstNumber ?? "",
                        panNumber: data?.primaryInfoSection?.panNumber ?? "",
                        title: data?.primaryInfoSection?.employeeName ?? "",
                        status: response?.data?.rdata?.metaData?.status ?? "",
                        ownership: response?.data?.rdata?.metaData?.ownership ?? "",
                        comment: response?.data?.rdata?.metaData?.comment ?? "",
                        code: "",
                    });
                }
            }
        } catch (error) {
        }
    };
    const getVendorDraftApi = async (id: any, vendorId: any) => {
        try {
            const response = await getVendorFormDraft({
                draftId: id ?? '',
                vendorId: vendorId ?? "",
            });
            const res = response.data;
            if (res.rcode === 200) {
                if (response?.data?.rdata?.dataJson?.draftRecord) {
                    const data = response?.data?.rdata?.dataJson?.draftRecord;
                    const primaryContact = findPrimaryContact(data?.contactInfoSection?.repeatableContactSection);
                    setContactInfoSection({
                        contactPersonName: primaryContact?.contactPersonName ?? "",
                        phoneNumber: primaryContact?.phoneNumber ?? "",
                        emailAddress: primaryContact?.emailAddress ?? "",
                        type: data?.companyInfoSection?.customerType ?? "",
                        gstNumber: data?.companyInfoSection?.gstNumber ?? "",
                        panNumber: data?.companyInfoSection?.panNumber ?? "",
                        title: data?.companyInfoSection?.legalName ?? "",
                        status: response?.data?.rdata?.metaData?.status ?? "",
                        ownership: response?.data?.rdata?.metaData?.ownership ?? "",
                        comment: response?.data?.rdata?.metaData?.comment ?? "",
                        code: "",
                    });
                }
            }
        } catch (error) {
        }
    };
    const getBookDataApi = async (bookId: any, isActive: boolean) => {
        try {
            const response = await getBookData({
                bookId: bookId ?? "",
                isActive: isActive ?? true,
            });
            const res = response.data;
            if (res.rcode === 200) {
                if (response?.data?.rdata) {
                    const data = response?.data?.rdata;
                    setBooksInfoSection({
                        bookName: data.bookName,
                        openBalance: data.openBalance,
                        openBalanceType: data.openBalanceType
                    })
                }
            }
        } catch (error) {
        }
    };

    const closeNotePopup = () => {
        setShowNotePopup(false);
        setSingleNoteData(null);

        // Remove note-specific query params
        const params = new URLSearchParams(window.location.search);
        ["notesId", "resourceId", "resourceType"].forEach(p => params.delete(p));

        navigate(`${window.location.pathname}?${params.toString()}`, { replace: true });
    };

    const closeDocumentPopup = () => {
        setShowDocumentPopup(false);
        setSingleDocumentData(null);
        // Remove note-specific query params
        const params = new URLSearchParams(window.location.search);
        ["documentId", "resourceId", "resourceType"].forEach(p => params.delete(p));

        navigate(`${window.location.pathname}?${params.toString()}`, { replace: true });
    };


    // DUMMY DATA TO TEST THE INVOICE
    const isInvoiceApproved = screenName === "INVOICE_APPROVED";

const dummyData = isInvoiceApproved
  ? {
      name: "ABC Distributors Pvt Ltd",
      gstNumber: "27AABCU9603R1ZV",
      panNumber: "ABCDE1234F",
      invoiceNumber: "INV-904823",
      invoiceDate: "14 Nov 2025",
      invoiceAmount: "₹ 12,560.00",
    }
  : {};

    return (
        <div className="notes-doc-wrapper">
           <NotesHeader
  name={isInvoiceApproved ? dummyData.name : contactInfoSection?.title}
  code={contactInfoSection?.code}
  gstNumber={isInvoiceApproved ? dummyData.gstNumber : contactInfoSection?.gstNumber}
  panNumber={isInvoiceApproved ? dummyData.panNumber : contactInfoSection?.panNumber}

  phone={contactInfoSection?.phoneNumber}
  email={contactInfoSection?.emailAddress}

  bookName={booksInfoSection.bookName}
  openBalance={booksInfoSection.openBalance}
  openBalanceType={booksInfoSection.openBalanceType}

  // Invoice-specific dummy
  invoiceNumber={dummyData.invoiceNumber}
  invoiceDate={dummyData.invoiceDate}
  invoiceAmount={dummyData.invoiceAmount}
/>

            <div className="notes-doc-container">
                <div className="notes-doc-table">
                    <div>
                        <div style={{ padding: "0 24px" }}>
                            <Tabs
                                tabs={[
                                    (CheckRolesAccessForLoggedInUser([
                                        NOTE_ADD_ROLE,
                                        ORG_ADMIN_ROLE,
                                    ]) &&
                                        { label: "Notes" })
                                    ,
                                    (CheckRolesAccessForLoggedInUser([
                                        DOCUMENT_ADD_ROLE,
                                        ORG_ADMIN_ROLE,
                                    ]) &&
                                        { label: "Documents" }
                                    )
                                ]
                                }
                                selectedLabel={activeTab}
                                onTabChange={handleTabChange}
                            />
                        </div>


                        <NotesDocHeader
                            activeTab={activeTab}
                            setViewType={setViewType}
                            viewType={viewType}
                            setSortBy={setSortBy}
                            sortBy={sortBy}
                            searchParam={searchParam}
                            onSearchChange={(value) => {
                                setSearchParam(value);
                            }}
                            onSortChange={(value) => {
                                setSortDir(value);
                                setCurrentPage(1);
                            }}
                            onUserFilterChange={(userIds) => {
                                setSelectedUserIds(userIds);
                                setCurrentPage(1);
                            }}
                            onFileTypeFilterChange={(fileType) => {
                                setSelectedFileTypes(fileType);
                                setCurrentPage(1);
                            }}
                            selectedUserIds={selectedUserIds}
                            selectedFileTypes={selectedFileTypes}
                        />


                        {viewType === "list" ? (
                            <div style={{ padding: "0 20px" }}>
                                {activeTab === "Notes" ? (
                                    <NotesTable
                                        data={notes}
                                        onEditNote={handleEditNoteData}
                                        onDeleteNote={handleDeleteNoteData}
                                        onViewNote={handleNoteDetails}
                                        setSortBy={setSortBy}
                                        onSortChange={setSortDir}
                                    />
                                ) : (
                                    <DocumentTable
                                        data={documentsData}
                                        onEditDocument={handleEditDocumentData}
                                        onDeleteDocument={handleDeleteDocumentData}
                                        onViewDocument={handleDocumentDetails}
                                        setSortBy={setSortBy}
                                        onSortChange={setSortDir}
                                    />
                                )}
                            </div>
                        ) : (
                            <NotesDocGrid
                                onEditNote={handleEditNoteData}
                                onDeleteNote={handleDeleteNoteData}
                                onEditDocument={handleEditDocumentData}
                                onDeleteDocument={handleDeleteDocumentData}
                                onViewNote={handleNoteDetails}
                                onViewDocument={handleDocumentDetails}
                                data={activeTab === "Notes" ? notes : documentsData}
                                isNotes={activeTab === "Notes"}
                            />
                        )}


                    </div>
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        rowsPerPage={rowsPerPage}
                        onPageChange={(page) => setCurrentPage(page)}
                        onRowsPerPageChange={(rows) => {
                            setRowsPerPage(rows);
                            setCurrentPage(1);
                        }}
                    />
                    {openDeleteNotePopup && (
                        <DeletePopup
                            isActive={openDeleteNotePopup}
                            onClose={() => {
                                setOpenDeleteNotePopup(false);
                            }}
                            onConfirm={deleteNoteHandler}
                            loading={loading}
                            message={STRINGS.ARE_YOU_SURE_YOU_WANT_TO_DELETE_NOTES}


                        />
                    )}
                    {openDeleteDocumentPopup && (
                        <DeletePopup
                            isActive={openDeleteDocumentPopup}
                            onClose={() => {
                                setOpenDeleteDocumentPopup(false);
                            }}
                            onConfirm={deleteDocumentHandler}
                            loading={loading}
                            message={STRINGS.ARE_YOU_SURE_YOU_WANT_TO_DELETE_DOCUMENT}
                        />
                    )}
                    <NotePopup
                        setShowNotePopup={setShowNotePopup}
                        setActiveTab={setActiveTab}
                        isActive={showNotePopup}
                        onCancel={closeNotePopup}
                        data={singleNoteData}
                        onEditNote={handleEditNoteData}
                        onDeleteNote={handleDeleteNoteData}
                    />
                    <DocumentPopup
                        setShowDocumentPopup={setShowDocumentPopup}
                        setActiveTab={setActiveTab}
                        isActive={showDocumentPopup}
                        onCancel={closeDocumentPopup}
                        data={singleDocumentData}
                        onEditDocument={handleEditDocumentData}
                        onDeleteDocument={handleDeleteDocumentData}
                    />
                </div>


                <div>
                    {activeTab === "Notes" ? (
                        <AddNoteForm
                            singleNoteData={editMode ? singleNoteData : null}
                            setEditMode={(editMode: boolean) => setEditMode(editMode)}
                            fetchNotes={fetchNotes}
                            currentPage={currentPage}
                            approvedId={bookId ?? approvedId ?? ''}
                            screenName={screenName}
                            setDeleteMode={deleteMode}
                        />
                    ) : (
                        <AddDocumentForm
                            singleDocumentData={editMode ? singleDocumentData : null}
                            setEditMode={(editMode: boolean) => setEditMode(editMode)}
                            fetchDocuments={fetchDocuments}
                            currentPage={currentPage}
                            approvedId={bookId ?? approvedId ?? ''}
                            screenName={screenName}
                            setDeleteMode={deleteMode}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};


export default NotesDocument;