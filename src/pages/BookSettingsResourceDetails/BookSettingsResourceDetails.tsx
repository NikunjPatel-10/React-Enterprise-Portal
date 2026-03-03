import  {useEffect, useState} from "react";
import "./BookSettingsResourceDetails.css";
import {useLocation, useNavigate, useSearchParams} from "react-router-dom";
import ShareEntry from "../ResourceEnrichmentDetails/components/ShareEntry/ShareEntry.tsx";
import {EntityState, EntityType, TabName, UiLabel, WorkflowStatus} from "../../core/utilities/enums/core.enum.ts";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import BookSettingsResourceProfile from "./components/BookSettingsResourceProfile/BookSettingsResourceProfile.tsx";
import BookSettingsResourceInsights from "./components/BookSettingsResourceInsights/BookSettingsResourceInsights.tsx";
import { getBookData } from "./utilities/services/books-service.ts";
import {useBreadcrumb} from "../../store/breadcrumbContext.tsx";
import {ROUTE_LABELS} from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {tabBreadcrumbMap, tabBreadcrumbMapBook} from "../../core/utilities/constants/Tabs-constants.tsx";

const BookSettingsResourceDetails = () => {
    const [showShareEntry, setShowShareEntry] = useState(false);
    const navigate = useNavigate()
    const  [searchParams] = useSearchParams();
    const bookId = searchParams.get("bookId");
    const isActive = searchParams.get("isActive");
    const [bookInfoSection, setBookSettingInfoSection] = useState({
        bookId:'',
      bookName:'',
      openBalanceType:'',
      defaultPayMode:'',
      invoiceMode:'',
      rateType:'',
      openBalance:''
    });

    const { setBreadcrumbs } = useBreadcrumb();
    const tab = searchParams.get("mainTab");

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
            { label: ROUTE_LABELS[ROUTES.BOOK_SETTING_DETAIL], active: true }
        ];

        setBreadcrumbs([...baseCrumbs, ...dynamicCrumb, ...lastCrumb]);
    }, [tab, searchParams, setBreadcrumbs]);


    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    /// DRAFT API CALL FUNCTION FOR VENDOR,CUSTOMER,EMPLOYEE,BRANCH

    useEffect(() => {
        getBookDataApi(bookId, isActive)
    }, []);

    const getBookDataApi = async (bookId: any,isActive:boolean) => {
        try {
            const response = await getBookData({
                bookId: bookId ?? "",
                isActive: isActive,
            });
            const res = response.data;
            if (res.rcode === 200) {
                if (response?.data?.rdata) {
                    const data = response?.data?.rdata;
                    setBookSettingInfoSection({
                        bookId:data?.bookId ?? "",
                        bookName: data?.bookName ?? "",
                        openBalanceType: data?.openBalanceType ?? "",
                        defaultPayMode: data?.defaultPayMode ?? "",
                        invoiceMode: data?.invoiceMode ?? "",
                        rateType: data?.rateType ?? "",
                        openBalance:data?.openBalance ?? ""
                    });
                }
            }
        } catch (error) {
            console.log(error);
        }
    };


    const navigateToViewProfile = async () => {
        navigate(`${ROUTES.BOOK_SETTING_DETAILS_FORM}?mainTab=${tab}&screenName=${EntityState.BOOK_SETTING}&bookId=${bookId}&isActive=${isActive}`,{
            state: {
                from: 'profileDetail',
            }
        });
    }

    const navigateToNotesAndDocument = async () => {
        navigate(`${ROUTES.BOOK_SETTINGS_DETAILS_NOTES_DOCUMENT}?mainTab=${tab}&screenName=${EntityState.BOOK_SETTING}&bookId=${bookId}&entityType=${EntityType.BOOK_SETTING_ENTITY_TYPE}&notesOrDoc=${UiLabel.NOTES}`,{
            state: {
                from: 'profileDetail',
            }
        })
    }


        return (
        <div className="resource-enrichment-details-wrapper">
            <div className="resource-enrichment-wrapper">
                <div className="resource-enrichment-profile">
                    <BookSettingsResourceProfile
                        resourceEnrichmentId={bookInfoSection?.bookId}
                        isVip={true}
                        status={{
                            label: '',
                            description: "",
                        }}
                        bookName={bookInfoSection?.bookName}
                        openBalanceType={bookInfoSection?.openBalanceType}
                        defaultPayMode={bookInfoSection?.defaultPayMode}
                        invoiceMode={bookInfoSection?.invoiceMode}
                        openBalance={bookInfoSection.openBalance}
                        rateType={bookInfoSection?.rateType}
                        bookId={bookId}
                        onUpdateStatus={() => console.log("Update Status")}
                        onRefreshApi={() => console.log("refresh Status")}
                        onViewProfile={navigateToViewProfile}
                        onShareProfile={() => setShowShareEntry(true)}
                        onNotesDocs={navigateToNotesAndDocument}
                        onAddTags={() => console.log("Add Tags")}
                    />
                </div>
                <div className="resource-enrichment-insights">
                    <BookSettingsResourceInsights/>
                </div>
            </div>
            { 
           showShareEntry && <ShareEntry 
                isActive={showShareEntry}
                resourceType={EntityState.BOOK_SETTING}
                resourceId={bookId}
                onCancel={() => setShowShareEntry(false)}
            />
}
        </div>
    );
};

export default BookSettingsResourceDetails;
