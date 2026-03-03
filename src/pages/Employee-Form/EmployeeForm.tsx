import  {useEffect, useState} from "react";
import {useLocation, useNavigate, useSearchParams} from "react-router-dom";
import { getEmployeeFormDraft, getEmployeeSchema } from "./utilities/services/employee-form.service.ts";
import { processNestedObject, formData } from "../Customer-Form/utilities/constants/core.constant.ts";
import {EntityJsonKey, EntityType, TabName} from "../../core/utilities/enums/core.enum.ts";
import EmployeeFormInner from "./components/EmployeeFormInner/EmployeeFormInner.tsx";
import {STRINGS} from "../../core/utilities/constants/strings.tsx";
import EmployeeFormWrapper from "./components/EmployeeFormWrapper/EmployeeFormWrapper.tsx";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import { DynamicFormSuccessPopup } from "../../shared/components/Popups/Popups.ts";
import {useBreadcrumb} from "../../store/breadcrumbContext.tsx";
import {ROUTE_LABELS} from "../../shared/components/BreadCrumb/BreadCrumb.tsx";

const EmployeeForm = ({mode}: { mode: any }) => {
    const [employeeFormData, setEmployeeFormData] = useState<any>();
    const screenName = EntityJsonKey.EMPLOYEE_JSON;
    const [updateFormData, setUpdateFormData] = useState<any>();
    const  [searchParams] = useSearchParams();
    const approvedId = searchParams.get("approvedId");
    const draftId = searchParams.get("draftId");
    const [isSubmitDone, setIsSubmitDone] = useState(false);
    const [submitResponseData, setSubmitResponseData] = useState(null);
    const navigate = useNavigate();
    const data = localStorage.getItem("draftId") ?? '';
    const { setBreadcrumbs } = useBreadcrumb();
    const tab = searchParams.get("mainTab");
    const location = useLocation();

    useEffect(() => {
        setBreadcrumbs([
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            { label: ROUTE_LABELS[ROUTES.EMPLOYEE_DASHBOARD], link: ROUTES.EMPLOYEE_DASHBOARD },
            ...(tab === TabName.EMPLOYEE_LIST
                ? [{ label: TabName.EMPLOYEE_BREADCRUMB_LIST, link: `${ROUTES.EMPLOYEE_DASHBOARD}?mainTab=${TabName.EMPLOYEE_LIST}` }]
                : []),
            { label: ROUTE_LABELS[ROUTES.EMPLOYEE_FORM], active: true },
        ]);

        if(mode){
            setBreadcrumbs([
                { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
                { label: TabName.EMPLOYEE_SCREEN_CONFIG, active: true },
            ]);
        }else{
            setBreadcrumbs([
                { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
                { label: ROUTE_LABELS[ROUTES.EMPLOYEE_DASHBOARD], link: ROUTES.EMPLOYEE_DASHBOARD },
                ...(tab === TabName.EMPLOYEE_LIST
                    ? [{ label: TabName.EMPLOYEE_BREADCRUMB_LIST, link: `${ROUTES.EMPLOYEE_DASHBOARD}?mainTab=${TabName.EMPLOYEE_LIST}` }]
                    : []),
                ...(location && location.state && location.state.from === "profileDetail" ?
                        [
                            { label: ROUTE_LABELS[ROUTES.EMPLOYEE_DETAILS], link: `${ROUTES.EMPLOYEE_DETAILS}?mainTab=${TabName.EMPLOYEE_LIST}&approvedId=${approvedId}`},
                            { label: ROUTE_LABELS[ROUTES.EMPLOYEE_DETAILS_FORM], link: `${ROUTES.EMPLOYEE_DETAILS_FORM}?mainTab=${TabName.EMPLOYEE_LIST}&approvedId=${approvedId}`},
                        ]:[]
                ), ...(location && location.state && location.state.from === "detailPage" ?
                        [
                            { label: ROUTE_LABELS[ROUTES.EMPLOYEE_DETAILS_FORM], link: `${ROUTES.EMPLOYEE_DETAILS_FORM}?mainTab=${TabName.EMPLOYEE_LIST}&draftId=${draftId}`},
                        ]:[]
                ),
                { label: draftId || approvedId ?TabName.EDIT_EMPLOYEE:ROUTE_LABELS[ROUTES.EMPLOYEE_FORM], active: true },
            ]);
        }
    }, [tab, setBreadcrumbs]);



    const [customerInfoSection, setCustomerInfoSection] = useState({
        status: "",
        ownership: "",
        comment: "",
    });

    useEffect(() => {
        getDynamicFormSchema();
        if (mode === false) {
            if (draftId || approvedId) {
                if (approvedId) {
                    localStorage.removeItem("draftId");
                    getEmployeeDraftApi("", approvedId);
                } else if(draftId) {
                    getEmployeeDraftApi(draftId, "");
                }
            } else if (data) {
                getEmployeeDraftApi(data, "");
            }
        }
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

    const handleSubmit = async (formData: Record<string, any>) => {
        setSubmitResponseData(formData);
    };
    
    const navigateToEmployeeDashboard = async () => {
        navigate(`${ROUTES.EMPLOYEE_DASHBOARD}?mainTab=${tab}`, {
            replace: true,
        });
    };

    const navigateToViewProfileDetail = async () => {
        const draftId = localStorage.getItem("draftId");
        navigate(`${ROUTES.EMPLOYEE_DETAILS_FORM}?mainTab=${tab}&draftId=${draftId}`);
    };

    const onAddNewEmployee = async () => {
        localStorage.removeItem("draftId");
        setIsSubmitDone(false);
        navigate(`${ROUTES.EMPLOYEE_FORM}?mainTab=${tab}`, { replace: true });
        window.location.reload()
    };


    return (
        <div className="app-container">
            {employeeFormData && (
                <EmployeeFormWrapper
                    schema={employeeFormData}
                    onSubmit={handleSubmit}
                    entityType={EntityType.EMPLOYEE_ENTITY_TYPE}
                    draftId={draftId ?draftId : data ?? ""}
                    approvedId={approvedId ?approvedId : ""}
                    initialData={updateFormData}
                    setIsSubmitDone={setIsSubmitDone}
                >
                    <EmployeeFormInner
                        schema={employeeFormData}
                        onSubmit={handleSubmit}
                        isFromDynamicForm={mode}
                        screenName={screenName}
                        initialData={updateFormData}
                        nodeData={customerInfoSection}
                        draftId={draftId ? draftId : data ?? ""}
                        approvedId={approvedId ? approvedId : ""}
                    />
                </EmployeeFormWrapper>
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
                addNewLabel={STRINGS.ADD_NEW_EMPLOYEE}
                dataMode={EntityType.EMPLOYEE_ENTITY_TYPE}
            />
        </div>
    );
};

export default EmployeeForm;
