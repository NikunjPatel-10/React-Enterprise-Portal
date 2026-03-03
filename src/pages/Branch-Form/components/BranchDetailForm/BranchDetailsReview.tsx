import  {useEffect, useState} from "react";
import {DndProvider} from "react-dnd";
import {HTML5Backend} from "react-dnd-html5-backend";
import {FormRenderer} from "../../../../shared/components/DynamicFormV2";
import {FormProvider} from "../../../../store/FormContext";
import {OTPProvider} from "../../../../store/OTPVerificationContext";
import { useNavigate, useSearchParams} from "react-router-dom";
import {getBranchFormDraft} from "../../utilities/services/branch-form.service.ts";
import {formData, processNestedObject} from "../../../Customer-Form/utilities/constants/core.constant.ts";
import {getCustomerSchema} from "../../../Customer-Form/utilities/services/customer-form.service.ts";
import CommonHeaderForReview from "../../../Customer-Form/components/CustomerDetailForm/CommonReviewFileHeader.tsx";
import { DynamicFormSuccessPopup } from "../../../../shared/components/Popups/Popups.ts";
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";
import {EntityJsonKey, EntityType, LayoutType, TabName} from "../../../../core/utilities/enums/core.enum.ts";
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";
import {useBreadcrumb} from "../../../../store/breadcrumbContext.tsx";
import {ROUTE_LABELS} from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";

const BranchDetailsReview = () => {
    const  [searchParams] = useSearchParams();
    const draftId = searchParams.get("draftId");
    const [formView, setFormView] = useState(true);
    const [customerFormData, setCustomerFormData] = useState<any>();
    const [updateFormData, setUpdateFormData] = useState<any>();
    const [submitResponseData, setSubmitResponseData] = useState(null);
    const [isSubmitDone, setIsSubmitDone] = useState(false);
    const navigate = useNavigate();
    const [isEditButtonClick, setIsEditButtonClick] = useState<boolean>(false)
    const [isFromReview, setIsFromReview] = useState(false);
    const { setBreadcrumbs } = useBreadcrumb();
    const tab = searchParams.get("mainTab");

    useEffect(() => {
        setBreadcrumbs([
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            { label: ROUTE_LABELS[ROUTES.BRANCH_DASHBOARD], link: ROUTES.BRANCH_DASHBOARD },
            ...(tab === TabName.BRANCH_LIST
                ? [{ label: TabName.BRANCH_BREADCRUMB_LIST, link: `${ROUTES.BRANCH_DASHBOARD}?mainTab=${TabName.BRANCH_LIST}` }]
                : []),
            { label: draftId  ?TabName.EDIT_BRANCH:ROUTE_LABELS[ROUTES.BRANCH_FORM],link: `${ROUTES.BRANCH_FORM}?mainTab=${tab}&draftId=${draftId}`},
            { label: ROUTE_LABELS[ROUTES.BRANCH_DETAILS_REVIEW], active: true },
        ]);
    }, [tab, setBreadcrumbs]);

    /**
     * for getting schema from database
     */


    useEffect(() => {
        getDynamicFormSchema();
        getBranchDraftApi(draftId, "");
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

    const handleSubmit = async (formData: Record<string, any>) => {
        setSubmitResponseData(formData);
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


    const navigateToBranchDashboard = async () => {
        navigate(`${ROUTES.BRANCH_DASHBOARD}?mainTab=${tab}`, {
            replace: true,
        });
    };

    const navigateToViewProfileDetail = async () => {
        const draftId = localStorage.getItem("draftId");
        navigate(`${ROUTES.BRANCH_DETAILS_FORM}?mainTab=${tab}&draftId=${draftId}`,{
            state: {
                from: 'reviewPage',
            }
        });
    };

    const onAddNewBranch = async () => {
        localStorage.removeItem("draftId");
        setIsSubmitDone(false);
        navigate(`${ROUTES.BRANCH_FORM}?mainTab=${tab}`, { replace: true });
    };

    return (
        <>
            <div style={{paddingTop: "24px"}}>
                <CommonHeaderForReview
                    title={STRINGS.ADD_NEW_BRANCH}
                    isFromReview={isFromReview}
                    onclickEdit={onclickEdit}
                />
                {customerFormData && (
                    <DndProvider backend={HTML5Backend}>
                        <OTPProvider>
                            <FormProvider
                                schema={customerFormData}
                                onSubmit={handleSubmit}
                                entityType={EntityType.BRANCH_ENTITY_TYPE}
                                initialData={updateFormData}
                                setIsSubmitDone={setIsSubmitDone}
                            >
                                <FormRenderer
                                    schema={customerFormData as any}
                                    onSubmit={handleSubmit}
                                    entityType={EntityType.BRANCH_ENTITY_TYPE}
                                    initialData={updateFormData}
                                    defineViewType={LayoutType.DEFAULT_LAYOUT_LIST}
                                    formView={formView}
                                    isFromReview={isFromReview}
                                    setIsSubmitDone={setIsSubmitDone}
                                    isEditButtonClick={isEditButtonClick}
                                    isFromReviewShowSubmitBtn={true}
                                />
                            </FormProvider>
                        </OTPProvider>
                    </DndProvider>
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
                    dataMode={EntityType.BRANCH_ENTITY_TYPE}
                />
            </div>
        </>
    );
};

export default BranchDetailsReview;
