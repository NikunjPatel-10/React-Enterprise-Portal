import { useEffect, useState } from "react";
import "./VendorResourceDetails.css";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getVendorFormDraft } from "../Vendor-Form/utilities/services/vendor-form.service.ts";
import { findPrimaryContact } from "../../shared/utilities/helpers/contactHelpers.ts";
import VendorResourceProfile from "./components/VendorResourceProfile/VendorResourceProfile.tsx";
import VendorResourceInsights from "./components/VendorResourceInsights/VendorResourceInsights.tsx";
import ShareEntry from "../ResourceEnrichmentDetails/components/ShareEntry/ShareEntry.tsx";
import {
    EntityState, EntityType, TabName,
    UiLabel,
} from "../../core/utilities/enums/core.enum.ts";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import { useBreadcrumb } from "../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { tabBreadcrumbMapVendor } from "../../core/utilities/constants/Tabs-constants.tsx";

const VendorResourceDetails = () => {
    const [showShareEntry, setShowShareEntry] = useState(false);
    const [searchParams] = useSearchParams();
    const approvedId = searchParams.get("approvedId");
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
            { label: ROUTE_LABELS[ROUTES.VENDOR_DASHBOARD], link: ROUTES.VENDOR_DASHBOARD },
        ];

        // Optional dynamic breadcrumb based on currentTab
        const dynamicCrumb = tabBreadcrumbMapVendor[currentTab]
            ? [
                {
                    label: tabBreadcrumbMapVendor[currentTab].label,
                    link: tabBreadcrumbMapVendor[currentTab].link,
                },
            ]
            : [];

        // Last breadcrumb (active)
        const lastCrumb = [
            { label: ROUTE_LABELS[ROUTES.VENDOR_DETAILS], active: true }
        ];

        setBreadcrumbs([...baseCrumbs, ...dynamicCrumb, ...lastCrumb]);
    }, [tab, searchParams, setBreadcrumbs]);


    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);
    /// DRAFT API CALL FUNCTION FOR VENDOR,CUSTOMER,EMPLOYEE,BRANCH

    useEffect(() => {
        if (approvedId) {
            getVendorDraftApi("", approvedId);
        }
    }, []);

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
                    console.log("data", data)
                    const primaryContact = findPrimaryContact(data?.contactInfoSection?.repeatableContactSection);
                    setContactInfoSection({
                        contactPersonName: primaryContact?.contactPersonName ?? "",
                        phoneNumber: primaryContact?.phoneNumber ?? "",
                        emailAddress: primaryContact?.emailAddress ?? "",
                        code: data?.companyInfoSection?.nickName ?? "",
                        type: data?.companyInfoSection?.vendorType ?? "",
                        gstNumber: data?.companyInfoSection?.gstNumber ?? "",
                        panNumber: data?.companyInfoSection?.panNumber ?? "",
                        title: data?.companyInfoSection?.nickName ?? "",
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
        navigate(`${ROUTES.VENDOR_DETAILS_FORM}?mainTab=${tab}&approvedId=${approvedId}`, {
            state: {
                from: 'profileDetail',
            }
        });
    }

    const navigateToNotesAndDocument = async () => {
        navigate(`${ROUTES.NOTES_DOCUMENT}?mainTab=${tab}&screenName=${EntityState.VENDOR_APPROVED}&approvedId=${approvedId}&entityType=${EntityType.VENDOR_ENTITY_TYPE}&notesOrDoc=${UiLabel.NOTES}`, {
            state: {
                from: 'profileDetail',
            }
        })
    }


    return (
        <div className="resource-enrichment-details-wrapper">
            <div className="resource-enrichment-wrapper">
                <div className="resource-enrichment-profile">
                    <VendorResourceProfile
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
                    <VendorResourceInsights />
                </div>
            </div>
            {
                showShareEntry && <ShareEntry
                    isActive={showShareEntry}
                    resourceType={EntityState.VENDOR_APPROVED}
                    resourceId={approvedId}
                    onCancel={() => setShowShareEntry(false)}
                />
            }
        </div>
    );
};

export default VendorResourceDetails;
