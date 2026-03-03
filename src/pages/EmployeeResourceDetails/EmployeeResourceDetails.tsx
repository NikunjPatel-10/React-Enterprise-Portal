import  {useEffect, useState} from "react";
import "./EmployeeResourceDetails.css";
import EmployeeResourceInsights from "./components/EmployeeResourceInsights/EmployeeResourceInsights.tsx";
import EmployeeResourceProfile from "./components/EmployeeResourceProfile/EmployeeResourceProfile.tsx";
import {useNavigate, useSearchParams} from "react-router-dom";
import ShareEntry from "../ResourceEnrichmentDetails/components/ShareEntry/ShareEntry.tsx";
import {getEmployeeFormDraft} from "../Employee-Form/utilities/services/employee-form.service.ts";
import { findPrimaryContact } from "../../shared/utilities/helpers/contactHelpers.ts";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import {EntityState, EntityType, TabName, UiLabel} from "../../core/utilities/enums/core.enum.ts";
import {useBreadcrumb} from "../../store/breadcrumbContext.tsx";
import {ROUTE_LABELS} from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {tabBreadcrumbMapEmployee} from "../../core/utilities/constants/Tabs-constants.tsx";

const EmployeeResourceDetails = () => {
    const [showShareEntry, setShowShareEntry] = useState(false);
    const navigate = useNavigate()
    const  [searchParams] = useSearchParams();
    const approvedId = searchParams.get("approvedId");
    const screenName = searchParams.get("screenName");
    const { setBreadcrumbs } = useBreadcrumb();
    const tab = searchParams.get("mainTab");

    useEffect(() => {
        // Get the current tab from state or URL
        const currentTab = tab || searchParams.get("mainTab") || TabName.DASHBOARD;

        // Base breadcrumbs
        const baseCrumbs = [
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            { label: ROUTE_LABELS[ROUTES.EMPLOYEE_DASHBOARD], link: ROUTES.EMPLOYEE_DASHBOARD },
        ];

        // Optional dynamic breadcrumb based on currentTab
        const dynamicCrumb = tabBreadcrumbMapEmployee[currentTab]
            ? [
                {
                    label: tabBreadcrumbMapEmployee[currentTab].label,
                    link: tabBreadcrumbMapEmployee[currentTab].link,
                },
            ]
            : [];

        // Last breadcrumb (active)
        const lastCrumb = [
            { label: ROUTE_LABELS[ROUTES.EMPLOYEE_DETAILS], active: true }
        ];

        setBreadcrumbs([...baseCrumbs, ...dynamicCrumb, ...lastCrumb]);
    }, [tab, searchParams, setBreadcrumbs]);




    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);
    /// DRAFT API CALL FUNCTION FOR VENDOR,CUSTOMER,EMPLOYEE,BRANCH

    useEffect(() => {
        if (approvedId) {
            getEmployeeDraftApi("", approvedId);
        }
    }, []);


    const [contactInfoSection, setContactInfoSection] = useState({
        contactPersonName: "",
        phoneNumber: "",
        emailAddress: "",
        title: "",
        code: "",
        status: "",
        ownership: "",
        comment: "",
    });
    const getEmployeeDraftApi = async (id: any, employeeId: any) => {
        try {
            const response = await getEmployeeFormDraft({
                draftId: id ?? "",
                employeeId: employeeId ?? '',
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
                        code: data?.primaryInfoSection?.nickName ?? "",
                        title: data?.primaryInfoSection?.employeeName ?? "",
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
        navigate(`${ROUTES.EMPLOYEE_DETAILS_FORM}?mainTab=${tab}&approvedId=${approvedId}`,{
            state: {
                from: 'profileDetail',
            }
        });
    }

    const navigateToNotesAndDocument = async () => {
        navigate(`${ROUTES.NOTES_DOCUMENT}?mainTab=${tab}&screenName=${EntityState.EMPLOYEE_APPROVED}&approvedId=${approvedId}&entityType=${EntityType.EMPLOYEE_ENTITY_TYPE}&notesOrDoc=${UiLabel.NOTES}`,{
            state: {
                from: 'profileDetail',
            }
        })
    }


    return (
        <div className="resource-enrichment-details-wrapper">
            <div className="resource-enrichment-wrapper">
                <div className="resource-enrichment-profile">
                    <EmployeeResourceProfile
                        resourceEnrichmentId={contactInfoSection?.code}
                        isVip={true}
                        status={{
                            label: contactInfoSection?.status,
                            description:
                            contactInfoSection?.comment,
                        }}
                        name={contactInfoSection?.title}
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
                    <EmployeeResourceInsights/>
                   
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

export default EmployeeResourceDetails;
