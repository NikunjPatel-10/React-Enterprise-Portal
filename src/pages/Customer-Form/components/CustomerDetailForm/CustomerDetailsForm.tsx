import  { useEffect, useState } from "react";
import './CustomerDetailsForm.css'
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { FormRenderer } from "../../../../shared/components/DynamicFormV2";
import { FormProvider } from "../../../../store/FormContext";
import { OTPProvider } from "../../../../store/OTPVerificationContext";
import ShareEntry from "../../../ResourceEnrichmentDetails/components/ShareEntry/ShareEntry";
import { processNestedObject, formData } from "../../utilities/constants/core.constant";
import { getCustomerFormDraft, getCustomerSchema } from "../../utilities/services/customer-form.service";
import {useLocation, useSearchParams} from "react-router-dom";
import CustomerHeader from "../../../Dashboard-Customer/Components/CustomerHeader/CustomerHeader.tsx";
import {findPrimaryContact} from "../../../../shared/utilities/helpers/contactHelpers.ts";
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";
import { useBreadcrumb } from "../../../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {
  EntityJsonKey,
  EntityState,
  EntityType,
  LayoutType,
  TabName
} from "../../../../core/utilities/enums/core.enum.ts";
import {tabBreadcrumbMapCustomer} from "../../../../core/utilities/constants/Tabs-constants.tsx";

const CustomerDetailsForm = () => {
  const  [searchParams] = useSearchParams();
  const approvedId = searchParams.get("approvedId");
  const draftId = searchParams.get("draftId");
  const [customerFormData, setCustomerFormData] =
    useState<any>();
  const screenName = EntityJsonKey.CUSTOMER_JSON;
  const [updateFormData, setUpdateFormData] = useState<any>();
  const [showShareEntry, setShowShareEntry] = useState(false);
  const primaryContact = findPrimaryContact(updateFormData?.repeatableContactSection);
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
      {label: ROUTE_LABELS[ROUTES.CUSTOMER_DASHBOARD], link: ROUTES.CUSTOMER_DASHBOARD},
    ];

    // Optional dynamic breadcrumb based on currentTab
    const dynamicCrumb = tabBreadcrumbMapCustomer[currentTab]
        ? [
          {
            label: tabBreadcrumbMapCustomer[currentTab].label,
            link: tabBreadcrumbMapCustomer[currentTab].link,
          },
        ]
        : [];

    // Last breadcrumb (active)
    const lastCrumb = [
      ...(location && location.state && location.state.from === "profileDetail"
          ? [{
            label: ROUTE_LABELS[ROUTES.CUSTOMER_DETAILS],
            link: `${ROUTES.CUSTOMER_DETAILS}?mainTab=${tab}&screenName=${EntityState.CUSTOMER_APPROVED}&draftId=${draftId}&approvedId=${approvedId}`
          }]
          : isFrom === "add" ? [{
            label: ROUTE_LABELS[ROUTES.CUSTOMER_FORM],
            link: `${ROUTES.CUSTOMER_FORM}?mainTab=${tab}&draftId=${draftId}`
          }] :isFrom === "edit" ? [{
            label: TabName.EDIT_CUSTOMER,
            link: `${ROUTES.CUSTOMER_FORM}?mainTab=${tab}&draftId=${draftId}`
          }]:[]),
      {label: ROUTE_LABELS[ROUTES.CUSTOMER_DETAILS_FORM], active: true}
    ];

    setBreadcrumbs([...baseCrumbs, ...dynamicCrumb, ...lastCrumb]);
  }, [tab, searchParams, setBreadcrumbs]);

  useEffect(() => {
    getDynamicFormSchema();
    if (approvedId) {
      localStorage.removeItem("draftId");
      getCustomerDraftApi("", approvedId);
    } else if(draftId) {
      getCustomerDraftApi(draftId, "");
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

  return (
    <>
      <div style={{ paddingTop: "24px" }}>
        {customerInfoSection?.status && (<CustomerHeader
            name={updateFormData?.legalName}
            gstNumber={updateFormData?.gstNumber ?? '-'}
            panNumber={updateFormData?.panNumber ?? '-'}
            phone={primaryContact?.phoneNumber ?? '-'}
            email={primaryContact?.emailAddress ?? '-'}
            customer={customerInfoSection}
            approvedId={approvedId}
            draftId={draftId}
            setShowShareEntry={setShowShareEntry}
            isShowOwnerShipButton={true}
            onclick={()=>{}}
        />)}

        {customerFormData && (
          <DndProvider backend={HTML5Backend}>
            <OTPProvider>
              <FormProvider
                schema={customerFormData}
                onSubmit={() => {}}
                entityType={EntityType.CUSTOMER_ENTITY_TYPE}
                initialData={updateFormData}
              >
                <FormRenderer
                  schema={customerFormData as any}
                  onSubmit={() => {}}
                  entityType={EntityType.CUSTOMER_ENTITY_TYPE}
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
        resourceType={approvedId ? EntityState.CUSTOMER_APPROVED : EntityState.CUSTOMER_DRAFT}
      />
}
    </>
  );
};

export default CustomerDetailsForm;
