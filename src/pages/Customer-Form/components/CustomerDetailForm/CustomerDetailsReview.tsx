import  {useEffect, useState} from "react";

import './CustomerDetailsForm.css'
import {DndProvider} from "react-dnd";
import {HTML5Backend} from "react-dnd-html5-backend";
import {FormRenderer} from "../../../../shared/components/DynamicFormV2";
import {FormProvider} from "../../../../store/FormContext";
import {OTPProvider} from "../../../../store/OTPVerificationContext";
import {processNestedObject, formData} from "../../utilities/constants/core.constant";
import {getCustomerFormDraft, getCustomerSchema} from "../../utilities/services/customer-form.service";
import {useNavigate, useSearchParams} from "react-router-dom";
import CommonHeaderForReview from "./CommonReviewFileHeader.tsx";
import { DynamicFormSuccessPopup } from "../../../../shared/components/Popups/Popups.ts";
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";
import {EntityJsonKey, EntityType, LayoutType, TabName} from "../../../../core/utilities/enums/core.enum.ts";
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";
import {useBreadcrumb} from "../../../../store/breadcrumbContext.tsx";
import {ROUTE_LABELS} from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";

const CustomerDetailsReview = () => {
    const  [searchParams] = useSearchParams();
    const draftId = searchParams.get("draftId");
    const [formView, setFormView] = useState(true);
    const screenName = EntityJsonKey.CUSTOMER_JSON;
    const [customerFormData, setCustomerFormData] = useState<any>();
    const [updateFormData, setUpdateFormData] = useState<any>();
    const [submitResponseData, setSubmitResponseData] = useState(null);
    const [isFromReview, setIsFromReview] = useState(false);

    const [isSubmitDone, setIsSubmitDone] = useState(false);

    const navigate = useNavigate();
    const handleSubmit = async (formData: Record<string, any>) => {
        setSubmitResponseData(formData);
    };

    const { setBreadcrumbs } = useBreadcrumb();
    const tab = searchParams.get("mainTab");

    useEffect(() => {
        setBreadcrumbs([
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            { label: ROUTE_LABELS[ROUTES.CUSTOMER_DASHBOARD], link: ROUTES.CUSTOMER_DASHBOARD },
            ...(tab === TabName.CUSTOMER_LIST
                ? [{ label: TabName.CUSTOMER_BREADCRUMB_LIST, link: `${ROUTES.CUSTOMER_DASHBOARD}?mainTab=${TabName.CUSTOMER_LIST}` }]
                : []),
            { label: draftId  ?TabName.EDIT_BRANCH:ROUTE_LABELS[ROUTES.CUSTOMER_FORM],link: `${ROUTES.CUSTOMER_FORM}?mainTab=${tab}&draftId=${draftId}`},
            { label: ROUTE_LABELS[ROUTES.CUSTOMER_DETAILS_REVIEW], active: true },
        ]);
    }, [tab, setBreadcrumbs]);


    useEffect(() => {
        getDynamicFormSchema();
        getCustomerDraftApi(draftId, "");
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

    const navigateToCustomerDashboard = async () => {
        navigate(`${ROUTES.CUSTOMER_DASHBOARD}?mainTab=${tab}`, {
            replace: true,
        });
    };

    const navigateToViewProfileDetail = async () => {
        const draftId = localStorage.getItem("draftId");
        navigate(`${ROUTES.CUSTOMER_DETAILS_FORM}?mainTab=${tab}&draftId=${draftId}`,{
            state: {
                from: 'reviewPage',
            }
        });
    };

    const onAddNewCustomer = async () => {
        localStorage.removeItem("draftId");
        setIsSubmitDone(false);
        navigate(`${ROUTES.CUSTOMER_FORM}?mainTab=${tab}`, { replace: true });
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
                    title={STRINGS.ADD_NEW_CUSTOMER}
                    isFromReview={isFromReview}
                    onclickEdit={onclickEdit}
                />
                {customerFormData && (
                    <DndProvider backend={HTML5Backend}>
                        <OTPProvider>
                            <FormProvider
                                schema={customerFormData}
                                onSubmit={handleSubmit}
                                entityType={EntityType.CUSTOMER_ENTITY_TYPE}
                                initialData={updateFormData}
                                setIsSubmitDone={setIsSubmitDone}
                            >
                                <FormRenderer
                                    schema={customerFormData as any}
                                    onSubmit={handleSubmit}
                                    entityType={EntityType.CUSTOMER_ENTITY_TYPE}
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
                    title={STRINGS.CUSTOMER_ADDED_MSG}
                    desc={STRINGS.CUSTOMER_ADDED_MSG_DESC}
                    onGoHome={navigateToCustomerDashboard}
                    isActive={isSubmitDone}
                    onClose={() => setIsSubmitDone(false)}
                    data={submitResponseData}
                    onAddNew={onAddNewCustomer}
                    viewProfileDetail={navigateToViewProfileDetail}
                    dataMode={EntityType.CUSTOMER_ENTITY_TYPE}
                />
            </div>
        </>
    );
};

export default CustomerDetailsReview;
