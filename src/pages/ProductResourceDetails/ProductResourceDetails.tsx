import React, {useEffect, useState} from "react";
import "./ProductResourceDetails.css";

import {useLocation, useNavigate, useSearchParams} from "react-router-dom";
import ShareEntry from "../ResourceEnrichmentDetails/components/ShareEntry/ShareEntry.tsx";
import { findPrimaryContact } from "../../shared/utilities/helpers/contactHelpers.ts";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import ProductResourceProfile from "./components/ProductResourceProfile/ProductResourceProfile.tsx";
import ProductResourceInsights from "./components/ProductResourceInsights/ProductResourceInsights.tsx";
import {useBreadcrumb} from "../../store/breadcrumbContext.tsx";
import {EntityState, EntityType, TabName, UiLabel} from "../../core/utilities/enums/core.enum.ts";
import {ROUTE_LABELS} from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {tabBreadcrumbMapProduct} from "../../core/utilities/constants/Tabs-constants.tsx";
import { getSingleProduct } from "../ProductSetup/services/product.service.ts";
import { IProductFormData } from "../ProductSetup/models/product.model.ts";

const ProductResourceDetails = () => {
    const [showShareEntry, setShowShareEntry] = useState(false);
    const  [searchParams] = useSearchParams();
    const approvedId = searchParams.get("approvedId");
    const screenName = searchParams.get("screenName");
    const navigate = useNavigate()
    const location = useLocation();
    const [nodeData, setNodeData] = useState(location.state);
    const[productDetail, setProductDetail] =  useState<IProductFormData>();


      useEffect(() => {
        const fetchProductDetail = async () => {
          try {
           const params =
 approvedId !== "null" && approvedId
          ? { productId: approvedId }
          : {};
            const productDetailResponse = await getSingleProduct(params);
            const productData = productDetailResponse?.data?.rdata || [];
    
            if (productData) {
              setProductDetail({
                draftId: productData?.draftId || null,
                approvedId: productData?.approvedId || null,
                productName: productData?.productName || "",
                status: productData?.status || "",
                categoryHierarchyId: productData?.categoryHierarchyId || "",
                productCode: productData?.productCode || "",
                stockCategoryId: productData?.stockCategoryId || "",
                stockEffect: productData?.stockEffect || false,
                gstCategoryId: productData?.gstCategoryId || "",
                typeOfSupply: productData?.typeOfSupply || "SERVICE",
                hsnSacId: productData?.hsnSacId || "",
                gstGroupId: productData?.gstGroupId || "",
                tdsApplicable: productData?.tdsApplicable || false,
                tdsNatureOfPayId: productData?.tdsNatureOfPayId || "",
                tcsApplicable: productData?.tcsApplicable || false,
                tcsNatureOfPayId: productData?.tcsNatureOfPayId || "",
                unitInfo:
                  productData?.unitInfo?.length > 0
                    ? productData.unitInfo.map((unit: any) => ({
                      numerator: unit.numerator,
                      unitId: unit.unitId,
                      denominator: unit.denominator,
                      convertedUnitId: unit.convertedUnit,
                    }))
                    : [
                      {
                        numerator: "1",
                        unitId: "",
                        denominator: "1",
                        convertedUnitId: "",
                      },
                    ],
                costCenterId: productData?.costCenterId || "",
                costingMethod: productData?.costingMethod || "FIFO",
                standardCost: productData?.standardCost || "",
                negativeStockAllowed: productData?.negativeStockAllowed || true,
                batchRequired: productData?.batchRequired || true,
                manufacturingDateRequired:
                  productData?.manufacturingDateRequired || true,
                expiryDateRequired: productData?.expiryDateRequired || false,
                expiryReminderDays: productData?.expiryReminderDays || 10,
                primaryThumbImage: null,
                image1: null,
                image2: null,
                primaryThumbImagePath: productData?.primaryThumbImagePath || "",
                image1Path: productData?.image1Path || "",
                image2Path: productData?.image2Path || "",
                formulaList:
                  productData?.formulaList?.length > 0
                    ? productData.formulaList.map((formula: any) => ({
                      id: formula,
                    }))
                    : [],
                purchaseRate: productData?.purchaseRate || "",
                retailRate: productData?.retailRate || "",
                wholesaleRate: productData?.wholesaleRate || "",
                profitPercentage: productData?.profitPercentage || "",
                inventoryConfig:
                  productData?.inventoryConfig?.length > 0
                    ? productData.inventoryConfig.map((config: any) => ({
                      branchId: config.branchId,
                      minQty: config.minQty,
                      maxQty: config.maxQty,
                      reorderLevel: config.reorderLevel,
                    }))
                    : [
                      {
                        branchId: "",
                        minQty: "",
                        maxQty: "",
                        reorderLevel: "",
                      },
                    ],
                action: "PENDING_FOR_APPROVAL",
                isActive: productData?.isActive ?? true,
                description: productData?.description || "",
              });
            }
          } catch (error) {
            console.error("Error fetching product detail:", error);
          }
    
    
        }
        fetchProductDetail();
      }, []);

    const { setBreadcrumbs } = useBreadcrumb();
    const tab = searchParams.get("mainTab");

    useEffect(() => {
        // Get the current tab from state or URL
        const currentTab = tab || searchParams.get("mainTab") || TabName.DASHBOARD;

        // Base breadcrumbs
        const baseCrumbs = [
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            { label: ROUTE_LABELS[ROUTES.PRODUCT_DASHBOARD], link: ROUTES.PRODUCT_DASHBOARD },
        ];

        // Optional dynamic breadcrumb based on currentTab
        const dynamicCrumb = tabBreadcrumbMapProduct[currentTab]
            ? [
                {
                    label: tabBreadcrumbMapProduct[currentTab].label,
                    link: tabBreadcrumbMapProduct[currentTab].link,
                },
            ]
            : [];

        // Last breadcrumb (active)
        const lastCrumb = [
            { label: ROUTE_LABELS[ROUTES.PRODUCT_DETAIL], active: true }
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
    /// DRAFT API CALL FUNCTION FOR VENDOR,CUSTOMER,Product,BRANCH

    useEffect(() => {
        if (approvedId) {
            // getProductDraftApi("", approvedId);
        }
    }, []);


    const [contactInfoSection, setContactInfoSection] = useState({
        contactPersonName: "",
        phoneNumber: "",
        emailAddress: "",
        title: "",
    });
    const getProductDraftApi = async (id: any, ProductId: any) => {
        try {
            const response = await getProductFormDraft({
                draftId: id ?? "",
                ProductId: ProductId ?? '',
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
                        title: data?.primaryInfoSection?.ProductName ?? "",
                    });
                }
            }
        } catch (error) {
            console.log(error);
        }
    };

    const navigateToViewProfile = async () => {
        navigate(`${ROUTES.PRODUCT_DETAILS_FORM}?mainTab=${tab}&approvedId=${approvedId}`,{
            state: {
                from: 'profileDetail',
                productData: productDetail
            }
        });
    }

    const navigateToNotesAndDocument = async () => {
        navigate(`${ROUTES.NOTES_DOCUMENT}?mainTab=${tab}&screenName=${EntityState.PRODUCT_APPROVED}&approvedId=${approvedId}&entityType=${EntityType.PRODUCT_ENTITY_TYPE}&notesOrDoc=${UiLabel.NOTES}`,{
            state: {
                from: 'profileDetail',
                productData: productDetail
            }
        })
    }

    return (
        <div className="resource-enrichment-details-wrapper">
            <div className="resource-enrichment-wrapper">
                <div className="resource-enrichment-profile">
                    <ProductResourceProfile
                        resourceEnrichmentId={productDetail?.productCode || ""}
                        isVip={true}
                        status={{
                            label: productDetail?.status || "",
                            description: productDetail?.description || "",
                        }}
                        name={productDetail?.productName || ""}
                      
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
                    <ProductResourceInsights/>
                   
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

export default ProductResourceDetails;
