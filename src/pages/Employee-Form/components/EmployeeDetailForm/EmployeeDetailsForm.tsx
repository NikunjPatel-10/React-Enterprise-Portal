import  { useEffect, useState } from "react";

import './EmployeeDetailsForm.css'
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { FormRenderer } from "../../../../shared/components/DynamicFormV2";
import { FormProvider } from "../../../../store/FormContext";
import { OTPProvider } from "../../../../store/OTPVerificationContext";
import ShareEntry from "../../../ResourceEnrichmentDetails/components/ShareEntry/ShareEntry";
import {useLocation, useNavigate, useSearchParams} from "react-router-dom";
import {findPrimaryContact} from "../../../../shared/utilities/helpers/contactHelpers.ts";
import { formData, processNestedObject } from "../../../Customer-Form/utilities/constants/core.constant.ts";
import { getEmployeeFormDraft, getEmployeeSchema } from "../../utilities/services/employee-form.service.ts";
import EmployeeHeader from "../../../Dashboard-Employee/Components/EmployeeHeader/EmployeeHeader.tsx";
import {
  EntityJsonKey,
  EntityState,
  EntityType,
  LayoutType, TabName,
  WorkflowStatus
} from "../../../../core/utilities/enums/core.enum.ts";
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";
import {useBreadcrumb} from "../../../../store/breadcrumbContext.tsx";
import {ROUTE_LABELS} from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {
  tabBreadcrumbMapCustomer,
  tabBreadcrumbMapEmployee
} from "../../../../core/utilities/constants/Tabs-constants.tsx";

const EmployeeDetailsForm = () => {
  const  [searchParams] = useSearchParams();
  const approvedId = searchParams.get("approvedId");
  const draftId = searchParams.get("draftId");
  const [employeeFormData, setEmployeeFormData] = useState<any>();
  const screenName = EntityJsonKey.EMPLOYEE_JSON;

  const [updateFormData, setUpdateFormData] = useState<any>();
  const [showShareEntry, setShowShareEntry] = useState(false);
  const primaryContact = findPrimaryContact(updateFormData?.repeatableContactSection);
  const navigate = useNavigate()
  const [customerInfoSection, setCustomerInfoSection] = useState({
    status: "",
    ownership: "",
    comment: "",
  });

  const { setBreadcrumbs } = useBreadcrumb();
  const tab = searchParams.get("mainTab");
  const location = useLocation();
  const isFrom = searchParams.get("isFrom");

  useEffect(() => {
    // Get the current tab from state or URL
    const currentTab = tab || searchParams.get("mainTab") || TabName.DASHBOARD;

    // Base breadcrumbs
    const baseCrumbs = [
      {label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME},
      {label: ROUTE_LABELS[ROUTES.EMPLOYEE_DASHBOARD], link: ROUTES.EMPLOYEE_DASHBOARD},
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
      ...(location && location.state && location.state.from === "profileDetail"
          ? [{
            label: ROUTE_LABELS[ROUTES.EMPLOYEE_DETAILS],
            link: `${ROUTES.EMPLOYEE_DETAILS}?mainTab=${tab}&screenName=${EntityState.EMPLOYEE_APPROVED}&draftId=${draftId}&approvedId=${approvedId}`
          }]
          : isFrom === "add" ? [{
            label: ROUTE_LABELS[ROUTES.EMPLOYEE_FORM],
            link: `${ROUTES.EMPLOYEE_FORM}?mainTab=${tab}&draftId=${draftId}`
          }] :isFrom === "edit" ? [{
            label: TabName.EDIT_EMPLOYEE,
            link: `${ROUTES.EMPLOYEE_FORM}?mainTab=${tab}&draftId=${draftId}`
          }]:[]),
      {label: ROUTE_LABELS[ROUTES.EMPLOYEE_DETAILS_FORM], active: true}
    ];

    setBreadcrumbs([...baseCrumbs, ...dynamicCrumb, ...lastCrumb]);
  }, [tab, searchParams, setBreadcrumbs]);


  useEffect(() => {
    getDynamicFormSchema();
    if (approvedId) {
      localStorage.removeItem("draftId");
      getEmployeeDraftApi("", approvedId);
    } else if(draftId) {
      getEmployeeDraftApi(draftId, "");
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


  return (
    <>
      <div style={{ paddingTop: "24px" }}>
        {customerInfoSection?.status && (<EmployeeHeader
            name={updateFormData?.employeeName}
            aadharNumber={updateFormData?.aadharNumber ?? '-'}
            panNumber={updateFormData?.panNumber ?? '-'}
            phone={primaryContact?.phoneNumber ?? '-'}
            email={primaryContact?.emailAddress ?? '-'}
            employee={customerInfoSection}
            approvedId={approvedId}
            draftId={draftId}
            setShowShareEntry={setShowShareEntry}
            isShowOwnerShipButton={true}
            onclick={() => {
            }}
        />)}
        {employeeFormData && (
          <DndProvider backend={HTML5Backend}>
            <OTPProvider>
              <FormProvider
                schema={employeeFormData}
                onSubmit={() => {}}
                entityType={EntityType.EMPLOYEE_ENTITY_TYPE}
                initialData={updateFormData}
              >
                <FormRenderer
                  schema={employeeFormData as any}
                  onSubmit={() => {}}
                  entityType={EntityType.EMPLOYEE_ENTITY_TYPE}
                  initialData={updateFormData}
                  defineViewType={LayoutType.DEFAULT_LAYOUT_LIST}
                  formView={true}
                  showSubmitBUtton={false}
                />
              </FormProvider>
            </OTPProvider>
          </DndProvider>
        )}
      </div>
      { 
           showShareEntry && <ShareEntry
        isActive={showShareEntry}
        onCancel={() => setShowShareEntry(false)}
        resourceId={approvedId ?approvedId:draftId}
        resourceType={approvedId ? EntityState.EMPLOYEE_APPROVED : EntityState.EMPLOYEE_DRAFT}/>
      }
    </>
  );
};

export default EmployeeDetailsForm;
