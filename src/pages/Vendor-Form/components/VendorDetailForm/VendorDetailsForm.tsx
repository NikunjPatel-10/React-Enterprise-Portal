import  { useEffect, useState } from "react";

import './VendorDetailsForm.css'
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { FormRenderer } from "../../../../shared/components/DynamicFormV2";
import { FormProvider } from "../../../../store/FormContext";
import { OTPProvider } from "../../../../store/OTPVerificationContext";
import ShareEntry from "../../../ResourceEnrichmentDetails/components/ShareEntry/ShareEntry";
import {useLocation, useSearchParams} from "react-router-dom";
import {findPrimaryContact} from "../../../../shared/utilities/helpers/contactHelpers.ts";
import { getVendorFormDraft, getVendorSchema } from "../../utilities/services/vendor-form.service.ts";
import VendorHeader from "../../../Dashboard-Vendor/Components/VendorHeader/VendorHeader.tsx";
import { formData, processNestedObject } from "../../../Customer-Form/utilities/constants/core.constant.ts";
import {
  EntityJsonKey,
  EntityState,
  EntityType,
  LayoutType,
  TabName
} from "../../../../core/utilities/enums/core.enum.ts";
import {useBreadcrumb} from "../../../../store/breadcrumbContext.tsx";
import {ROUTE_LABELS} from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";
import {
  tabBreadcrumbMapCustomer,
  tabBreadcrumbMapVendor
} from "../../../../core/utilities/constants/Tabs-constants.tsx";

const VendorDetailsForm = () => {
  const [customerFormData, setCustomerFormData] =
    useState<any>();
  const  [searchParams] = useSearchParams();
  const approvedId = searchParams.get("approvedId");
  const draftId = searchParams.get("draftId");
  const screenName = EntityJsonKey.VENDOR_JSON;
  const [updateFormData, setUpdateFormData] = useState<any>();
  const [showShareEntry, setShowShareEntry] = useState(false);
  const primaryContact = findPrimaryContact(updateFormData?.repeatableContactSection);
  const [vendorInfoSection, setVendorInfoSection] = useState({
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
      {label: ROUTE_LABELS[ROUTES.VENDOR_DASHBOARD], link: ROUTES.VENDOR_DASHBOARD},
    ];

    // Optional dynamic breadcrumb based on currentTab
    const dynamicCrumb = tabBreadcrumbMapVendor[currentTab]
        ? [
          {
            label: tabBreadcrumbMapVendor[currentTab].label,
            link: tabBreadcrumbMapVendor[currentTab].link,
          },
        ]
        : [];

    // Last breadcrumb (active)
    const lastCrumb = [
      ...(location && location.state && location.state.from === "profileDetail"
          ? [{
            label: ROUTE_LABELS[ROUTES.VENDOR_DETAILS],
            link: `${ROUTES.VENDOR_DETAILS}?mainTab=${tab}&screenName=${EntityState.VENDOR_APPROVED}&draftId=${draftId}&approvedId=${approvedId}`
          }]
          : isFrom === "add" ? [{
            label: ROUTE_LABELS[ROUTES.VENDOR_FORM],
            link: `${ROUTES.VENDOR_FORM}?mainTab=${tab}&draftId=${draftId}`
          }] :isFrom === "edit" ? [{
            label: TabName.EDIT_VENDOR,
            link: `${ROUTES.VENDOR_FORM}?mainTab=${tab}&draftId=${draftId}`
          }]:[]),
      {label: ROUTE_LABELS[ROUTES.VENDOR_DETAILS_FORM], active: true}
    ];

    setBreadcrumbs([...baseCrumbs, ...dynamicCrumb, ...lastCrumb]);
  }, [tab, searchParams, setBreadcrumbs]);


  /**
   * for getting schema from database
   */

  useEffect(() => {
    getDynamicFormSchema();
    if (approvedId) {
      localStorage.removeItem("draftId");
      getVendorDraftApi("", approvedId);
    } else if(draftId) {
      getVendorDraftApi(draftId, "");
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
        {vendorInfoSection?.status && (<VendorHeader
            name={updateFormData?.legalName}
            gstNumber={updateFormData?.gstNumber ?? '-'}
            panNumber={updateFormData?.panNumber ?? '-'}
            phone={primaryContact?.phoneNumber ?? '-'}
            email={primaryContact?.emailAddress ?? '-'}
            vendor={vendorInfoSection}
            approvedId={approvedId}
            draftId={draftId}
            setShowShareEntry={setShowShareEntry}
            isShowOwnerShipButton={true}
            onclick={() => {
            }}
        />)}
        {customerFormData && (
          <DndProvider backend={HTML5Backend}>
            <OTPProvider>
              <FormProvider
                schema={customerFormData}
                onSubmit={() => {}}
                entityType={EntityType.VENDOR_ENTITY_TYPE}
                initialData={updateFormData}
              >
                <FormRenderer
                  schema={customerFormData as any}
                  onSubmit={() => {}}
                  entityType={EntityType.VENDOR_ENTITY_TYPE}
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
        resourceType={approvedId ? EntityState.VENDOR_APPROVED : EntityState.VENDOR_DRAFT}
      />
}
    </>
  );
};

export default VendorDetailsForm;
