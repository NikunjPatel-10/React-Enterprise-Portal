import {useEffect, useState} from "react";
import {DndProvider} from "react-dnd";
import {getBranchFormDraft} from "./utilities/services/branch-form.service.ts";
import {formData, processNestedObject} from "../Customer-Form/utilities/constants/core.constant.ts";
import {getCustomerSchema} from "../Customer-Form/utilities/services/customer-form.service.ts";
import {HTML5Backend} from "react-dnd-html5-backend";
import {OTPProvider} from "../../store/OTPVerificationContext.tsx";
import {FormProvider} from "../../store/FormContext.tsx";
import FormRenderer from "../../shared/components/form-renderer-v2/FormRenderer.tsx";
import {useLocation, useSearchParams} from "react-router-dom";
import ShareEntry from "../ResourceEnrichmentDetails/components/ShareEntry/ShareEntry.tsx";
import BranchHeader from "../Dashboard-Branch/Components/BranchHeader/BranchHeader.tsx";
import {
    EntityJsonKey,
    EntityState,
    EntityType,
    LayoutType,
    TabName,
} from "../../core/utilities/enums/core.enum.ts";
import {ROUTES} from "../../core/utilities/constants/routes.tsx";
import {useBreadcrumb} from "../../store/breadcrumbContext.tsx";
import {ROUTE_LABELS} from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {tabBreadcrumbMap} from "../../core/utilities/constants/Tabs-constants.tsx";


const BranchDetailsForm = () => {
    const [searchParams] = useSearchParams();
    const approvedId = searchParams.get("approvedId");
    const draftId = searchParams.get("draftId");
    const isFrom = searchParams.get("isFrom");
    const [customerFormData, setCustomerFormData] = useState<any>();
    const [updateFormData, setUpdateFormData] = useState<any>();
    const [showShareEntry, setShowShareEntry] = useState(false);
    const [branchInfoSection, setBranchInfoSection] = useState({
        status: "",
        ownership: "",
        comment: "",
    });
    const {setBreadcrumbs} = useBreadcrumb();
    const tab = searchParams.get("mainTab");
    const location = useLocation();

    useEffect(() => {
        // Get the current tab from state or URL
        const currentTab = tab || searchParams.get("mainTab") || TabName.DASHBOARD;

        // Base breadcrumbs
        const baseCrumbs = [
            {label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME},
            {label: ROUTE_LABELS[ROUTES.BRANCH_DASHBOARD], link: ROUTES.BRANCH_DASHBOARD},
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
            ...(location && location.state && location.state.from === "profileDetail"
                ? [{
                    label: ROUTE_LABELS[ROUTES.BRANCH_DETAILS],
                    link: `${ROUTES.BRANCH_DETAILS}?mainTab=${tab}&screenName=${EntityState.BRANCH_APPROVED}&draftId=${draftId}&approvedId=${approvedId}`
                }]
                : isFrom === "add" ? [{
                    label: ROUTE_LABELS[ROUTES.BRANCH_FORM],
                    link: `${ROUTES.BRANCH_FORM}?mainTab=${tab}&draftId=${draftId}`
                }] :isFrom === "edit" ? [{
                    label: TabName.EDIT_BRANCH,
                    link: `${ROUTES.BRANCH_FORM}?mainTab=${tab}&draftId=${draftId}`
                }]:[]),
            {label: ROUTE_LABELS[ROUTES.BRANCH_DETAILS_FORM], active: true}
        ];

        setBreadcrumbs([...baseCrumbs, ...dynamicCrumb, ...lastCrumb]);
    }, [tab, searchParams, setBreadcrumbs]);

    useEffect(() => {
        getDynamicFormSchema();
        if (approvedId) {
            localStorage.removeItem("draftId");
            getBranchDraftApi("", approvedId);
        } else if (draftId) {
            getBranchDraftApi(draftId, "");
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
                    processNestedObject(response?.data?.rdata?.dataJson?.draftRecord);
                    setUpdateFormData(formData);
                    setBranchInfoSection({
                        status: response?.data?.rdata?.metaData?.status ?? "",
                        ownership: response?.data?.rdata?.metaData?.ownership ?? "",
                        comment: response?.data?.rdata?.metaData?.comment ?? "",
                    });
                }
            }
        } catch (error) {
            console.log(error);
        }
    }


    const getDynamicFormSchema = async () => {
        Object.keys(formData).forEach(key => delete formData[key]);
        const formSchemaPayload = {
            screenName: EntityJsonKey.BRANCH_JSON,
        };
        try {
            const response = await getCustomerSchema(formSchemaPayload);
            const res = response.data;
            if (res.rcode === 200) {
                if (response?.data?.rdata?.fieldJson) {
                    setCustomerFormData(response?.data?.rdata?.fieldJson);
                }
            }
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <>
            <div style={{paddingTop: "24px"}}>
                {branchInfoSection?.status && (<BranchHeader
                    name={updateFormData?.contactPersonName}
                    gstNumber={updateFormData?.gstNumber ?? '-'}
                    panNumber={updateFormData?.panNumber ?? '-'}
                    phone={updateFormData?.phoneNumber ?? '-'}
                    email={updateFormData?.emailAddress ?? '-'}
                    setShowShareEntry={setShowShareEntry}
                    isShowOwnerShipButton={true}
                    approvedId={approvedId}
                    draftId={draftId}
                    branch={branchInfoSection}
                    onclick={() => {
                    }}
                />)}
                {customerFormData &&
                    <DndProvider backend={HTML5Backend}>
                        <OTPProvider>
                            <FormProvider schema={customerFormData} onSubmit={() => {
                            }} entityType={EntityType.BRANCH_ENTITY_TYPE}
                                          initialData={updateFormData}>
                                <FormRenderer
                                    schema={(customerFormData as any)}
                                    onSubmit={() => {
                                    }}
                                    entityType={EntityType.BRANCH_ENTITY_TYPE}
                                    initialData={updateFormData}
                                    defineViewType={LayoutType.DEFAULT_LAYOUT_LIST}
                                    formView={true}
                                    showSubmitBUtton={false}
                                />
                            </FormProvider>
                        </OTPProvider>
                    </DndProvider>
                }
            </div>
            { 
           showShareEntry && <ShareEntry
                isActive={showShareEntry}
                onCancel={() => setShowShareEntry(false)}
                resourceId={approvedId ? approvedId : draftId}
                resourceType={approvedId ? EntityState.BRANCH_APPROVED : EntityState.BRANCH_DRAFT}
            />
}
        </>
    );
};

export default BranchDetailsForm;
