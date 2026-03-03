import  {useEffect, useState} from "react";
import {DndProvider} from "react-dnd";
import {HTML5Backend} from "react-dnd-html5-backend";
import {FormRenderer} from "../../../../shared/components/DynamicFormV2";
import {FormProvider} from "../../../../store/FormContext";
import {OTPProvider} from "../../../../store/OTPVerificationContext";
import {useNavigate, useSearchParams} from "react-router-dom";
import {getVendorFormDraft, getVendorSchema} from "../../utilities/services/vendor-form.service.ts";
import {formData, processNestedObject} from "../../../Customer-Form/utilities/constants/core.constant.ts";
import CommonHeaderForReview from "../../../Customer-Form/components/CustomerDetailForm/CommonReviewFileHeader.tsx";
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";
import {EntityJsonKey, EntityType, LayoutType, TabName} from "../../../../core/utilities/enums/core.enum.ts";
import { DynamicFormSuccessPopup } from "../../../../shared/components/Popups/Popups.ts";
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";
import {useBreadcrumb} from "../../../../store/breadcrumbContext.tsx";
import {ROUTE_LABELS} from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";

const VendorDetailsReview = () => {
    const [formView, setFormView] = useState(true);
    const screenName = EntityJsonKey.VENDOR_JSON;
    const [customerFormData, setCustomerFormData] = useState<any>();
    const [updateFormData, setUpdateFormData] = useState<any>();
    const [submitResponseData, setSubmitResponseData] = useState(null);
    const  [searchParams] = useSearchParams();
    const draftId = searchParams.get("draftId");
    const [isSubmitDone, setIsSubmitDone] = useState(false);
    const navigate = useNavigate();
    const handleSubmit = async (formData: Record<string, any>) => {
        setSubmitResponseData(formData);
    };
    const [isFromReview, setIsFromReview] = useState(false);
    const { setBreadcrumbs } = useBreadcrumb();
    const tab = searchParams.get("mainTab");

    useEffect(() => {
        setBreadcrumbs([
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            { label: ROUTE_LABELS[ROUTES.VENDOR_DASHBOARD], link: ROUTES.VENDOR_DASHBOARD },
            ...(tab === TabName.Vendor_LIST
                ? [{ label: TabName.VENDOR_BREADCRUMB_LIST, link: `${ROUTES.VENDOR_DASHBOARD}?mainTab=${TabName.Vendor_LIST}` }]
                : []),
            { label: draftId  ?TabName.EDIT_VENDOR:ROUTE_LABELS[ROUTES.VENDOR_FORM],link: `${ROUTES.VENDOR_FORM}?mainTab=${tab}&draftId=${draftId}`},
            { label: ROUTE_LABELS[ROUTES.VENDOR_DETAILS_REVIEW], active: true },
        ]);
    }, [tab, setBreadcrumbs]);


    useEffect(() => {
        getDynamicFormSchema();
        getVendorDraftApi(draftId, "");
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
                    setCustomerFormData(response?.data?.rdata?.fieldJson);
                }
            }
        } catch (error) {
            console.log(error);
        }
    };



    const navigateToVendorDashboard = async () => {
        navigate(ROUTES.VENDOR_DASHBOARD, {
            replace: true,
        });
    };
    const navigateToViewProfileDetail = async () => {
        const draftId = localStorage.getItem("draftId");
        navigate(`${ROUTES.VENDOR_DETAILS_FORM}?mainTab=${tab}&draftId=${draftId}`,{
            state: {
                from: 'reviewPage',
            }
        });
    };

    const onAddNewVendor = async () => {
        setIsSubmitDone(false);
        localStorage.removeItem("draftId");
        navigate(`${ROUTES.VENDOR_FORM}?mainTab=${tab}`, { replace: true });

    };

    const onclickEdit = async () => {
        if (formView) {
            setFormView(false);
        } else {
            setFormView(true);
        }
        if (isFromReview) {
            setIsFromReview(false);
        } else {
            setIsFromReview(true);
        }
    };

    return (
        <>
            <div style={{paddingTop: "24px"}}>
                <CommonHeaderForReview
                    title={STRINGS.ADD_NEW_VENDOR}
                    isFromReview={isFromReview}
                    onclickEdit={onclickEdit}
                />
                {customerFormData && (
                    <DndProvider backend={HTML5Backend}>
                        <OTPProvider>
                            <FormProvider
                                schema={customerFormData}
                                onSubmit={handleSubmit}
                                entityType={EntityType.VENDOR_ENTITY_TYPE}
                                initialData={updateFormData}
                                setIsSubmitDone={setIsSubmitDone}
                            >
                                <FormRenderer
                                    schema={customerFormData as any}
                                    onSubmit={handleSubmit}
                                    entityType={EntityType.VENDOR_ENTITY_TYPE}
                                    initialData={updateFormData}
                                    defineViewType={LayoutType.DEFAULT_LAYOUT_LIST}
                                    formView={formView}
                                    isFromReview={isFromReview}
                                    setIsSubmitDone={setIsSubmitDone}
                                    isFromReviewShowSubmitBtn={true}
                                />
                            </FormProvider>
                        </OTPProvider>
                    </DndProvider>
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
                    dataMode={EntityType.VENDOR_ENTITY_TYPE}
                />
            </div>
        </>
    );
};

export default VendorDetailsReview;

