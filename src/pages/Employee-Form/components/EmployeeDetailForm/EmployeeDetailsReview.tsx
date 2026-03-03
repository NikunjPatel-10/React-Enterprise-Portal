import  {useEffect, useState} from "react";
import {DndProvider} from "react-dnd";
import {HTML5Backend} from "react-dnd-html5-backend";
import {FormRenderer} from "../../../../shared/components/DynamicFormV2";
import {FormProvider} from "../../../../store/FormContext";
import {OTPProvider} from "../../../../store/OTPVerificationContext";
import {useLocation, useNavigate, useSearchParams} from "react-router-dom";
import {formData, processNestedObject} from "../../../Customer-Form/utilities/constants/core.constant.ts";
import CommonHeaderForReview from "../../../Customer-Form/components/CustomerDetailForm/CommonReviewFileHeader.tsx";
import {getEmployeeFormDraft, getEmployeeSchema} from "../../utilities/services/employee-form.service.ts";
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";
import {EntityJsonKey, EntityType, LayoutType, TabName} from "../../../../core/utilities/enums/core.enum.ts";
import { DynamicFormSuccessPopup } from "../../../../shared/components/Popups/Popups.ts";
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";
import {useBreadcrumb} from "../../../../store/breadcrumbContext.tsx";
import {ROUTE_LABELS} from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";

const EmployeeDetailsReview = () => {
    const  [searchParams] = useSearchParams();
    const draftId = searchParams.get("draftId");
    const [formView, setFormView] = useState(true);
    const screenName = EntityJsonKey.EMPLOYEE_JSON;
    const [isSubmitDone, setIsSubmitDone] = useState(false);
    const [employeeFormData, setEmployeeFormData] = useState<any>();
    const [updateFormData, setUpdateFormData] = useState<any>();
    const [isFromReview, setIsFromReview] = useState(false);
    const navigate = useNavigate();
    const [submitResponseData, setSubmitResponseData] = useState(null);
    const { setBreadcrumbs } = useBreadcrumb();
    const tab = searchParams.get("mainTab");

    useEffect(() => {
        setBreadcrumbs([
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            { label: ROUTE_LABELS[ROUTES.EMPLOYEE_DASHBOARD], link: ROUTES.EMPLOYEE_DASHBOARD },
            ...(tab === TabName.EMPLOYEE_LIST
                ? [{ label: TabName.EMPLOYEE_BREADCRUMB_LIST, link: `${ROUTES.EMPLOYEE_DASHBOARD}?mainTab=${TabName.EMPLOYEE_LIST}` }]
                : []),
            { label: draftId  ?TabName.EDIT_EMPLOYEE:ROUTE_LABELS[ROUTES.EMPLOYEE_FORM],link: `${ROUTES.EMPLOYEE_FORM}?mainTab=${tab}&draftId=${draftId}`},
            { label: ROUTE_LABELS[ROUTES.EMPLOYEE_DETAILS_REVIEW], active: true },
        ]);
    }, [tab, setBreadcrumbs]);



    const handleSubmit = async (formData: Record<string, any>) => {
        setSubmitResponseData(formData);
    };

    useEffect(() => {
        getDynamicFormSchema();
        getEmployeeDraftApi(draftId, "");
    }, []);

    const getEmployeeDraftApi = async (id: any, employeeId: any) => {
        try {
            const response = await getEmployeeFormDraft({
                draftId: id ?? "",
                employeeId: employeeId ?? '',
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
            const response = await getEmployeeSchema(formSchemaPayload);
            const res = response.data;
            if (res.rcode === 200) {
                if (response?.data?.rdata?.fieldJson) {
                    setEmployeeFormData(response?.data?.rdata?.fieldJson);
                }
            }
        } catch (error) {
            console.log(error);
        }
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
    

    const navigateToEmployeeDashboard = async () => {
        navigate(`${ROUTES.EMPLOYEE_DASHBOARD}?mainTab=${tab}`, {
            replace: true,
        });
    };

    const navigateToViewProfileDetail = async () => {
        const draftId = localStorage.getItem("draftId");
        navigate(`${ROUTES.EMPLOYEE_DETAILS_FORM}?mainTab=${tab}&draftId=${draftId}`,{
            state: {
                from: 'reviewPage',
            }
        });
    };

    const onAddNewEmployee = async () => {
        localStorage.removeItem("draftId");
        setIsSubmitDone(false);
        navigate(`${ROUTES.EMPLOYEE_FORM}?mainTab=${tab}`, { replace: true });
    };

    
    
    return (
        <>
            <div style={{paddingTop: "24px"}}>
                <CommonHeaderForReview
                    title={STRINGS.ADD_NEW_EMPLOYEE}
                    isFromReview={isFromReview}
                    onclickEdit={onclickEdit}
                />
                {employeeFormData && (
                    <DndProvider backend={HTML5Backend}>
                        <OTPProvider>
                            <FormProvider
                                schema={employeeFormData}
                                onSubmit={handleSubmit}
                                entityType={EntityType.EMPLOYEE_ENTITY_TYPE}
                                initialData={updateFormData}
                                setIsSubmitDone={setIsSubmitDone}
                            >
                                <FormRenderer
                                    schema={employeeFormData as any}
                                    onSubmit={handleSubmit}
                                    entityType={EntityType.EMPLOYEE_ENTITY_TYPE}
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
                    title={STRINGS.EMPLOYEE_ADDED_MSG}
                    desc={STRINGS.EMPLOYEE_ADDED_MSG_DESC}
                    onGoHome={navigateToEmployeeDashboard}
                    isActive={isSubmitDone}
                    onClose={() => setIsSubmitDone(false)}
                    data={submitResponseData}
                    onAddNew={onAddNewEmployee}
                    viewProfileDetail={navigateToViewProfileDetail}
                    dataMode={EntityType.EMPLOYEE_ENTITY_TYPE}
                />
            </div>
        </>
    );
};

export default EmployeeDetailsReview;
