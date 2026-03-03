import  {useEffect, useState} from "react";
import "./ResourceEnrichmentDetails.css";
import ResourceEnrichmentInsights from "./components/ResourceEnrichmentInsights/ResourceEnrichmentInsights";
import ResourceEnrichmentProfile from "./components/ResourceEnrichmentProfile/ResourceEnrichmentProfile";
import ShareEntry from "./components/ShareEntry/ShareEntry";
import {useNavigate, useSearchParams} from "react-router-dom";
import {getCustomerFormDraft} from "../Customer-Form/utilities/services/customer-form.service.ts";
import {findPrimaryContact} from "../../shared/utilities/helpers/contactHelpers";
import {EntityState, EntityType, TabName, UiLabel} from "../../core/utilities/enums/core.enum.ts";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import { useBreadcrumb } from "../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {tabBreadcrumbMapCustomer} from "../../core/utilities/constants/Tabs-constants.tsx";
import { CheckRolesAccessForLoggedInUser, CUSTOMER_DRAFT_ADD_ROLE, ORG_ADMIN_ROLE, OWNERSHIP_ADD_ROLE } from "../../core/components/routes/RoleConstants.ts";

const ResourceEnrichmentDetails = () => {
    const  [searchParams] = useSearchParams();
    const approvedId = searchParams.get("approvedId");

    const [showShareEntry, setShowShareEntry] = useState(false);
    const navigate = useNavigate()
    const [customerInfoSection, setCustomerInfoSection] = useState({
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
            { label: ROUTE_LABELS[ROUTES.CUSTOMER_DASHBOARD], link: ROUTES.CUSTOMER_DASHBOARD },
        ];

        // Optional dynamic breadcrumb based on currentTab
        const dynamicCrumb = tabBreadcrumbMapCustomer[currentTab]
            ? [
                {
                    label: tabBreadcrumbMapCustomer[currentTab].label,
                    link: tabBreadcrumbMapCustomer[currentTab].link,
                },
            ]
            : [];

        // Last breadcrumb (active)
        const lastCrumb = [
            { label: ROUTE_LABELS[ROUTES.CUSTOMER_DETAILS], active: true }
        ];

        setBreadcrumbs([...baseCrumbs, ...dynamicCrumb, ...lastCrumb]);
    }, [tab, searchParams, setBreadcrumbs]);


    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);
    /// DRAFT API CALL FUNCTION FOR VENDOR,CUSTOMER,EMPLOYEE,BRANCH

    useEffect(() => {
        if (approvedId) {
            getCustomerDraftApi("", approvedId);
        }
    }, []);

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
                    console.log("data",data)
                    // Find the primary contact or default to the first contact
                    const primaryContact = findPrimaryContact(data?.contactInfoSection?.repeatableContactSection);
                    setCustomerInfoSection({
                        contactPersonName: primaryContact?.contactPersonName ?? "",
                        phoneNumber: primaryContact?.phoneNumber ?? "",
                        emailAddress: primaryContact?.emailAddress ?? "",
                        code: data?.companyInfoSection?.nickName ?? "",
                        type: data?.contactInfoSection?.customerType ?? "",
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
            console.log(error);
        }
    };

    const navigateToViewProfile = async () => {
        navigate(`${ROUTES.CUSTOMER_DETAILS_FORM}?mainTab=${tab}&approvedId=${approvedId}`,{
            state: {
                from: 'profileDetail',
            }
        });
    }

    const navigateToNotesAndDocument = async () => {
        navigate(`${ROUTES.CUSTOMER_DETAILS_NOTES_DOCUMENT}?screenName=${EntityState.CUSTOMER_APPROVED}&approvedId=${approvedId}&entityType=${EntityType.CUSTOMER_ENTITY_TYPE}&notesOrDoc=${UiLabel.NOTES}`,{
            state: {
                from: 'profileDetail',
            }
        })
    }

console.log("contactInfoSection",customerInfoSection)
    return (
        <div className="resource-enrichment-details-wrapper">
            <div className="resource-enrichment-wrapper">
                <div className="resource-enrichment-profile">
                    <ResourceEnrichmentProfile
                        resourceEnrichmentId={customerInfoSection?.code}
                        isVip={true}
                        status={{
                            label: customerInfoSection?.status,
                            description:
                            customerInfoSection?.comment,
                        }}
                        name={customerInfoSection?.title}
                        phone={customerInfoSection?.phoneNumber}
                        email={customerInfoSection?.emailAddress}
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
                    <ResourceEnrichmentInsights/>
                </div>
            </div>
                { 
           showShareEntry && <ShareEntry
                isActive={showShareEntry}
                resourceType={EntityState.CUSTOMER_APPROVED}
                resourceId={approvedId}
                onCancel={() => setShowShareEntry(false)}
            />
                    }
        </div>
    );
};

export default ResourceEnrichmentDetails;
