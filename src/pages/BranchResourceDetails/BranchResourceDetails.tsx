import  {useEffect, useState} from "react";
import "./BranchResourceDetails.css";
import BranchResourceInsights from "./components/BranchResourceInsights/BranchResourceInsights.tsx";
import BranchResourceProfile from "./components/BranchResourceProfile/BranchResourceProfile.tsx";
import {useNavigate, useSearchParams} from "react-router-dom";
import {getBranchFormDraft} from "../Branch-Form/utilities/services/branch-form.service.ts";
import ShareEntry from "../ResourceEnrichmentDetails/components/ShareEntry/ShareEntry.tsx";
import {
    EntityState,
    EntityType,
    TabName,
    UiLabel,
} from "../../core/utilities/enums/core.enum.ts";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import {useBreadcrumb} from "../../store/breadcrumbContext.tsx";
import {ROUTE_LABELS} from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {tabBreadcrumbMap} from "../../core/utilities/constants/Tabs-constants.tsx";

const BranchResourceDetails = () => {
    const  [searchParams] = useSearchParams();
    const approvedId = searchParams.get("approvedId");
    const screenName = searchParams.get("screenName");
    const [showShareEntry, setShowShareEntry] = useState(false);
    const navigate = useNavigate()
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
    const { setBreadcrumbs } = useBreadcrumb();
    const tab = searchParams.get("mainTab");

    useEffect(() => {
        // Get the current tab from state or URL
        const currentTab = tab || searchParams.get("mainTab") || TabName.DASHBOARD;

        // Base breadcrumbs
        const baseCrumbs = [
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            { label: ROUTE_LABELS[ROUTES.BRANCH_DASHBOARD], link: ROUTES.BRANCH_DASHBOARD },
        ];

        // Optional dynamic breadcrumb based on currentTab
        const dynamicCrumb = tabBreadcrumbMap[currentTab]
            ? [
                {
                    label: tabBreadcrumbMap[currentTab].label,
                    link: tabBreadcrumbMap[currentTab].link,
                },
            ]
            : [];

        // Last breadcrumb (active)
        const lastCrumb = [
            { label: ROUTE_LABELS[ROUTES.BRANCH_DETAILS], active: true }
        ];

        setBreadcrumbs([...baseCrumbs, ...dynamicCrumb, ...lastCrumb]);
    }, [tab, searchParams, setBreadcrumbs]);


    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);
    /// DRAFT API CALL FUNCTION FOR VENDOR,CUSTOMER,EMPLOYEE,BRANCH

    useEffect(() => {
        if (approvedId) {
            getBranchDraftApi("", approvedId);
        }
    }, []);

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
                        code: data?.companyPrimaryInfoSection?.branchCode ?? "",
                        type: data?.companyPrimaryInfoSection?.branchType ?? "",
                        gstNumber: data?.companyPrimaryInfoSection?.gstNumber ?? "",
                        panNumber: data?.companyPrimaryInfoSection?.panNumber ?? "",
                        title: data?.companyPrimaryInfoSection?.branchTitle ?? "",
                        status: response?.data?.rdata?.metaData?.status ?? "",
                        ownership: response?.data?.rdata?.metaData?.ownership ?? "",
                        comment: response?.data?.rdata?.metaData?.comment ?? "",
                    });
                }
            }
        } catch (error) {
            console.log(error);
        }
    };

    const navigateToViewProfile = async () => {
        navigate(`${ROUTES.BRANCH_DETAILS_FORM}?mainTab=${tab}&approvedId=${approvedId}`,{
            state: {
                from: 'profileDetail',
            }
        });
    }

    const navigateToNotesAndDocument = async () => {
        navigate(`${ROUTES.BRANCH_NOTES_DOCUMENT}?mainTab=${tab}&screenName=${EntityState.BRANCH_APPROVED}&approvedId=${approvedId}&entityType=${EntityType.BRANCH_ENTITY_TYPE}&notesOrDoc=${UiLabel.NOTES}`,{
            state: {
                from: 'profileDetail',
            }
        })
    }
        return (
        <div className="resource-enrichment-details-wrapper">
            <div className="resource-enrichment-wrapper">
                <div className="resource-enrichment-profile">
                    <BranchResourceProfile
                        resourceEnrichmentId={contactInfoSection?.code}
                        isVip={true}
                        status={{
                            label: contactInfoSection?.status,
                            description:
                            contactInfoSection?.comment,
                        }}
                        name={contactInfoSection?.title}
                        gstNumber={contactInfoSection?.gstNumber}
                        panNumber={contactInfoSection?.panNumber}
                        phone={contactInfoSection?.phoneNumber}
                        email={contactInfoSection?.emailAddress}
                        approvedId={approvedId}
                        onUpdateStatus={() => console.log("Update Status")}
                        onRefreshApi={() => console.log("refresh Status")}
                        onViewProfile={navigateToViewProfile}
                        onShareProfile={() => setShowShareEntry(true)}
                        onNotesDocs={navigateToNotesAndDocument}
                        onAddTags={() => console.log("Add Tags")}
                    />
                </div>
                <div className="resource-enrichment-insights">
                    <BranchResourceInsights/>
                </div>
            </div>
            { 
           showShareEntry && <ShareEntry 
                isActive={showShareEntry}
                resourceType={screenName}
                resourceId={approvedId}
                onCancel={() => setShowShareEntry(false)}
            />
}
        </div>
    );
};

export default BranchResourceDetails;
