import React, { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Tabs from "../../../../shared/components/Tab/Tabs.tsx";
import styles from "./ProductDetails.module.css";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";
import { getFileApi, getSingleProduct } from "../../services/product.service.ts";
import { EntityState,TabName } from "../../../../core/utilities/enums/core.enum.ts";
import { useBreadcrumb } from "../../../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { tabBreadcrumbMapProduct } from "../../../../core/utilities/constants/Tabs-constants.tsx";
import { mapDDL, TAB_API_MAP } from "../../utils/TabApiMap.ts";
import { useDropdownCache } from "../../hooks/useDropDownCache.ts";
import { useTabs } from "../../hooks/useTabs.ts";

interface FormulaList {
  id: string;
}

interface InventoryConfig {
  branchId: string;
  minQty: string;
  maxQty: string;
  reorderLevel: string;
}

interface UnitInfo {
  numerator: string;
  unitId: string;
  denominator: string;
  convertedUnitId: string;
}

export interface FormData {
  draftId: string | null;
  approvedId: string | null;
  status?: string;
  productName: string;
  categoryHierarchyId: string;
  productCode: string;
  stockCategoryId: string;
  stockEffect: boolean;
  gstCategoryId: string;
  typeOfSupply: string;
  hsnSacId: string;
  gstGroupId: string;
  tdsApplicable: boolean;
  tdsNatureOfPayId: string;
  tcsApplicable: boolean;
  tcsNatureOfPayId: string;
  unitInfo: UnitInfo[];
  costCenterId: string;
  costingMethod: string;
  standardCost: string;
  negativeStockAllowed: boolean;
  batchRequired: boolean;
  manufacturingDateRequired: boolean;
  expiryDateRequired: boolean;
  expiryReminderDays: number;
  primaryThumbImage: File | null;
  image1: File | null;
  image2: File | null;
  primaryThumbImagePath?: string;
  image1Path?: string;
  image2Path?: string;
  formulaList: FormulaList[];
  purchaseRate: string;
  retailRate: string;
  wholesaleRate: string;
  profitPercentage: string;
  inventoryConfig: InventoryConfig[];
  action: string;
  isActive: boolean;
  description: string;
}
const ProductDetails: React.FC = () => {
  const [searchParams] = useSearchParams();
  const approvedId = searchParams.get("approvedId");
  const draftId = searchParams.get("draftId");
  const isFrom = searchParams.get("isFrom");
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Tax Information");
  const cache = useDropdownCache();
  const { tabs } = useTabs(activeTab);
  const productData = location?.state?.productData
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
      ...(location && location.state && location.state.from === "profileDetail"
        ? [{
          label: ROUTE_LABELS[ROUTES.PRODUCT_DETAIL],
          link: `${ROUTES.PRODUCT_DETAIL}?mainTab=${tab}&screenName=${EntityState.PRODUCT_APPROVED}&draftId=${draftId}&approvedId=${approvedId}`
        }]
        : isFrom === "add" ? [{
          label: ROUTE_LABELS[ROUTES.PRODUCT_FORM],
          link: `${ROUTES.PRODUCT_FORM}?mainTab=${tab}&draftId=${draftId}`
        }] : isFrom === "edit" ? [{
          label: TabName.EDIT_PRODUCT,
          link: `${ROUTES.PRODUCT_FORM}?mainTab=${tab}&draftId=${draftId}`
        }] : []),
      { label: ROUTE_LABELS[ROUTES.PRODUCT_DETAILS_FORM], active: true }
    ];

    setBreadcrumbs([...baseCrumbs, ...dynamicCrumb, ...lastCrumb]);
  }, [tab, searchParams, setBreadcrumbs]);

  const [formData, setFormData] = useState<FormData>({
    draftId: null,
    approvedId: null,
    productName: "",
    categoryHierarchyId: "",
    productCode: "",
    stockCategoryId: "",
    stockEffect: false,
    gstCategoryId: "",
    typeOfSupply: "SERVICE",
    hsnSacId: "",
    gstGroupId: "",
    tdsApplicable: true,
    tdsNatureOfPayId: "",
    tcsApplicable: true,
    tcsNatureOfPayId: "",
    unitInfo: [],
    costCenterId: "",
    costingMethod: "FIFO",
    standardCost: "",
    negativeStockAllowed: true,
    batchRequired: true,
    manufacturingDateRequired: true,
    expiryDateRequired: false,
    expiryReminderDays: 10,
    primaryThumbImage: null,
    image1: null,
    image2: null,
    primaryThumbImagePath: "",
    image1Path: "",
    image2Path: "",
    formulaList: [],
    purchaseRate: "",
    retailRate: "",
    wholesaleRate: "",
    profitPercentage: "",
    inventoryConfig: [],
    action: "PENDING_FOR_APPROVAL",
    isActive: true,
    description: "",
  });


  const [gstCategories, setGstCategories] = useState<{ value: string; label: string }[]>([]);
  const [supplyTypes, setSupplyTypes] = useState<{ value: string; label: string }[]>([]);
  const [tdsNatureOfPayments, setTdsNatureOfPayments] = useState<{ value: string; label: string }[]>([]);
  const [tcsNatureOfPayments, setTcsNatureOfPayments] = useState<{ value: string; label: string }[]>([]);
  const [stockCategories, setStockCategories] = useState<{ value: string; label: string }[]>([]);
  const [categoryHierarchyOptions, setCategoryHierarchyOptions] = useState<{ value: string; label: string }[]>([]);
  const [costCenters, setCostCenters] = useState<{ value: string; label: string }[]>([]);
  const [hsnCodes, setHsnCodes] = useState<{ value: string; label: string }[]>([]);
  const [gstGroupIds, setGstGroupIds] = useState<{ value: string; label: string }[]>([]);
  const [units, setUnits] = useState<{ value: string; label: string }[]>([]);
  const [branches, setBranches] = useState<{ value: string; label: string }[]>([]);
  const [customFormulas, setCustomFormulas] = useState<{ value: string; label: string }[]>([]);

  const costingMethods = [
    { value: "FIFO", label: "FIFO" },
    { value: "Average", label: "Average" },
  ];


  const loadProductImagesOnce = useCallback(async () => {
    const fields = [
      { path: formData.primaryThumbImagePath, key: "primaryThumbImage" },
      { path: formData.image1Path, key: "image1" },
      { path: formData.image2Path, key: "image2" },
    ] as const;

    for (const { path, key } of fields) {
      if (!path || path === "null" || formData[key] instanceof File) continue;
      const file = await getFileApi(path);
      if (file) setFormData((prev) => ({ ...prev, [key]: file }));
    }
  }, [formData]);

  // This effect runs whenever activeTab changes
  useEffect(() => {
    const loadTabData = async () => {
      const apis = TAB_API_MAP[activeTab] || [];
      if (apis.length === 0) return;
      const cacheKey = activeTab;
      if (cache.getCached(cacheKey)) {
        return;
    }
      try {
        const responses = await Promise.allSettled(apis.map((fn) => fn()));

        const resolvedData = responses.map((res) =>
          res.status === "fulfilled" ? res.value?.data?.rdata ?? [] : []
        );

        // Store raw data in cache so we don't fetch again
        cache.setCached(cacheKey, resolvedData);

        //  distributing data to respective state setters based on tab
        if (activeTab === "Tax Information") {
          setCategoryHierarchyOptions(mapDDL(resolvedData[0]));
          setStockCategories(mapDDL(resolvedData[1]));
          setGstCategories(mapDDL(resolvedData[2]));
          // setHsnRawData(resolvedData[3] || []);
          setHsnCodes(mapDDL(resolvedData[3] ));
          setGstGroupIds(mapDDL(resolvedData[4]));
          setTdsNatureOfPayments(mapDDL(resolvedData[5]));
          setTcsNatureOfPayments(mapDDL(resolvedData[6]));
          setSupplyTypes([
            { value: "SERVICE", label: "Service" },
            { value: "GOODS", label: "Goods" },
            { value: "CAPITAL_GOODS", label: "Capital Goods" },
          ]);
        } else if (activeTab === "Unit Information") {
          setUnits(mapDDL(resolvedData[0]));
        } else if (activeTab === "Cost Information") {
          setCostCenters(mapDDL(resolvedData[0]));
        } else if (activeTab === "Inventory Configuration") {
          setBranches(
            mapDDL(
              resolvedData[0].filter((item: any) => item.displayValue !== "ALL")
            )
          );
        } else if (activeTab === "Trading Configuration") {
          setCustomFormulas(mapDDL(resolvedData[0]));
        }
      } catch (err) {
        console.error(`Error loading data for tab "${activeTab}":`, err);
      }
    };

    if (activeTab === "Image Setup") {
      loadProductImagesOnce();
    }

    loadTabData();
  }, [activeTab]);

  useEffect(() => {
    const fetchProductDetail = async () => {
      try {
       const params =
  draftId !== "null" && draftId
    ? { draftId: draftId }
    : approvedId !== "null" && approvedId
      ? { productId: approvedId }
      : {};
        const productDetailResponse = await getSingleProduct(params);
        const productData = productDetailResponse?.data?.rdata || [];

        if (productData) {
          setFormData({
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


  const getLabel = (options: { value: string; label: string }[], value: string) => {
    return options.find((opt) => opt.value === value)?.label || value || "N/A";
  };

  const handleTabChange = (label: string) => {
    setActiveTab(label);
  };


  return (
    <div className={styles.formContainer}>
      <div className={styles.formContent}>
        <div className={styles.userProfileFormSection}>
          <div className={`${styles.primaryCard} card soft`}>
            <div className={styles.primaryCardHeader}>
          
              <div className={styles.primaryCardTitleWrapper}>
                <div className={styles.fieldDetailsWrapper}>
                  <label className={styles.fieldLabel}>Product Name</label>
                  <p className={styles.fieldValue}>{formData.productName || "N/A"}</p>
                </div>
                <div className={styles.fieldDetailsWrapper}>
                  <label className={styles.fieldLabel}>Product Code</label>
                  <p className={styles.fieldValue}>{formData.productCode || "N/A"}</p>
                </div>
              </div>
            </div>
            <div className={styles.primaryCardDetails}>
              
              <div className={styles.fieldDetailsWrapper}>
                <label className={styles.fieldLabel}>Category Hierarchy</label>
                <p className={styles.fieldValue}>{getLabel(categoryHierarchyOptions, formData.categoryHierarchyId)}</p>
              </div>
              <span className={styles.divider}>|</span>
              <div className={styles.fieldDetailsWrapper}>
                <label className={styles.fieldLabel}>Stock Effect</label>
                <span className={formData.stockEffect ? styles.green : styles.red}>
                  <p className={styles.fieldValue}>{formData.stockEffect ? "Yes" : "No"}</p>
                </span>
              </div>
              <span className={styles.divider}>|</span>
              <div className={styles.fieldDetailsWrapper}>
                <label className={styles.fieldLabel}>Stock Category</label>
                <p className={styles.fieldValue}>{getLabel(stockCategories, formData.stockCategoryId)}</p>
              </div>
              <span className={styles.divider}>|</span>
              <div className={styles.fieldDetailsWrapper}>
                <label className={styles.fieldLabel}>Description</label>  <p className={styles.fieldValue}>{formData.description || "N/A"}</p>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.userProfileFormSection}>
          <div className={styles.sectionHeader}>
            <h3>Product Details</h3>
          </div>
          <Tabs tabs={tabs} onTabChange={handleTabChange} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
            {activeTab === "Tax Information" && (
              <>
                <div className={styles.fieldDetailsWrapper}>
                  <label className={styles.fieldLabel}>GST Category</label>
                  <p className={styles.fieldValue}>{getLabel(gstCategories, formData.gstCategoryId)}</p>
                </div>
                <div className={styles.fieldDetailsWrapper}>
                  <label className={styles.fieldLabel}>Type of Supply</label>
                  <p className={styles.fieldValue}>{getLabel(supplyTypes, formData.typeOfSupply)}</p>
                </div>
                <div className={styles.fieldDetailsWrapper}>
                  <label className={styles.fieldLabel}>HSN Code</label>
                  <p className={styles.fieldValue}>{getLabel(hsnCodes, formData.hsnSacId)}</p>
                </div>
                <div className={styles.fieldDetailsWrapper}>
                  <label className={styles.fieldLabel}>GST Group</label>
                  <p className={styles.fieldValue}>{getLabel(gstGroupIds, (formData.gstGroupId).toString())}</p>
                </div>
                <div className={styles.fieldDetailsWrapper}>
                  <label className={styles.fieldLabel}>TDS Applicable</label>
                  <p className={styles.fieldValue}>{formData.tdsApplicable ? "Yes" : "No"}</p>
                </div>
                {formData.tdsApplicable && (
                  <div className={styles.fieldDetailsWrapper}>
                    <label className={styles.fieldLabel}>Nature of Payment (TDS)</label>
                    <p className={styles.fieldValue}>{getLabel(tdsNatureOfPayments, formData.tdsNatureOfPayId)}</p>
                  </div>
                )}
                <div className={styles.fieldDetailsWrapper}>
                  <label className={styles.fieldLabel}>TCS Applicable</label>
                  <p className={styles.fieldValue}>{formData.tcsApplicable ? "Yes" : "No"}</p>
                </div>
                {formData.tcsApplicable && (
                  <div className={styles.fieldDetailsWrapper}>
                    <label className={styles.fieldLabel}>Nature of Payment (TCS)</label>
                    <p className={styles.fieldValue}>{getLabel(tcsNatureOfPayments, formData.tcsNatureOfPayId)}</p>
                  </div>
                )}
              </>
            )}
            {activeTab === "Unit Information" && (
              <div style={{ gridColumn: "span 3" }}>
                {formData.unitInfo.map((config: UnitInfo, index: number) => (
                  <div key={index} className={styles.unitInfoSection}>
                    <div className={styles.unitInfoSectionHeader}>
                      <h4>Unit Information {index + 1}</h4>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" }}>
                      <div className={styles.fieldDetailsWrapper}>
                        <label className={styles.fieldLabel}>Primary Unit</label>
                        <p className={styles.fieldValue}>{getLabel(units, config.unitId)}</p>
                      </div>
                      <div className={styles.fieldDetailsWrapper}>
                        <label className={styles.fieldLabel}>Numerator</label>
                        <p className={styles.fieldValue}>{config.numerator || "N/A"}</p>
                      </div>
                      <div className={styles.fieldDetailsWrapper}>
                        <label className={styles.fieldLabel}>Denominator</label>
                        <p className={styles.fieldValue}>{config.denominator || "N/A"}</p>
                      </div>
                      <div className={styles.fieldDetailsWrapper}>
                        <label className={styles.fieldLabel}>Secondary Unit</label>
                        <p className={styles.fieldValue}>{getLabel(units, config.convertedUnitId)}</p>
                      </div>
                    </div>
                  </div>
                ))}
                {formData.unitInfo.length === 0 && <p className={styles.fieldValue}>No unit information available.</p>}
              </div>
            )}
            {activeTab === "Cost Information" && (
              <>
                <div className={styles.fieldDetailsWrapper}>
                  <label className={styles.fieldLabel}>Cost Center</label>
                  <p className={styles.fieldValue}>{getLabel(costCenters, formData.costCenterId)}</p>
                </div>
                <div className={styles.fieldDetailsWrapper}>
                  <label className={styles.fieldLabel}>Costing Method</label>
                  <p className={styles.fieldValue}>{getLabel(costingMethods, formData.costingMethod)}</p>
                </div>
                <div className={styles.fieldDetailsWrapper}>
                  <label className={styles.fieldLabel}>Standard Cost</label>
                  <p className={styles.fieldValue}>{formData.standardCost || "N/A"}</p>
                </div>
              </>
            )}
            {activeTab === "Other Configurations" && (
              <>
                <div className={styles.fieldDetailsWrapper}>
                  <label className={styles.fieldLabel}>Allow Negative Stock Balance</label>
                  <p className={styles.fieldValue}>{formData.negativeStockAllowed ? "Yes" : "No"}</p>
                </div>
                <div className={styles.fieldDetailsWrapper}>
                  <label className={styles.fieldLabel}>Batch Required</label>
                  <p className={styles.fieldValue}>{formData.batchRequired ? "Yes" : "No"}</p>
                </div>
                <div className={styles.fieldDetailsWrapper}>
                  <label className={styles.fieldLabel}>Manufacturing Date Required</label>
                  <p className={styles.fieldValue}>{formData.manufacturingDateRequired ? "Yes" : "No"}</p>
                </div>
                <div className={styles.fieldDetailsWrapper}>
                  <label className={styles.fieldLabel}>Expiry Date Required</label>
                  <p className={styles.fieldValue}>{formData.expiryDateRequired ? "Yes" : "No"}</p>
                </div>
                <div className={styles.fieldDetailsWrapper}>
                  <label className={styles.fieldLabel}>Expiry Reminder Days</label>
                  <p className={styles.fieldValue}>{formData.expiryReminderDays || "N/A"}</p>
                </div>
              </>
            )}
            {activeTab === "Image Setup" && (
              <div style={{ gridColumn: "span 3" }}>
                <h4 className={styles.imageSetupLabel}>
                  The Thumbnail will serve as the primary representation of the product
                </h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "16px" }}>
                  {formData.primaryThumbImage && (
                    <div className={styles.fieldDetailsWrapper}>
                      <label className={styles.fieldLabel}>Primary Thumbnail</label>
                      <img src={URL.createObjectURL(formData.primaryThumbImage)} alt="Primary Thumbnail" style={{ maxWidth: "100%" }} />
                    </div>
                  )}
                  {formData.image1 && (
                    <div className={styles.fieldDetailsWrapper}>
                      <label className={styles.fieldLabel}>Image 1</label>
                      <img src={URL.createObjectURL(formData.image1)} alt="Image 1" style={{ maxWidth: "100%" }} />
                    </div>
                  )}
                  {formData.image2 && (
                    <div className={styles.fieldDetailsWrapper}>
                      <label className={styles.fieldLabel}>Image 2</label>
                      <img src={URL.createObjectURL(formData.image2)} alt="Image 2" style={{ maxWidth: "100%" }} />
                    </div>
                  )}
                </div>
                {(!formData.primaryThumbImage && !formData.image1 && !formData.image2) && <p className={styles.fieldValue}>No images available.</p>}
              </div>
            )}
            {activeTab === "Inventory Configuration" && (
              <div style={{ gridColumn: "span 3" }}>
                {formData.inventoryConfig.map((config: InventoryConfig, index: number) => (
                  <div key={index} className={styles.inventorySection}>
                    <div className={styles.inventorySectionHeader}>
                      <h4>Inventory Configuration {index + 1}</h4>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" }}>
                      <div className={styles.fieldDetailsWrapper}>
                        <label className={styles.fieldLabel}>Branch</label>
                        <p className={styles.fieldValue}>{getLabel(branches, config.branchId)}</p>
                      </div>
                      <div className={styles.fieldDetailsWrapper}>
                        <label className={styles.fieldLabel}>Min Quantity</label>
                        <p className={styles.fieldValue}>{config.minQty || "N/A"}</p>
                      </div>
                      <div className={styles.fieldDetailsWrapper}>
                        <label className={styles.fieldLabel}>Max Quantity</label>
                        <p className={styles.fieldValue}>{config.maxQty || "N/A"}</p>
                      </div>
                      <div className={styles.fieldDetailsWrapper}>
                        <label className={styles.fieldLabel}>Reorder Level</label>
                        <p className={styles.fieldValue}>{config.reorderLevel || "N/A"}</p>
                      </div>
                    </div>
                  </div>
                ))}
                {formData.inventoryConfig.length === 0 && <p className={styles.fieldValue}>No inventory configurations available.</p>}
              </div>
            )}
            {activeTab === "Trading Configuration" && (
              <>
                <div className={styles.formulaSidebar}>
                  <label className={styles.fieldLabel}>Formulas</label>
                  {formData.formulaList.length > 0 ? (
                    <div className={styles.formulaList}>
                      <p className={styles.formulaListTitle}>Formulas Added</p>
                      {formData.formulaList.map((formula: FormulaList, index: number) => (
                        <div key={index} className={styles.formulaCard}>
                          <p className={styles.fieldValue}>{getLabel(customFormulas, formula.id)}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className={styles.fieldValue}>No formulas added.</p>
                  )}
                </div>
              </>
            )}
            {activeTab === "Price Setup" && (
              <>
                <div className={styles.fieldDetailsWrapper}>
                  <label className={styles.fieldLabel}>Purchase Rate</label>
                  <p className={styles.fieldValue}>{formData.purchaseRate || "N/A"}</p>
                </div>
                <div className={styles.fieldDetailsWrapper}>
                  <label className={styles.fieldLabel}>Retail Rate</label>
                  <p className={styles.fieldValue}>{formData.retailRate || "N/A"}</p>
                </div>
                <div className={styles.fieldDetailsWrapper}>
                  <label className={styles.fieldLabel}>Wholesale Rate</label>
                  <p className={styles.fieldValue}>{formData.wholesaleRate || "N/A"}</p>
                </div>
                <div className={styles.fieldDetailsWrapper}>
                  <label className={styles.fieldLabel}>Profit Percentage</label>
                  <p className={styles.fieldValue}>{formData.profitPercentage || "N/A"}</p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;