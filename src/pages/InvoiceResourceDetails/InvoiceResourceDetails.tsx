import React, {useEffect, useState} from "react";
import "./InvoiceResourceDetails.css";

import {useLocation, useNavigate, useSearchParams} from "react-router-dom";
import ShareEntry from "../ResourceEnrichmentDetails/components/ShareEntry/ShareEntry.tsx";
import { findPrimaryContact } from "../../shared/utilities/helpers/contactHelpers.ts";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import InvoiceResourceProfile from "./components/InvoiceResourceProfile/InvoiceResourceProfile.tsx";
import InvoiceResourceInsights from "./components/InvoiceResourceInsights/InvoiceResourceInsights.tsx";
import {useBreadcrumb} from "../../store/breadcrumbContext.tsx";
import {EntityState, EntityType, TabName, UiLabel} from "../../core/utilities/enums/core.enum.ts";
import {ROUTE_LABELS} from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {tabBreadcrumbMapInvoice} from "../../core/utilities/constants/Tabs-constants.tsx";
import { ArrowExport, Exapand, ExportIcon, PDF, PdfSample, RefreshCircle } from "../../shared/utilities/assets/shared.assets.ts";
import PdfViewer from "../../shared/components/PDFViewer/PdfViewer.tsx";

const InvoiceResourceDetails = () => {
    const [showShareEntry, setShowShareEntry] = useState(false);
    const  [searchParams] = useSearchParams();
    const approvedId = searchParams.get("approvedId");
    const screenName = searchParams.get("screenName");
    const navigate = useNavigate()
    const location = useLocation();
    const [nodeData, setNodeData] = useState(location.state);

    const { setBreadcrumbs } = useBreadcrumb();
    const tab = searchParams.get("mainTab");

    useEffect(() => {
        // Get the current tab from state or URL
        const currentTab = tab || searchParams.get("mainTab") || TabName.DASHBOARD;

        // Base breadcrumbs
        const baseCrumbs = [
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            { label: ROUTE_LABELS[ROUTES.INVOICE_DASHBOARD], link: ROUTES.INVOICE_DASHBOARD },
        ];

        // Optional dynamic breadcrumb based on currentTab
        const dynamicCrumb = tabBreadcrumbMapInvoice[currentTab]
            ? [
                {
                    label: tabBreadcrumbMapInvoice[currentTab].label,
                    link: tabBreadcrumbMapInvoice[currentTab].link,
                },
            ]
            : [];

        // Last breadcrumb (active)
        const lastCrumb = [
            { label: ROUTE_LABELS[ROUTES.INVOICE_DETAILS], active: true }
        ];

        setBreadcrumbs([...baseCrumbs, ...dynamicCrumb, ...lastCrumb]);
    }, [tab, searchParams, setBreadcrumbs]);



    // Store nodeData when component mounts or location.state changes
    useEffect(() => {
        if (location.state) {
            setNodeData(location.state);
        }
    }, [location.state]);
    const [responseData, setResponseData] = useState<any>(null);


    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);
    /// DRAFT API CALL FUNCTION FOR VENDOR,CUSTOMER,Invoice,BRANCH

    useEffect(() => {
        if (approvedId) {
            // getInvoiceDraftApi("", approvedId);
        }
    }, []);


    const [contactInfoSection, setContactInfoSection] = useState({
        contactPersonName: "",
        phoneNumber: "",
        emailAddress: "",
        title: "",
    });
    const getInvoiceDraftApi = async (id: any, InvoiceId: any) => {
        try {
            const response = await getInvoiceFormDraft({
                draftId: id ?? "",
                InvoiceId: InvoiceId ?? '',
            });
            const res = response.data;
            if (res.rcode === 200) {
                if (response?.data?.rdata?.dataJson?.draftRecord) {
                    const data = response?.data?.rdata?.dataJson?.draftRecord;
                    const primaryContact = findPrimaryContact(data?.contactInfoSection?.repeatableContactSection);
                    setContactInfoSection({
                        contactPersonName: primaryContact?.contactPersonName ?? "",
                        phoneNumber: primaryContact?.phoneNumber ?? "",
                        emailAddress: primaryContact?.emailAddress ?? "",
                        title: data?.primaryInfoSection?.InvoiceName ?? "",
                    });
                }
            }
        } catch (error) {
            console.log(error);
        }
    };

    const navigateToViewProfile = async () => {
        // navigate(`${ROUTES.PRODUCT_DETAILS_FORM}?mainTab=${tab}&approvedId=${approvedId}`,{
        //     state: {
        //         from: 'profileDetail',
        //         productData: nodeData.productData
        //     }
        // });
    }

    const navigateToNotesAndDocument = async () => {
        navigate(`${ROUTES.NOTES_DOCUMENT}?mainTab=${tab}&screenName=${EntityState.INVOICE_APPROVED}&approvedId=${approvedId}&entityType=${EntityType.INVOICE_ENTITY_TYPE}&notesOrDoc=${UiLabel.NOTES}`,{
            state: {
                from: 'profileDetail',
                productData: nodeData?.productData
            }
        })
    }

    return (
        <div className="resource-enrichment-details-wrapper">
            <div className="resource-enrichment-wrapper">
                <div className="resource-enrichment-profile">
                    <InvoiceResourceProfile
                        resourceEnrichmentId={contactInfoSection?.code}
                        isVip={true}
                        status={{
                            label: nodeData?.productData?.status,
                            description:
                            nodeData?.productData.comment,
                        }}
                        name={nodeData?.productData.productName}
                      
                        phone={contactInfoSection?.phoneNumber}
                        email={contactInfoSection?.emailAddress}
                        approvedId={approvedId}
                        onUpdateStatus={() => console.log("Update Status")}
                        onRefreshApi={() => console.log("refresh Status")}
                        onViewProfile={navigateToViewProfile}
                        onShareProfile={() => setShowShareEntry(true)}
                        onNotesDocs={navigateToNotesAndDocument}
                        onAddTags={() => console.log("Add Tags")}
                    />
                </div>
                <div className="resource-enrichment-insights">
                    <InvoiceResourceInsights/>
                     <div className="pdfActionsBar">

  <button className="pdfActionBtn" onClick={() => {
      const link = document.createElement("a");
      link.href = PdfSample;
      link.download = "invoice.pdf";
      link.click();
  }}>
    <img height={28} src={ExportIcon} />
    <span>Export</span>
  </button>

  <button className="pdfActionBtn"  onClick={() => {
    const shareText = `Hey, please check this invoice PDF: ${PdfSample}`;
    const encoded = encodeURIComponent(shareText);
    window.open(`https://wa.me/?text=${encoded}`, "_blank");
  }}>
    <img height={28} src={ArrowExport} />
    <span>Share</span>
  </button>

  <button className="pdfActionBtn" onClick={() => window.open(PdfSample, "_blank")}>
    <img height={28} src={Exapand} />
    <span>View</span>
  </button>

</div>

<div className="pdfWrapper">

  


                    <PdfViewer fileUrl={PdfSample}/>
                        
</div>
                   
                </div>
            </div>
            <ShareEntry
                isActive={showShareEntry}
                resourceType={screenName}
                resourceId={approvedId}
                onCancel={() => setShowShareEntry(false)}
            />
        </div>
    );
};

export default InvoiceResourceDetails;
