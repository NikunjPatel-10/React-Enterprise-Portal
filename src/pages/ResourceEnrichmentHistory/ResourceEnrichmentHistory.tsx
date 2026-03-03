import { useEffect, useState } from 'react';
import './ResourceEnrichmentHistory.css';
import ResourceEnrichmentActivities from './components/ResourceEnrichmentActivities/ResourceEnrichmentActivities';
import { useSelector, useDispatch } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { applyFilters } from './utilities/helper/applyFilters';
import { setResourceId, setResourceType } from './utilities/slices/singleResourceActivityFilterSlice';
import { findPrimaryContact } from '../../shared/utilities/helpers/contactHelpers';
import { getBranchFormDraft } from '../Branch-Form/utilities/services/branch-form.service';
import { getCustomerFormDraft } from '../Customer-Form/utilities/services/customer-form.service';
import { getEmployeeFormDraft } from '../Employee-Form/utilities/services/employee-form.service';
import { getVendorFormDraft } from '../Vendor-Form/utilities/services/vendor-form.service';
import ResourceEnrichmentHistoryHeader from './components/ResourceEnrichmentHistoryHeader/ResourceEnrichmentHistoryHeader';
import {EntityState, TabName} from '../../core/utilities/enums/core.enum';
import {useBreadcrumb} from "../../store/breadcrumbContext.tsx";
import {ROUTE_LABELS} from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {ROUTES} from "../../core/utilities/constants/routes.tsx";
import {
  tabBreadcrumbMap, tabBreadcrumbMapBook,
  tabBreadcrumbMapCustomer, tabBreadcrumbMapEmployee, tabBreadcrumbMapProduct, tabBreadcrumbMapSystemUser,
  tabBreadcrumbMapVendor
} from "../../core/utilities/constants/Tabs-constants.tsx";
import {RootState} from "@reduxjs/toolkit/query";
import { lockScroll, unlockScroll } from '../../shared/utilities/functions/scrollLock.ts';
import axiosInstance, {endpoints} from "../../utils/axios.ts";

