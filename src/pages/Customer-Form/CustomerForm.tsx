import  {useEffect, useState} from "react";
import {
    getCustomerFormDraft,
    getCustomerSchema,
} from "./utilities/services/customer-form.service";
import {
    processNestedObject,
    formData,
} from "./utilities/constants/core.constant";
import {useLocation, useNavigate, useSearchParams} from "react-router-dom";
import {EntityJsonKey, EntityType, TabName} from "../../core/utilities/enums/core.enum.ts";
import {STRINGS} from "../../core/utilities/constants/strings.tsx";
import CustomerFormInner from "./components/CustomerFormInner/CustomerFormInner.tsx";
import CustomerFormWrapper from "./components/CustomerFormWrapper/CustomerFormWrapper.tsx";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import { DynamicFormSuccessPopup } from "../../shared/components/Popups/Popups.ts";
import { useBreadcrumb } from "../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../shared/components/BreadCrumb/BreadCrumb.tsx";

const CustomerForm = ({mode}: { mode: any }) => {
    const  [searchParams] = useSearchParams();
    const approvedId = searchParams.get("approvedId");
    const draftId = searchParams.get("draftId");
    const [customerFormData, setCustomerFormData] = useState<any>();
    const screenName = EntityJsonKey.CUSTOMER_JSON;
    const entityType = EntityType.CUSTOMER_ENTITY_TYPE;
    const [updateFormData, setUpdateFormData] = useState<any>();
    const [isSubmitDone, setIsSubmitDone] = useState(false);
    const [submitResponseData, setSubmitResponseData] = useState(null);
    const [newFormData, setNewFormData] = useState<any>();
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
        setBreadcrumbs([
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            { label: ROUTE_LABELS[ROUTES.CUSTOMER_DASHBOARD], link: ROUTES.CUSTOMER_DASHBOARD },
            ...(tab === TabName.CUSTOMER_LIST
                ? [{ label: TabName.CUSTOMER_BREADCRUMB_LIST, link: `${ROUTES.CUSTOMER_DASHBOARD}?mainTab=${TabName.CUSTOMER_LIST}` }]
                : []),
            { label: ROUTE_LABELS[ROUTES.CUSTOMER_FORM], active: true },
        ]);

        if(mode){
            setBreadcrumbs([
                { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
                { label: TabName.CUSTOMER_SCREEN_CONFIG, active: true },
            ]);
        }else{
            setBreadcrumbs([
                { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
                { label: ROUTE_LABELS[ROUTES.CUSTOMER_DASHBOARD], link: ROUTES.CUSTOMER_DASHBOARD },
                ...(tab === TabName.CUSTOMER_LIST
                    ? [{ label: TabName.CUSTOMER_BREADCRUMB_LIST, link: `${ROUTES.CUSTOMER_DASHBOARD}?mainTab=${TabName.CUSTOMER_LIST}` }]
                    : []),
                ...(location && location.state && location.state.from === "profileDetail" ?
                        [
                            { label: ROUTE_LABELS[ROUTES.CUSTOMER_DETAILS], link: `${ROUTES.CUSTOMER_DETAILS}?mainTab=${TabName.CUSTOMER_LIST}&approvedId=${approvedId}`},
                            { label: ROUTE_LABELS[ROUTES.CUSTOMER_DETAILS_FORM], link: `${ROUTES.CUSTOMER_DETAILS_FORM}?mainTab=${TabName.CUSTOMER_LIST}&approvedId=${approvedId}`},
                        ]:[]
                ), ...(location && location.state && location.state.from === "detailPage" ?
                        [
                            { label: ROUTE_LABELS[ROUTES.CUSTOMER_DETAILS_FORM], link: `${ROUTES.CUSTOMER_DETAILS_FORM}?mainTab=${TabName.CUSTOMER_LIST}&draftId=${draftId}`},
                        ]:[]
                ),
                { label: draftId || approvedId ?TabName.EDIT_CUSTOMER:ROUTE_LABELS[ROUTES.CUSTOMER_FORM], active: true },
            ]);
        }
    }, [tab, setBreadcrumbs]);


    useEffect(() => {
        getDynamicFormSchema();
        if (mode === false) {
            if (draftId || approvedId) {
                if (approvedId) {
                    localStorage.removeItem("draftId");
                    getCustomerDraftApi("", approvedId);
                } else if(draftId) {
                    getCustomerDraftApi(draftId, "");
                }
            } else if (data) {
                getCustomerDraftApi(data, "");
            }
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
        const formSchemaPayload = {
            screenName: screenName,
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

    const handleSubmit = async (formData: Record<string, any>) => {
        setNewFormData(null);
        setSubmitResponseData(formData);
    };

    const navigateToCustomerDashboard = async () => {
        navigate(`${ROUTES.CUSTOMER_DASHBOARD}?mainTab=${tab}`, {
            replace: true,
        });
    };

    const navigateToViewProfileDetail = async () => {
        const draftId = localStorage.getItem("draftId");
        navigate(`${ROUTES.CUSTOMER_DETAILS_FORM}?mainTab=${tab}&draftId=${draftId}`);
    };

    const onAddNewCustomer = async () => {
        localStorage.removeItem("draftId");
        setIsSubmitDone(false);
        navigate(`${ROUTES.CUSTOMER_FORM}?mainTab=${tab}`, { replace: true });
        window.location.reload()
    };

    return (
        <div className="app-container">
            {customerFormData && (
                <CustomerFormWrapper
                    schema={customerFormData}
                    onSubmit={handleSubmit}
                    entityType={entityType}
                    draftId={draftId ? draftId : data ?? ""}
                    approvedId={approvedId ? approvedId : ""}
                    initialData={updateFormData}
                    setIsSubmitDone={setIsSubmitDone}
                    newFormData={newFormData}
                >
                    <CustomerFormInner
                        schema={customerFormData}
                        onSubmit={handleSubmit}
                        isFromDynamicForm={mode}
                        screenName={screenName}
                        initialData={updateFormData}
                        nodeData={customerInfoSection}
                        draftId={draftId ? draftId : data ?? ""}
                        approvedId={approvedId ? approvedId : ""}
                    />
                </CustomerFormWrapper>
            )}
            <DynamicFormSuccessPopup
                title={STRINGS.CUSTOMER_ADDED_MSG}
                desc={STRINGS.CUSTOMER_ADDED_MSG_DESC}
                onGoHome={navigateToCustomerDashboard}
                isActive={isSubmitDone}
                onClose={() => setIsSubmitDone(false)}
                data={submitResponseData}
                onAddNew={onAddNewCustomer}
                viewProfileDetail={navigateToViewProfileDetail}
                addNewLabel={STRINGS.ADD_NEW_CUSTOMER}
                dataMode={entityType}
            />
        </div>
    );
};

export default CustomerForm;
