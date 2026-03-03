import  {useEffect, useState} from "react";
import {
    getBranchFormDraft,
    getBranchSchema,
} from "./utilities/services/branch-form.service.ts";
import {
    formData,
    processNestedObject,
} from "../Customer-Form/utilities/constants/core.constant.ts";
import {useLocation, useNavigate, useSearchParams} from "react-router-dom";
import {EntityJsonKey, EntityType, TabName} from "../../core/utilities/enums/core.enum.ts";
import {STRINGS} from "../../core/utilities/constants/strings.tsx";
import BranchFormInner from "./components/BranchFormInner/BranchFormInner.tsx";
import BranchFormWrapper from "./components/BranchFormWrapper/BranchFormWrapper.tsx";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import { DynamicFormSuccessPopup } from "../../shared/components/Popups/Popups.ts";
import {useBreadcrumb} from "../../store/breadcrumbContext.tsx";
import {ROUTE_LABELS} from "../../shared/components/BreadCrumb/BreadCrumb.tsx";

// This component is no longer needed as its functionality has been moved to BranchFormInner
const BranchForm = ({mode}: { mode: any }) => {
    const  [searchParams] = useSearchParams();
    const approvedId = searchParams.get("approvedId");
    const draftId = searchParams.get("draftId");
    const [branchFormData, setBranchFormData] = useState<any>();
    const screenName = EntityJsonKey.BRANCH_JSON;
    const [updateFormData, setUpdateFormData] = useState<any>();
    const [newFormData, setNewFormData] = useState<any>();
    const [submitResponseData, setSubmitResponseData] = useState(null);
    const [isSubmitDone, setIsSubmitDone] = useState(false);
    const data = localStorage.getItem("draftId") ?? '';
    const navigate = useNavigate();
    const [customerInfoSection, setCustomerInfoSection] = useState({
        status: "",
        ownership: "",
        comment: "",
    });
    const { setBreadcrumbs } = useBreadcrumb();
    const tab = searchParams.get("mainTab");
    const location = useLocation();
    useEffect(() => {
        if(mode){
            setBreadcrumbs([
                { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
                { label: TabName.BRANCH_SCREEN_CONFIG, active: true },
            ]);
        }else{
            setBreadcrumbs([
                { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
                { label: ROUTE_LABELS[ROUTES.BRANCH_DASHBOARD], link: ROUTES.BRANCH_DASHBOARD },
                ...(tab === TabName.BRANCH_LIST
                    ? [{ label: TabName.BRANCH_BREADCRUMB_LIST, link: `${ROUTES.BRANCH_DASHBOARD}?mainTab=${TabName.BRANCH_LIST}` }]
                    : []),
                ...(location && location.state && location.state.from === "profileDetail" ?
                    [
                        { label: ROUTE_LABELS[ROUTES.BRANCH_DETAILS], link: `${ROUTES.BRANCH_DETAILS}?mainTab=${TabName.BRANCH_LIST}&approvedId=${approvedId}`},
                        { label: ROUTE_LABELS[ROUTES.BRANCH_DETAILS_FORM], link: `${ROUTES.BRANCH_DETAILS_FORM}?mainTab=${TabName.BRANCH_LIST}&approvedId=${approvedId}`},
                    ]:[]
                ), ...(location && location.state && location.state.from === "detailPage" ?
                    [
                        { label: ROUTE_LABELS[ROUTES.BRANCH_DETAILS_FORM], link: `${ROUTES.BRANCH_DETAILS_FORM}?mainTab=${TabName.BRANCH_LIST}&draftId=${draftId}`},
                    ]:[]
                ),
                { label: draftId || approvedId ?TabName.EDIT_BRANCH:ROUTE_LABELS[ROUTES.BRANCH_FORM], active: true },
            ]);
        }
    }, [tab, setBreadcrumbs]);

    useEffect(() => {
        getDynamicFormSchema();
        if (mode === false) {
            if (draftId || approvedId) {
                if (approvedId) {
                    localStorage.removeItem("draftId");
                    getBranchDraftApi("", approvedId);
                } else if(draftId) {
                    getBranchDraftApi(draftId, "");
                }
            } else if (data) {
                getBranchDraftApi(data, "");
            }
        }
    }, []);


    const handleSubmit = async (formData: Record<string, any>) => {
        setSubmitResponseData(formData);
        setNewFormData(null);
    };

    const navigateToBranchDashboard = async () => {
        navigate(`${ROUTES.BRANCH_DASHBOARD}?mainTab=${tab}`, {
            replace: true,
        });
    };

    const navigateToViewProfileDetail = async () => {
        const draftId = localStorage.getItem("draftId");
        navigate(`${ROUTES.BRANCH_DETAILS_FORM}?mainTab=${tab}&draftId=${draftId}`);
    };

    const onAddNewBranch = async () => {
        localStorage.removeItem("draftId");
        setIsSubmitDone(false);
        navigate(`${ROUTES.BRANCH_FORM}?mainTab=${tab}`, { replace: true });
        window.location.reload()
    };

    const getBranchDraftApi = async (id: any, customerId: any) => {
        try {
            const response = await getBranchFormDraft({
                draftId: id ?? "",
                branchId: customerId ?? '',
            });
            const res = response.data;
            if (res.rcode === 200) {
                if (response?.data?.rdata?.dataJson?.draftRecord) {
                    processNestedObject(response?.data?.rdata?.dataJson?.draftRecord);
                    setUpdateFormData(formData);
                    setCustomerInfoSection({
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

    const getDynamicFormSchema = async () => {
        Object.keys(formData).forEach(key => delete formData[key]);
        const formSchemaPayload = {screenName: screenName};
        try {
            const response = await getBranchSchema(formSchemaPayload);
            const res = response.data;
            if (res.rcode === 200) {
                if (response?.data?.rdata?.fieldJson) {
                    setBranchFormData(response?.data?.rdata?.fieldJson);
                }
            }
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <div className="app-container">
            {branchFormData && (
                <BranchFormWrapper
                    schema={branchFormData}
                    onSubmit={handleSubmit}
                    entityType={EntityType.BRANCH_ENTITY_TYPE}
                    initialData={updateFormData}
                    draftId={draftId ? draftId : data ?? ""}
                    approvedId={approvedId ? approvedId : ""}
                    setIsSubmitDone={setIsSubmitDone}
                    newFormData={newFormData}
                >
                    <BranchFormInner
                        schema={branchFormData}
                        onSubmit={handleSubmit}
                        isFromDynamicForm={mode}
                        screenName={screenName}
                        initialData={updateFormData}
                        draftId={draftId ? draftId : data ?? ""}
                        approvedId={approvedId ? approvedId : ""}
                    />
                </BranchFormWrapper>
            )}
            <DynamicFormSuccessPopup
                title={STRINGS.BRANCH_ADDED_MSG}
                desc={STRINGS.BRANCH_ADDED_MSG_DESC}
                onGoHome={navigateToBranchDashboard}
                isActive={isSubmitDone}
                onClose={() => setIsSubmitDone(false)}
                data={submitResponseData}
                onAddNew={onAddNewBranch}
                viewProfileDetail={navigateToViewProfileDetail}
                addNewLabel={STRINGS.ADD_NEW_BRANCH}
                dataMode={EntityType.BRANCH_ENTITY_TYPE}
            />
        </div>
    );
};

export default BranchForm;