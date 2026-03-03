import  {useEffect, useState} from "react";
import {useLocation, useNavigate, useSearchParams} from "react-router-dom";
import { getVendorFormDraft, getVendorSchema } from "./utilities/services/vendor-form.service.ts";
import { processNestedObject, formData } from "../Customer-Form/utilities/constants/core.constant.ts";
import {EntityJsonKey, EntityType, TabName} from "../../core/utilities/enums/core.enum.ts";
import {STRINGS} from "../../core/utilities/constants/strings.tsx";
import VendorFormInner from "./components/VendorFormInner/VendorFormInner.tsx";
import VendorFormWrapper from "./components/VendorFormWrapper/VendorFormWrapper.tsx";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import { DynamicFormSuccessPopup } from "../../shared/components/Popups/Popups.ts";
import {useBreadcrumb} from "../../store/breadcrumbContext.tsx";
import {ROUTE_LABELS} from "../../shared/components/BreadCrumb/BreadCrumb.tsx";

const VendorForm = ({mode}: { mode: any }) => {
    const  [searchParams] = useSearchParams();
    const approvedId = searchParams.get("approvedId");
    const draftId = searchParams.get("draftId");
    const [vendorFormData, setVendorFormData] = useState<any>();
    const screenName = EntityJsonKey.VENDOR_JSON;
    const [updateFormData, setUpdateFormData] = useState<any>();
    const [isSubmitDone, setIsSubmitDone] = useState(false);
    const [submitResponseData, setSubmitResponseData] = useState(null);
    const navigate = useNavigate();
    const data = localStorage.getItem("draftId") ?? '';
    const [vendorInfoSection, setVendorInfoSection] = useState({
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
            { label: ROUTE_LABELS[ROUTES.VENDOR_DASHBOARD], link: ROUTES.VENDOR_DASHBOARD },
            ...(tab === TabName.Vendor_LIST
                ? [{ label: TabName.VENDOR_BREADCRUMB_LIST, link: `${ROUTES.VENDOR_DASHBOARD}?mainTab=${TabName.Vendor_LIST}` }]
                : []),
            { label: ROUTE_LABELS[ROUTES.VENDOR_FORM], active: true },
        ]);

        if(mode){
            setBreadcrumbs([
                { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
                { label: TabName.VENDOR_SCREEN_CONFIG, active: true },
            ]);
        }else{
            setBreadcrumbs([
                { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
                { label: ROUTE_LABELS[ROUTES.VENDOR_DASHBOARD], link: ROUTES.VENDOR_DASHBOARD },
                ...(tab === TabName.Vendor_LIST
                    ? [{ label: TabName.VENDOR_BREADCRUMB_LIST, link: `${ROUTES.VENDOR_DASHBOARD}?mainTab=${TabName.Vendor_LIST}` }]
                    : []),
                ...(location && location.state && location.state.from === "profileDetail" ?
                        [
                            { label: ROUTE_LABELS[ROUTES.VENDOR_DETAILS], link: `${ROUTES.VENDOR_DETAILS}?mainTab=${TabName.Vendor_LIST}&approvedId=${approvedId}`},
                            { label: ROUTE_LABELS[ROUTES.VENDOR_DETAILS_FORM], link: `${ROUTES.VENDOR_DETAILS_FORM}?mainTab=${TabName.Vendor_LIST}&approvedId=${approvedId}`},
                        ]:[]
                ), ...(location && location.state && location.state.from === "detailPage" ?
                        [
                            { label: ROUTE_LABELS[ROUTES.VENDOR_DETAILS_FORM], link: `${ROUTES.VENDOR_DETAILS_FORM}?mainTab=${TabName.Vendor_LIST}&draftId=${draftId}`},
                        ]:[]
                ),
                { label: draftId || approvedId ?TabName.EDIT_VENDOR:ROUTE_LABELS[ROUTES.VENDOR_FORM], active: true },
            ]);
        }
    }, [tab, setBreadcrumbs]);

    useEffect(() => {
        getDynamicFormSchema();
        if (mode === false) {
            if (draftId || approvedId) {
                if (approvedId) {
                    localStorage.removeItem("draftId");
                    getVendorDraftApi("", approvedId);
                } else if(draftId) {
                    getVendorDraftApi(draftId, "");
                }
            } else if (data) {
                getVendorDraftApi(data, "");
            }
        }
    }, []);

    const getVendorDraftApi = async (id: any, vendorId: any) => {
        try {
            const response = await getVendorFormDraft({
                draftId: id ?? "",
                vendorId: vendorId ?? '',
            });
            const res = response.data;
            if (res.rcode === 200) {
                if (response?.data?.rdata?.dataJson?.draftRecord) {
                    processNestedObject(response?.data?.rdata?.dataJson?.draftRecord);
                    setUpdateFormData(formData);
                    setVendorInfoSection({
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
            const response = await getVendorSchema(formSchemaPayload);
            const res = response.data;
            if (res.rcode === 200) {
                if (response?.data?.rdata?.fieldJson) {
                    setVendorFormData(response?.data?.rdata?.fieldJson);
                }
            }
        } catch (error) {
            console.log(error);
        }
    };

    const handleSubmit = async (formData: Record<string, any>) => {
        setSubmitResponseData(formData);
    };

    const navigateToVendorDashboard = async () => {
        navigate(`${ROUTES.VENDOR_DASHBOARD}?mainTab=${tab}`, {
            replace: true,
        });
    };

    const navigateToViewProfileDetail = async () => {
        const draftId = localStorage.getItem("draftId");
        navigate(`${ROUTES.VENDOR_DETAILS_FORM}?mainTab=${tab}&draftId=${draftId}`);
    };

    const onAddNewVendor = async () => {
        localStorage.removeItem("draftId");
        setIsSubmitDone(false);
        navigate(`${ROUTES.VENDOR_FORM}?mainTab=${tab}`, { replace: true });
        window.location.reload()
    };

    return (
        <div className="app-container">
            {vendorFormData && (
                <VendorFormWrapper
                    schema={vendorFormData}
                    onSubmit={handleSubmit}
                    entityType={EntityType.VENDOR_ENTITY_TYPE}
                    draftId={draftId ?draftId : data ?? ""}
                    approvedId={approvedId ?approvedId : ""}
                    initialData={updateFormData}
                    setIsSubmitDone={setIsSubmitDone}
                >
                    <VendorFormInner
                        schema={vendorFormData}
                        onSubmit={handleSubmit}
                        isFromDynamicForm={mode}
                        screenName={screenName}
                        initialData={updateFormData}
                        nodeData={vendorInfoSection}
                        draftId={draftId ? draftId : data ?? ""}
                        approvedId={approvedId ? approvedId : ""}                    />
                </VendorFormWrapper>
            )}

            <DynamicFormSuccessPopup
                title={STRINGS.VENDOR_ADDED_MSG}
                desc={STRINGS.VENDOR_ADDED_MSG_DESC}
                onGoHome={navigateToVendorDashboard}
                isActive={isSubmitDone}
                onClose={() => setIsSubmitDone(false)}
                data={submitResponseData}
                onAddNew={onAddNewVendor}
                viewProfileDetail={navigateToViewProfileDetail}
                addNewLabel={STRINGS.ADD_NEW_VENDOR}
                dataMode={EntityType.VENDOR_ENTITY_TYPE}
            />
        </div>
    );
};

export default VendorForm;