const ResourceEnrichmentHistory = () => {
  const dispatch = useDispatch();
  const filters = useSelector((state: RootState) => state.singleResourceActivityfilters);

  // ✅ Get resourceId and resourceType directly from URL query params
  const [searchParams] = useSearchParams();
  const resourceId = searchParams.get('resourceId');
  const resourceType = searchParams.get('resourceType');
  const {setBreadcrumbs} = useBreadcrumb();
  const tab = searchParams.get("mainTab");
  const screenName = searchParams.get("resourceType");
    // ✅ Contact info section state
    const [contactInfoSection, setContactInfoSection] = useState({
      contactPersonName: '',
      phoneNumber: '',
      emailAddress: '',
      code: '',
      type: '',
      gstNumber: '',
      panNumber: '',
      title: '',
      status: '',
      ownership: '',
      comment: '',
    });

  useEffect(() => {
    // Get the current tab from state or URL
    const currentTab = tab || searchParams.get("mainTab") || TabName.DASHBOARD;

    // Base breadcrumbs
    const baseCrumbs = [
      {label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME},
      {
        label: screenName === EntityState.BRANCH_APPROVED
            ? ROUTE_LABELS[ROUTES.BRANCH_DASHBOARD]
            : screenName === EntityState.CUSTOMER_APPROVED
                ? ROUTE_LABELS[ROUTES.CUSTOMER_DASHBOARD]
                : screenName === EntityState.VENDOR_APPROVED
                    ? ROUTE_LABELS[ROUTES.VENDOR_DASHBOARD]
                    : screenName === EntityState.BOOK_SETTING
                        ? ROUTE_LABELS[ROUTES.BOOK_SETTINGS]
                        :screenName === EntityState.PRODUCT_APPROVED
                            ? ROUTE_LABELS[ROUTES.PRODUCT_DASHBOARD]
                            : screenName === EntityState.TENENT_USER
                            ? ROUTE_LABELS[ROUTES.SYSTEM_USER_DASHBOARD]
                            : ROUTE_LABELS[ROUTES.EMPLOYEE_DASHBOARD],
        link: screenName === EntityState.BRANCH_APPROVED
            ? ROUTES.BRANCH_DASHBOARD
            : screenName === EntityState.CUSTOMER_APPROVED
                ? ROUTES.CUSTOMER_DASHBOARD
                : screenName === EntityState.VENDOR_APPROVED
                    ? ROUTES.VENDOR_DASHBOARD
                    : screenName === EntityState.BOOK_SETTING
                        ? ROUTES.BOOK_SETTINGS
                        :screenName === EntityState.PRODUCT_APPROVED
                            ? ROUTES.PRODUCT_DASHBOARD
                            :screenName === EntityState.TENENT_USER
                            ? ROUTES.SYSTEM_USER_DASHBOARD
                            : ROUTES.EMPLOYEE_DASHBOARD
      },
    ];

    // Optional dynamic breadcrumb based on currentTab

    let dynamicCrumb: { label: string; link: string }[] = [];

    if (screenName === EntityState.BRANCH_APPROVED) {
      dynamicCrumb =  [
        {
          label: tabBreadcrumbMap[currentTab].label,
          link: tabBreadcrumbMap[currentTab].link,
        },
      ];
    } else if (screenName === EntityState.CUSTOMER_APPROVED) {
      dynamicCrumb =  [
        {
          label: tabBreadcrumbMapCustomer[currentTab].label,
          link: tabBreadcrumbMapCustomer[currentTab].link,
        },
      ];
    } else if (screenName === EntityState.VENDOR_APPROVED) {
      dynamicCrumb =  [
        {
          label: tabBreadcrumbMapVendor[currentTab].label,
          link: tabBreadcrumbMapVendor[currentTab].link,
        },
      ];
    } else if (screenName === EntityState.BOOK_SETTING) {
      dynamicCrumb =  [
        {
          label: tabBreadcrumbMapBook[currentTab].label,
          link: tabBreadcrumbMapBook[currentTab].link,
        },
      ];
    } else if (screenName === EntityState.EMPLOYEE_APPROVED){
      dynamicCrumb =  [
        {
          label: tabBreadcrumbMapEmployee[currentTab].label,
          link: tabBreadcrumbMapEmployee[currentTab].link,
        },
      ];
    }else if (screenName === EntityState.PRODUCT_APPROVED){
      dynamicCrumb =  [
        {
          label: tabBreadcrumbMapProduct[currentTab].label,
          link: tabBreadcrumbMapProduct[currentTab].link,
        },
      ];
    }else if (screenName === EntityState.TENENT_USER){
      dynamicCrumb =  [
        {
          label: tabBreadcrumbMapSystemUser[currentTab].label,
          link: tabBreadcrumbMapSystemUser[currentTab].link,
        },
      ];
    }


    // Last breadcrumb (active)
    const lastCrumb = [
      {
        label: ROUTE_LABELS[ROUTES.RESOURCE_ENRICHMENT_ACTIVITY],
        active: true
      }
    ];

    setBreadcrumbs([...baseCrumbs, ...dynamicCrumb, ...lastCrumb]);
  }, [tab, searchParams, setBreadcrumbs]);




  // ✅ Dispatch resource type/id and apply filters only when both exist
  useEffect(() => {
    if (resourceId && resourceType) {
      dispatch(setResourceType(resourceType));
      dispatch(setResourceId(resourceId));

        applyFilters(dispatch, {
          ...filters,
          selectedResourceType: resourceType,
          selectedResourceId: resourceId,
        });

    }
  }, [dispatch, resourceId, resourceType]);

  // ✅ Load draft data for all entity types
  useEffect(() => {
    if (!resourceId || !resourceType) return;

    switch (resourceType) {
      case EntityState.BRANCH_APPROVED:
        getBranchDraftApi('', resourceId);
        break;
      case EntityState.BRANCH_DRAFT:
        getBranchDraftApi(resourceId, '');
        break;
      case EntityState.CUSTOMER_APPROVED:
        getCustomerDraftApi('', resourceId);
        break;
      case EntityState.CUSTOMER_DRAFT:
        getCustomerDraftApi(resourceId, '');
        break;
      case EntityState.EMPLOYEE_APPROVED:
        getEmployeeDraftApi('', resourceId);
        break;
      case EntityState.EMPLOYEE_DRAFT:
        getEmployeeDraftApi(resourceId, '');
        break;
      case EntityState.VENDOR_APPROVED:
        getVendorDraftApi('', resourceId);
        break;
      case EntityState.VENDOR_DRAFT:
        getVendorDraftApi(resourceId, '');
        break;
        case EntityState.TENENT_USER:
          gerSystemUserGetByIdApi();
        break;
      default:
        break;
    }
  }, [resourceId, resourceType]);

   // UseEffect to Lock the scroll of the body using lockscroll function
        useEffect(() => {
            lockScroll();
            return () => {
                unlockScroll();
            };
        }, []);

  // ✅ API functions remain unchanged
  const getBranchDraftApi = async (id: any, branchId: any) => {
    try {
      const response = await getBranchFormDraft({ draftId: id ?? '', branchId: branchId ?? '' });
      const res = response.data;
      if (res.rcode === 200 && response?.data?.rdata?.dataJson?.draftRecord) {
        const data = response.data.rdata.dataJson.draftRecord;
        setContactInfoSection({
          contactPersonName: data?.contactInfoSection?.contactPersonName ?? '',
          phoneNumber: data?.contactInfoSection?.phoneNumber ?? '',
          emailAddress: data?.contactInfoSection?.emailAddress ?? '',
          code: data?.companyPrimaryInfoSection?.branchCode ?? '',
          type: data?.companyPrimaryInfoSection?.branchType ?? '',
          gstNumber: data?.companyPrimaryInfoSection?.gstNumber ?? '',
          panNumber: data?.companyPrimaryInfoSection?.panNumber ?? '',
          title: data?.companyPrimaryInfoSection?.branchTitle ?? '',
          status: response?.data?.rdata?.metaData?.status ?? '',
          ownership: response?.data?.rdata?.metaData?.ownership ?? '',
          comment: response?.data?.rdata?.metaData?.comment ?? '',
        });
      }
    } catch (error) {
      console.log(error);
    }
  };

  const getCustomerDraftApi = async (id: any, customerId: any) => {
    try {
      const response = await getCustomerFormDraft({ draftId: id ?? '', customerId: customerId ?? '' });
      const res = response.data;
      if (res.rcode === 200 && response?.data?.rdata?.dataJson?.draftRecord) {
        const data = response.data.rdata.dataJson.draftRecord;
        const primaryContact = findPrimaryContact(data?.contactInfoSection?.repeatableContactSection);
        setContactInfoSection({
          contactPersonName: primaryContact?.contactPersonName ?? '',
          phoneNumber: primaryContact?.phoneNumber ?? '',
          emailAddress: primaryContact?.emailAddress ?? '',
          code: data?.companyInfoSection?.customerCode ?? '',
          type: data?.companyInfoSection?.customerType ?? '',
          gstNumber: data?.companyInfoSection?.gstNumber ?? '',
          panNumber: data?.companyInfoSection?.panNumber ?? '',
          title: data?.companyInfoSection?.legalName ?? '',
          status: response?.data?.rdata?.metaData?.status ?? '',
          ownership: response?.data?.rdata?.metaData?.ownership ?? '',
          comment: response?.data?.rdata?.metaData?.comment ?? '',
        });
      }
    } catch (error) {
      console.log(error);
    }
  };

  const getEmployeeDraftApi = async (id: any, employeeId: any) => {
    try {
      const response = await getEmployeeFormDraft({ draftId: id ?? '', employeeId: employeeId ?? '' });
      const res = response.data;
      if (res.rcode === 200 && response?.data?.rdata?.dataJson?.draftRecord) {
        const data = response.data.rdata.dataJson.draftRecord;
        const primaryContact = findPrimaryContact(data?.contactInfoSection?.repeatableContactSection);
        setContactInfoSection({
          contactPersonName: primaryContact?.contactPersonName ?? '',
          phoneNumber: primaryContact?.phoneNumber ?? '',
          emailAddress: primaryContact?.emailAddress ?? '',
          code: data?.primaryInfoSection?.employeeCode ?? '',
          type: data?.primaryInfoSection?.employeeType ?? '',
          gstNumber: data?.primaryInfoSection?.gstNumber ?? '',
          panNumber: data?.primaryInfoSection?.panNumber ?? '',
          title: data?.primaryInfoSection?.employeeName ?? '',
          status: response?.data?.rdata?.metaData?.status ?? '',
          ownership: response?.data?.rdata?.metaData?.ownership ?? '',
          comment: response?.data?.rdata?.metaData?.comment ?? '',
        });
      }
    } catch (error) {
      console.log(error);
    }
  };

  const getVendorDraftApi = async (id: any, vendorId: any) => {
    try {
      const response = await getVendorFormDraft({ draftId: id ?? '', vendorId: vendorId ?? '' });
      const res = response.data;
      if (res.rcode === 200 && response?.data?.rdata?.dataJson?.draftRecord) {
        const data = response.data.rdata.dataJson.draftRecord;
        const primaryContact = findPrimaryContact(data?.contactInfoSection?.repeatableContactSection);
        setContactInfoSection({
          contactPersonName: primaryContact?.contactPersonName ?? '',
          phoneNumber: primaryContact?.phoneNumber ?? '',
          emailAddress: primaryContact?.emailAddress ?? '',
          code: data?.companyInfoSection?.customerCode ?? '',
          type: data?.companyInfoSection?.customerType ?? '',
          gstNumber: data?.companyInfoSection?.gstNumber ?? '',
          panNumber: data?.companyInfoSection?.panNumber ?? '',
          title: data?.companyInfoSection?.legalName ?? '',
          status: response?.data?.rdata?.metaData?.status ?? '',
          ownership: response?.data?.rdata?.metaData?.ownership ?? '',
          comment: response?.data?.rdata?.metaData?.comment ?? '',
        });
      }
    } catch (error) {
      console.log(error);
    }
  };

  const gerSystemUserGetByIdApi = async () => {
    try {
      const response: any = await axiosInstance.post(endpoints.dashboardSystemUser.dashboardSystemUserGetById, {
        systemUserId: resourceId ?? ''
      });
      const res = response.data;
      if (res.rcode === 200) {
        const userData = res.rdata;
        setContactInfoSection({
          contactPersonName: userData.displayName || '-',
          phoneNumber: userData.mobileNumber || '-',
          emailAddress: userData.email || '-',
          code: '',
          type: '',
          gstNumber: '',
          panNumber: '',
          title: userData.displayName || '-',
          status: userData.activeStatus || '-',
          ownership: '',
          comment: '',
        });
        // Update formData with API response data
      }
    } catch (error) {
      console.log(error);
    }
  }


  return (
    <div className='resource-enrichment-history-wrapper'>
     {contactInfoSection && <ResourceEnrichmentHistoryHeader
        name={contactInfoSection?.title}
        code={contactInfoSection?.code}
        gstNumber={contactInfoSection?.gstNumber}
        panNumber={contactInfoSection?.panNumber}
        phone={contactInfoSection?.phoneNumber}
        email={contactInfoSection?.emailAddress}
      />
     }
      <ResourceEnrichmentActivities />
    </div>
  );
};

export default ResourceEnrichmentHistory;
