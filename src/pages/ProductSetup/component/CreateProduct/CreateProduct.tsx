import React, {
  useMemo,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Input from "../../../../shared/components/Inputs/Input/Input.tsx";
import SelectInput from "../../../../shared/components/Inputs/SelectInput/SelectInput.tsx";
import Tabs from "../../../../shared/components/Tab/Tabs.tsx";
import Button from "../../../../shared/components/Buttons/Button.tsx";
import TextArea from "../../../../shared/components/Inputs/TextArea/TextArea.tsx";
import styles from "./CreateProduct.module.css";
import ToggleSwitch from "../../../../shared/components/ToggleSwitch/ToggleSwitch.tsx";
import SearchableSelectInput from "../../../../shared/components/Inputs/SearchableSelectInput/SearchableSelectInput.tsx";
import SearchableMultiSelectInput from "../../../../shared/components/Inputs/SearchableMultiSelectInput/SearchableMultiSelectInput.tsx";
import NumberStepper from "../../../../shared/components/NumberStepper/NumberStepper.tsx";
import ImageUploader from "../../../../shared/components/ImageUploader/ImageUploader.tsx";
import {
  AddCircular,
  Delete,
  Pencil,
} from "../../../../shared/utilities/assets/shared.assets.ts";
import {
  InventoryConfig,
  IProductFormData,
  UnitInfo,
} from "../../models/product.model.ts";
import { STRINGS } from "../../../../core/utilities/constants/strings.tsx";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";
import { useBreadcrumb } from "../../../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {
  TabName,
  WorkflowStatus,
} from "../../../../core/utilities/enums/core.enum.ts";
import axiosInstance, { endpoints } from "../../../../utils/axios.ts";
import { ProductValidationMessages } from "../../utils/product.constant.ts";
import ProductSuccessPopup from "../../../../shared/components/Popups/ProductSuccessPopup/ProductSuccessPopup.tsx";
import {
  validateField,
  validateInventoryConfig,
  validateUnitInfoConfig,
} from "../../utils/fieldValidator.ts";
import { useUnsavedChanges } from "../../../../shared/utilities/hooks/useUnsavedChanges.tsx";
import { deepEqual } from "../../../../shared/utilities/functions/deepEqual.ts";
import { useDropdownCache } from "../../hooks/useDropDownCache.ts";
import { mapDDL, TAB_API_MAP } from "../../utils/TabApiMap.ts";
import {
  getFileApi,
  getSingleProduct,
} from "../../services/product.service.ts";
import { useTabs } from "../../hooks/useTabs.ts";
import { PRODUCT_FORM_STRINGS } from "../../utils/constants/strings.tsx";

const REQUIRED_FIELDS_MAP = {
  productName: ProductValidationMessages.PRODUCT_NAME_REQUIRED,
  stockCategoryId: ProductValidationMessages.STOCK_CATEGORY_REQUIRED,
  gstCategoryId: ProductValidationMessages.GST_CATEGORY_REQUIRED,
  typeOfSupply: ProductValidationMessages.TYPE_OF_SUPPLY_REQUIRED,
  hsnSacId: ProductValidationMessages.HSN_SAC_REQUIRED,
  gstGroupId: ProductValidationMessages.GST_GROUP_REQUIRED,
  costingMethod: ProductValidationMessages.COSTING_METHOD_REQUIRED,
  formulaList: ProductValidationMessages.FORMULA_REQUIRED,
} as const;

type RequiredField = keyof typeof REQUIRED_FIELDS_MAP;
const REQUIRED_FIELDS: RequiredField[] = Object.keys(
  REQUIRED_FIELDS_MAP
) as RequiredField[];

const TAB_ORDER = [
  "Tax Information",
  "Unit Information",
  "Cost Information",
  "Other Configurations",
  "Image Setup",
  "Inventory Configuration",
  "Trading Configuration",
  "Price Setup",
] as const;

const CreateProductForm: React.FC = () => {
  const [isProductSuccessPopupOpen, setIsProductSuccessPopupOpen] =
    useState(false);
  const [productSuccessPopupData, setProductSuccessPopupData] = useState({});
  const [searchParams, setSearchParams] = useSearchParams();
  const approvedId = searchParams.get("approvedId");
  const draftId = searchParams.get("draftId");
  const editMode = approvedId || draftId;
  const [activeTab, setActiveTab] = useState("Tax Information");
  const [editProfile, setEditProfile] = useState(false);

  const [hasInteractedWithTabs, setHasInteractedWithTabs] = useState(false);
  const [initialFormData] = useState<IProductFormData>({
    draftId: null,
    approvedId: null,
    productName: "",
    categoryHierarchyId: "",
    productCode: "",
    stockCategoryId: "",
    stockEffect: true,
    gstCategoryId: "",
    typeOfSupply: "SERVICE",
    hsnSacId: "",
    gstGroupId: "",
    tdsApplicable: true,
    tdsNatureOfPayId: "",
    tcsApplicable: true,
    tcsNatureOfPayId: "",
    primaryUnit: "",
    unitInfo: [
      {
        numerator: "",
        unitId: "",
        denominator: "",
        convertedUnitId: "",
      },
    ],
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
    formulaList: [],
    purchaseRate: "",
    retailRate: "",
    wholesaleRate: "",
    profitPercentage: "",
    inventoryConfig: [
      {
        branchId: "",
        minQty: "",
        maxQty: "",
        reorderLevel: "",
      },
    ],
    action: "PENDING_FOR_APPROVAL",
    isActive: true,
    description: "",
  });
  const [formData, setFormData] = useState<IProductFormData>(initialFormData);
  const initialFormDataLoaded = useRef<IProductFormData | null>(
    initialFormData
  );
  const [updatedImages, setUpdatedImages] = useState<{
    primaryThumbImage: boolean;
    image1: boolean;
    image2: boolean;
  }>({
    primaryThumbImage: false,
    image1: false,
    image2: false,
  });

  const cache = useDropdownCache();
  const { tabs } = useTabs(activeTab);
  const { setBreadcrumbs } = useBreadcrumb();
  const tab = searchParams.get("mainTab");

  const navigator = useNavigate();

  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<string, boolean>>>({});
  const [unitInfoTouched, setUnitInfoTouched] = useState<boolean[]>([]);
  const [inventoryTouched, setInventoryTouched] = useState<boolean[]>([]);
  const fieldRefs = useRef<Record<string, HTMLElement | null>>({});

  const [inventoryErrors, setInventoryErrors] = useState<
    Array<Partial<Record<keyof InventoryConfig, string>>>
  >([]);
  const [unitInfoErrors, setUnitInfoErrors] = useState<
    Array<Partial<Record<keyof UnitInfo, string>>>
  >([]);
  const [customFormulas, setCustomFormulas] = useState<
    { label: string; value: string }[]
  >([]);

  const [gstCategories, setGstCategories] = useState<
    { value: string; label: string }[]
  >([]);
  const [supplyTypes, setSupplyTypes] = useState<
    { value: string; label: string }[]
  >([]);
  const [tdsNatureOfPayments, setTdsNatureOfPayments] = useState<
    { value: string; label: string }[]
  >([]);
  const [tcsNatureOfPayments, setTcsNatureOfPayments] = useState<
    { value: string; label: string }[]
  >([]);
  const [stockCategories, setStockCategories] = useState<
    { value: string; label: string }[]
  >([]);
  const [categoryHierarchyOptions, setCategoryHierarchyOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const [costCenters, setCostCenters] = useState<
    { value: string; label: string }[]
  >([]);
  const [hsnCodes, setHsnCodes] = useState<{ value: string; label: string }[]>(
    []
  );
  const [hsnRawData, setHsnRawData] = useState<any[]>([]);
  const [gstGroupIds, setgstGroupIds] = useState<
    { value: string; label: string }[]
  >([]);
  const [units, setUnits] = useState<{ value: string; label: string }[]>([]);
  const [branches, setBranches] = useState<{ value: string; label: string }[]>(
    []
  );
  const [formSubmitted, setFormSubmitted] = useState(false);

  const costingMethods = [
    { value: "FIFO", label: "FIFO" },
    { value: "AVERAGE", label: "Average" },
  ];

  useEffect(() => {
    setBreadcrumbs([
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.PRODUCT_DASHBOARD],
        link: ROUTES.PRODUCT_DASHBOARD,
      },
      ...(tab === TabName.PRODUCT_LIST
        ? [
          {
            label: TabName.PRODUCT_BREADCRUMB_LIST,
            link: `${ROUTES.PRODUCT_DASHBOARD}?mainTab=${TabName.PRODUCT_LIST}`,
          },
        ]
        : []),
      {
        label: approvedId
          ? TabName.EDIT_PRODUCT
          : ROUTE_LABELS[ROUTES.PRODUCT_FORM],
        active: true,
      },
    ]);
  }, [tab, setBreadcrumbs]);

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

        // Storing raw data in cache so we don't fetch it again
        cache.setCached(cacheKey, resolvedData);

        //  distributing data to respective state setters based on tab
        if (activeTab === "Tax Information") {
          setCategoryHierarchyOptions(mapDDL(resolvedData[0]));
          setStockCategories(mapDDL(resolvedData[1]));
          setGstCategories(mapDDL(resolvedData[2]));
          setHsnRawData(resolvedData[3] || []);
          setHsnCodes(mapDDL(resolvedData[3] || []));
          setgstGroupIds(mapDDL(resolvedData[4]));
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
          const populatedData: IProductFormData = {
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
            gstGroupId: productData?.gstGroupId
              ? String(productData.gstGroupId) // force string
              : "",
            tdsApplicable: productData?.tdsApplicable || false,
            tdsNatureOfPayId: productData?.tdsNatureOfPayId || "",
            tcsApplicable: productData?.tcsApplicable || false,
            tcsNatureOfPayId: productData?.tcsNatureOfPayId || "",
            primaryUnit:productData?.primaryUnit,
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
          };
          setFormData(populatedData);
          initialFormDataLoaded.current = populatedData;
        }
      } catch (error) {
        console.error("Error fetching product detail:", error);
      }
    };
    if (approvedId || draftId) fetchProductDetail();
  }, []);

  const isFormValid = useMemo(() => {
    let hasError = false;

    // 1. Check REQUIRED fields: only if touched and empty
    for (const field of REQUIRED_FIELDS) {
      const value = (formData as any)[field];
      const isEmpty = Array.isArray(value)
        ? value.length === 0
        : !value || (typeof value === "string" && !value.trim());

      if (touched[field] && isEmpty) {
        hasError = true;
        break;
      }
    }

    // 2. Pattern errors: only count if field is touched
    if (!hasError) {
      for (const [field, errorMsg] of Object.entries(errors)) {
        if (errorMsg && touched[field]) {
          hasError = true;
          break;
        }
      }
    }

    // 3. Row-level errors
    if (!hasError) {
      unitInfoErrors.forEach((err, i) => {
        if (unitInfoTouched[i] && Object.values(err).some((v) => !!v)) {
          hasError = true;
        }
      });
    }

    if (!hasError) {
      inventoryErrors.forEach((err, i) => {
        if (inventoryTouched[i] && Object.values(err).some((v) => !!v)) {
          hasError = true;
        }
      });
    }

    return !hasError;
  }, [
    formData,
    touched,
    errors,
    unitInfoErrors,
    inventoryErrors,
    unitInfoTouched,
    inventoryTouched,
  ]);

  // Check if form has changed
  const hasFormChanged = useMemo(() => {
    if (!initialFormDataLoaded.current) return false;
    const initial = initialFormDataLoaded.current;
    const current = formData;
    if (deepEqual(initial, current)) return false; //deepEqual function to check if objects are equal
    return true;
  }, [formData, updatedImages]);

  // Check if form has unsaved changes and show popup
  const { UnsavedChangesPopup } = useUnsavedChanges({
    hasUnsavedChanges: hasFormChanged,
    isFormSubmitted: isProductSuccessPopupOpen,
    isDraftForm: true,
  });

  const handleChange = (
    e:
      | React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
      | { target: { name: keyof IProductFormData; value: any } }
  ) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setFormData((prev) => ({ ...prev, [name]: value }));

    // validate instantly
    const err = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: err }));
  };

  //Unit Info functions
  const handleUnitInfoChange = (
      index: number,
      field: keyof UnitInfo,
      value: string
  ) => {
    // Mark only the changed row as touched
    setUnitInfoTouched((prev) => {
      const newTouched = [...prev];
      newTouched[index] = true;
      return newTouched;
    });

    setFormData((prev) => {
      let newUnitInfo = [...prev.unitInfo];

      if (field === "unitId") {
        // 🔥 Set the same unitId for ALL rows
        newUnitInfo = newUnitInfo.map((row) => ({
          ...row,
          unitId: value,
        }));

      } else {
        // 🔥 Normal update for other fields
        newUnitInfo[index] = {
          ...newUnitInfo[index],
          [field]: value,
        };
      }

      // Validate all rows
      const newErrors = newUnitInfo.map((config, i) =>
          validateUnitInfoConfig(config, newUnitInfo, i)
      );
      setUnitInfoErrors(newErrors);

      // 🟢 Return the updated form including primaryUnit change
      return {
        ...prev,
        unitInfo: newUnitInfo,
        ...(field === "unitId" && { primaryUnit: value }), // 🔥 Update primaryUnit here
      };
    });
  };

  const handleAddUnitInfoConfig = () => {
    const last = formData.unitInfo[formData.unitInfo.length - 1];
    const isLastEmpty =
      !last?.unitId &&
      !last?.numerator &&
      !last?.denominator &&
      !last?.convertedUnitId;

    if (formData.unitInfo.length > 0 && isLastEmpty) {
      return;
    }
    setFormData((prev) => ({
      ...prev,
      unitInfo: [
        ...prev.unitInfo,
        { unitId: last?.unitId, numerator: "", denominator: "", convertedUnitId: "" },
      ],
    }));
    setUnitInfoErrors((prev) => [...prev, {}]);
    setUnitInfoTouched((prev) => [...prev, false]);
  };

  const handleRemoveUnitInfoConfig = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      unitInfo: prev.unitInfo.filter((_, i) => i !== index),
    }));
    setUnitInfoErrors((prev) => prev.filter((_, i) => i !== index));
  };

  const isLastUnitRowIncomplete = () => {
    const last = formData.unitInfo[formData.unitInfo.length - 1];
    return (
      !last?.unitId ||
      !last?.numerator ||
      !last?.denominator ||
      !last?.convertedUnitId
    );
  };

  // Check if the LAST Inventory row is incomplete
  const isLastInventoryRowIncomplete = () => {
    const last = formData.inventoryConfig[formData.inventoryConfig.length - 1];
    return (
      !last?.branchId || !last?.minQty || !last?.maxQty || !last?.reorderLevel
    );
  };

  // Inventory Configuration functions
  const handleInventoryChange = (
    index: number,
    field: keyof InventoryConfig,
    value: string
  ) => {
    setInventoryTouched((prev) => {
      const newTouched = [...prev];
      newTouched[index] = true;
      return newTouched;
    });
    if (field === "branchId") {
      const otherConfigs = formData.inventoryConfig.filter(
        (_, i) => i !== index
      );
      if (otherConfigs.some((c) => c.branchId === value)) {
        const newInventoryErrors = [...inventoryErrors];
        newInventoryErrors[index] = {
          ...newInventoryErrors[index],
          branchId: ProductValidationMessages.BRANCH_ALREADY_SELECTED,
        };
        setInventoryErrors(newInventoryErrors);
        return;
      }
    }

    setFormData((prev) => {
      const newConfigs = [...prev.inventoryConfig];
      newConfigs[index] = { ...newConfigs[index], [field]: value };

      const newErrors = newConfigs.map((config, i) =>
        validateInventoryConfig(config, newConfigs, i)
      );
      setInventoryErrors(newErrors);

      return { ...prev, inventoryConfig: newConfigs };
    });
  };

  const handleAddInventoryConfig = () => {
    const last = formData.inventoryConfig[formData.inventoryConfig.length - 1];
    const isLastEmpty =
      !last?.branchId && !last?.minQty && !last?.maxQty && !last?.reorderLevel;

    if (formData.unitInfo.length > 0 && isLastEmpty) {
      return;
    }
    setFormData((prev) => ({
      ...prev,
      inventoryConfig: [
        ...prev.inventoryConfig,
        { branchId: "", minQty: "", maxQty: "", reorderLevel: "" },
      ],
    }));
    setInventoryErrors((prev) => [...prev, {}]);
    setInventoryTouched((prev) => [...prev, false]);
  };

  const handleRemoveInventoryConfig = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      inventoryConfig: prev.inventoryConfig.filter((_, i) => i !== index),
    }));
    setInventoryErrors((prev) => prev.filter((_, i) => i !== index));
  };

  // Image selector
  const handleImageSelect = (id: string, file: File) => {
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (!allowedTypes.includes(file.type)) {
      console.error("Please enter a valid file type. JPG, JPEG and PNG images are allowed for the primary thumb mage.");
      return;
    }
    if (file.size > maxSize) {
      console.error("Primary thumb image must be 5 MB or smaller. Please choose a smaller file to upload.");
      return;
    }
    if (["primaryThumbImage", "image1", "image2"].includes(id)) {
      setFormData((prev) => ({
        ...prev,
        [id]: file,
      }));
      setUpdatedImages((prev) => ({
        ...prev,
        [id]: true,
      }));
    } else {
      console.error(`Invalid image ID: ${id}`);
    }
  };
  const handleImageDelete = (id: string) => {
    if (["primaryThumbImage", "image1", "image2"].includes(id)) {
      setFormData((prev) => ({
        ...prev,
        [id]: null,
        [`${id}Path`]: "", // Clear the path as well
      }));
      setUpdatedImages((prev) => ({
        ...prev,
        [id]: true, // Mark as updated to ensure path is not sent
      }));
    }
  };

  const handleTabChange = useCallback((label: string) => {
    setActiveTab(label);
  }, []);

  const handleEditPrimaryInfo = () => {
    setEditProfile(true);
    setHasInteractedWithTabs(false); // Important!
  };

  /**
   * Returns a map { value → label } for a given option list.
   */
  const makeOptionMap = (options: { value: string; label: string }[]) =>
    Object.fromEntries(options.map((o) => [o.value, o.label]));

  // Form submission
  const handleSubmit = async (e: React.FormEvent, isDraft: boolean = false) => {
    e.preventDefault();
    setFormSubmitted(true)
    const allTouched: Record<string, true> = {};
    REQUIRED_FIELDS.forEach((f) => (allTouched[f] = true));
    setTouched((p) => ({ ...p, ...allTouched }));
    setUnitInfoTouched(formData.unitInfo.map(() => true));
    setInventoryTouched(formData.inventoryConfig.map(() => true));

    const fullErrors: Record<string, string> = {};
    REQUIRED_FIELDS.forEach((f) => {
      const val = (formData as any)[f];
      const err = validateField(f as string, val);
      if (err) fullErrors[f] = err;
    });

    const newUnitErr = formData.unitInfo.map((c, i) =>
      validateUnitInfoConfig(c, formData.unitInfo, i)
    );
    const newInvErr = formData.inventoryConfig.map((c, i) =>
      validateInventoryConfig(c, formData.inventoryConfig, i)
    );

    setErrors(fullErrors);
    setUnitInfoErrors(newUnitErr);
    setInventoryErrors(newInvErr);

    const hasRowErr =
      newUnitErr.some((e) => Object.values(e).some((v) => !!v)) ||
      newInvErr.some((e) => Object.values(e).some((v) => !!v));

    if (Object.keys(fullErrors).length || hasRowErr) {
      const topFields = ["productName", "stockCategoryId"] as const;

      // PRIORITY: top field
      let priorityFocus: HTMLElement | null = null;

      const badTopField = topFields.find((f) => fullErrors[f]);

      if (badTopField) {
        priorityFocus = fieldRefs.current[badTopField] as HTMLElement | null;
      }

      // -------------------------
      // TAB LOGIC
      // -------------------------

      const FIELD_TO_TAB: Record<string, (typeof TAB_ORDER)[number]> = {
        gstCategoryId: "Tax Information",
        typeOfSupply: "Tax Information",
        hsnSacId: "Tax Information",
        gstGroupId: "Tax Information",
        costingMethod: "Cost Information",
        formulaList: "Trading Configuration",
      };

      let targetTab: (typeof TAB_ORDER)[number] | null = null;
      let tabFocusElement: HTMLElement | null = null;

      for (const tab of TAB_ORDER) {
        if (
          [
            "Tax Information",
            "Cost Information",
            "Trading Configuration",
          ].includes(tab)
        ) {
          const fieldsInTab = Object.keys(FIELD_TO_TAB).filter(
            (f) => FIELD_TO_TAB[f] === tab
          );
          const hasError = fieldsInTab.some((f) => fullErrors[f]);

          if (hasError) {
            targetTab = tab;
            const badField = fieldsInTab.find((f) => fullErrors[f])!;
            tabFocusElement = fieldRefs.current[badField] as HTMLElement | null;
            break;
          }
        } 
        else if (tab === "Unit Information") {
          const hasError = newUnitErr.some((e) => Object.keys(e).length > 0);
          if (hasError) {
            targetTab = tab;
            const idx = newUnitErr.findIndex((e) => Object.keys(e).length > 0);
            if (idx !== -1) {
              const row = formData.unitInfo[idx];
        
              // CORRECT ORDER: Primary Unit FIRST, then Numerator, etc.
              if (!row.unitId || row.unitId === "") {
                tabFocusElement = fieldRefs.current[`unitInfo.${idx}.unitId`] as HTMLElement | null;
              }
              else if (!row.numerator || row.numerator === "") {
                tabFocusElement = fieldRefs.current[`unitInfo.${idx}.numerator`] as HTMLElement | null;
              }
              else if (!row.denominator || row.denominator === "") {
                tabFocusElement = fieldRefs.current[`unitInfo.${idx}.denominator`] as HTMLElement | null;
              }
              else if (!row.convertedUnitId || row.convertedUnitId === "") {
                tabFocusElement = fieldRefs.current[`unitInfo.${idx}.convertedUnitId`] as HTMLElement | null;
              }
        
              // Fallback — should never hit
              if (!tabFocusElement) {
                tabFocusElement = fieldRefs.current[`unitInfo.${idx}.unitId`] as HTMLElement | null;
              }
            }
            break;
          }
        }
      else if (tab === "Inventory Configuration") {
        const hasError = newInvErr.some((e) => Object.keys(e).length > 0);
        if (hasError) {
          targetTab = tab;
          const idx = newInvErr.findIndex((e) => Object.keys(e).length > 0);
          if (idx !== -1) {
            const row = formData.inventoryConfig[idx];
      
            // Smart focus: jump to the FIRST missing field in the row
            if (!row.branchId) {
              tabFocusElement = fieldRefs.current[`inventoryConfig.${idx}.branchId`] as HTMLElement | null;
            } 
            else if (!row.minQty || row.minQty === "") {
              tabFocusElement = fieldRefs.current[`inventoryConfig.${idx}.minQty`] as HTMLElement | null;
            } 
            else if (!row.maxQty || row.maxQty === "") {
              tabFocusElement = fieldRefs.current[`inventoryConfig.${idx}.maxQty`] as HTMLElement | null;
            } 
            else if (!row.reorderLevel || row.reorderLevel === "") {
              tabFocusElement = fieldRefs.current[`inventoryConfig.${idx}.reorderLevel`] as HTMLElement | null;
            }
      
            // Fallback (should never hit)
            if (!tabFocusElement) {
              tabFocusElement = fieldRefs.current[`inventoryConfig.${idx}.branchId`] as HTMLElement | null;
            }
          }
          break;
        }
      }
      }

      // Switch tab if needed (even if top fields have error)
      if (targetTab && targetTab !== activeTab) {
        setActiveTab(targetTab);
        
      }

      // FINAL FOCUS PRIORITY:
      // 1. top fields focus (productName / stockCategoryId)
      // 2. tab field focus
      const finalFocusElement = priorityFocus || tabFocusElement;

      setTimeout(() => {
        if (finalFocusElement) {
         
          if (typeof (finalFocusElement as any).scrollIntoView === "function") {
            (finalFocusElement as any).scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }

        
          if (typeof finalFocusElement.focus === "function") {
            finalFocusElement.focus();
          }
      
          // Scroll into view
          finalFocusElement.scrollIntoView?.({ behavior: "smooth", block: "center" });
        }
      }, 300);

      return;
    }

    const submitData = new FormData();
    if (formData?.status === WorkflowStatus.APPROVED) {
      submitData.append("approvedId", formData.approvedId || "");
      submitData.append("draftId", "");
    } else if (
      formData?.status === WorkflowStatus.DRAFT ||
      formData?.status === WorkflowStatus.LOOKING_FOR_MORE
    ) {
      formData.approvedId &&
        submitData.append("approvedId", formData.approvedId || "");
      submitData.append("draftId", formData.draftId || "");
    }
    submitData.append("productName", formData.productName);
    submitData.append("categoryHierarchyId", formData.categoryHierarchyId);
    submitData.append("productCode", formData.productCode);
    submitData.append("stockCategoryId", formData.stockCategoryId);
    submitData.append("stockEffect", formData.stockEffect.toString());
    submitData.append("gstCategoryId", formData.gstCategoryId);
    submitData.append("typeOfSupply", formData.typeOfSupply);
    submitData.append("hsnSacId", formData.hsnSacId);
    submitData.append("gstGroupId", formData.gstGroupId);
    submitData.append(
      "tdsApplicable",
      formData.tdsApplicable ? formData.tdsApplicable.toString() : "false"
    );
    submitData.append("tdsNatureOfPayId", formData.tdsApplicable === true ? formData.tdsNatureOfPayId : "");
    submitData.append("tcsApplicable", formData.tcsApplicable.toString());
    submitData.append("tcsNatureOfPayId", formData.tcsApplicable === true ? formData.tcsNatureOfPayId : "");
    submitData.append("costCenterId", formData.costCenterId);
    submitData.append("costingMethod", formData.costingMethod);
    submitData.append(
      "negativeStockAllowed",
      formData.negativeStockAllowed
        ? formData.negativeStockAllowed.toString()
        : "false"
    );
    submitData.append("batchRequired", formData.batchRequired.toString());
    submitData.append(
      "manufacturingDateRequired",
      formData.manufacturingDateRequired.toString()
    );
    submitData.append(
      "expiryDateRequired",
      formData.expiryDateRequired.toString()
    );
    submitData.append(
      "expiryReminderInDays",
      formData.expiryReminderDays.toString()
    );
    submitData.append("action", isDraft ? "DRAFT" : formData.action);
    submitData.append("isActive", formData.isActive.toString());
    submitData.append("description", formData.description);
    submitData.append("primaryUnit", formData.primaryUnit);
    formData.unitInfo.forEach((unit, index) => {
      submitData.append(`unitInfo[${index}].numerator`, unit.numerator);
      submitData.append(`unitInfo[${index}].unitId`, unit.unitId);
      submitData.append(`unitInfo[${index}].denominator`, unit.denominator);
      submitData.append(
        `unitInfo[${index}].convertedUnit`,
        unit.convertedUnitId
      );
    });

    formData.inventoryConfig.forEach((config, index) => {
      submitData.append(`inventoryConfig[${index}].branchId`, config.branchId);
      submitData.append(`inventoryConfig[${index}].minQty`, config.minQty);
      submitData.append(`inventoryConfig[${index}].maxQty`, config.maxQty);
      submitData.append(
        `inventoryConfig[${index}].reorderLevel`,
        config.reorderLevel
      );
    });

    formData.formulaList.forEach((formula, index) => {
      submitData.append(`formulaList[${index}]`, formula.id);
    });

    const imageFields = [
      {
        key: "primaryThumbImage",
        pathKey: "primaryThumbImagePath",
        fieldName: "primaryThumbImage",
      },
      { key: "image1", pathKey: "image1Path", fieldName: "image1" },
      { key: "image2", pathKey: "image2Path", fieldName: "image2" },
    ];

    imageFields.forEach(({ key, pathKey, fieldName }) => {
      const isUpdated = updatedImages[key as keyof typeof updatedImages];
      const fileValue = formData[key as keyof IProductFormData];
      const oldPath = formData[pathKey as keyof IProductFormData];

      //If image WAS updated sending the file
      if (isUpdated && fileValue instanceof File) {
        submitData.append(fieldName, fileValue);
        return;
      }

      //  If NOT updated sending old path
      if (!isUpdated && oldPath) {
        submitData.append(`${fieldName}Path`, oldPath);
        return;
      }
    });

    const optionMaps = {
      hsnCodes: makeOptionMap(hsnCodes),
      gstGroupIds: makeOptionMap(gstGroupIds),
      stockCategories: makeOptionMap(stockCategories),
    };

    const displayData: any = {
      // ── simple fields ──
      productName: formData.productName,
      productCode: formData.productCode,

      // ── dropdowns → names
      hsnSac: optionMaps.hsnCodes[formData.hsnSacId] ?? formData.hsnSacId,
      gstGroup:
        optionMaps.gstGroupIds[formData.gstGroupId] ?? formData.gstGroupId,
      stockCategory:
        optionMaps.stockCategories[formData.stockCategoryId] ??
        formData.stockCategoryId,
    };

    try {
      const response = await axiosInstance.post(
        endpoints.product.save,
        submitData
      );
      const res = response.data;
      if (res.rcode === 200) {
        setProductSuccessPopupData(displayData);
        setIsProductSuccessPopupOpen(true);
      }
      setUpdatedImages({
        primaryThumbImage: false,
        image1: false,
        image2: false,
      });
    } catch (error) {
      setProductSuccessPopupData({});

      console.error("Error saving product:", error);
    }
  };
  const handleAddFormula = (formulaIds: string[]) => {
    // Convert to { id } format
    const newFormulaList = formulaIds.map((id) => ({ id }));

    setFormData((prev) => ({
      ...prev,
      formulaList: newFormulaList,
    }));

    // Trigger validation
    setTouched((prev) => ({ ...prev, formulaList: true }));
    const err = validateField("formulaList", newFormulaList);
    setErrors((prev) => ({ ...prev, formulaList: err }));
  };

  const allPrimaryFieldsFilled =
    formData.productName.trim() !== "" &&
    formData.stockCategoryId.trim() !== "" &&
    (errors.productName === undefined ||
      !errors.hasOwnProperty("productName")) &&
    (errors.stockCategoryId === undefined ||
      !errors.hasOwnProperty("stockCategoryId"));

  const showPrimaryDetailCard = allPrimaryFieldsFilled && hasInteractedWithTabs;
  // Tracking when user interacts with any field inside the tabs
  useEffect(() => {
    const handleTabInteraction = () => {
      if (!hasInteractedWithTabs && allPrimaryFieldsFilled) {
        setHasInteractedWithTabs(true);
        setEditProfile(false);
      }
    };

    // Listening to any input/change inside the tab content
    const tabContent = document.querySelector("#productDetails");
    if (tabContent) {
      tabContent.addEventListener("input", handleTabInteraction);
      tabContent.addEventListener("change", handleTabInteraction);
      tabContent.addEventListener("click", handleTabInteraction); // for selects/dropdowns

      return () => {
        tabContent.removeEventListener("input", handleTabInteraction);
        tabContent.removeEventListener("change", handleTabInteraction);
        tabContent.removeEventListener("click", handleTabInteraction);
      };
    }
  }, [hasInteractedWithTabs, allPrimaryFieldsFilled]);
  const clearFields = () => {
    setFormData(initialFormData);
    setUnitInfoErrors([]);
    setInventoryErrors([]);
    setErrors({});
    setTouched({});

    setUpdatedImages({
      primaryThumbImage: false,
      image1: false,
      image2: false,
    });
  };

  useEffect(() => {
    return () => {
      // Cleanup refs
      fieldRefs.current = {};
    };
  }, []);

  const hsnToGstGroupMap = useMemo(() => {
    return Object.fromEntries(
      hsnRawData.map((h) => [h.displayValue, String(h.gstGroupId)])
    );
  }, [hsnRawData]);

  return (
    <div className={styles.formContainer} id="FormContainer">
      <div className={styles.formContent}>
        <form onSubmit={(e) => handleSubmit(e, false)}>
          {showPrimaryDetailCard && !editProfile ? (
            <div className={styles.productFormSection}>
              <div className={`${styles.primaryCard} card soft`}>
                <div className={styles.primaryCardHeader}>
                  <div className={styles.primaryCardTitleWrapper}>
                    <strong className={styles.productTitle}>
                      {formData.productName}
                    </strong>
                    <span className={styles.productCode}>
                      | {formData.productCode}
                    </span>
                  </div>
                  <button
                    className={styles.editButton}
                    onClick={handleEditPrimaryInfo}
                  >
                    <img src={Pencil} />
                  </button>
                </div>
                <div className={styles.primaryCardDetails}>
                  <span>
                    <p className={styles.detailFieldLabel}>
                      Category Hierarchy
                    </p>{" "}
                    –{" "}
                    <p className={styles.detailFieldValue}>
                      {categoryHierarchyOptions.find(
                        (opt) => opt.value === formData.categoryHierarchyId
                      )?.label || formData.categoryHierarchyId}
                    </p>
                  </span>
                  <span className={styles.divider}>|</span>
                  <span className={styles.stockEffect}>
                    <p className={styles.detailFieldLabel}>Stock Effect</p> –{" "}
                    <p
                      className={formData.stockEffect ? styles.yes : styles.no}
                    >
                      {formData.stockEffect ? "Yes" : "No"}
                    </p>
                  </span>
                  <span className={styles.divider}>|</span>
                  <span>
                    <p className={styles.detailFieldLabel}>Stock Category</p> –{" "}
                    <p className={styles.detailFieldValue}>
                      {stockCategories.find(
                        (opt) => opt.value === formData.stockCategoryId
                      )?.label || formData.stockCategoryId}
                    </p>
                  </span>
                  {/* <span className={styles.divider}>|</span> */}
                  {/* <span>
                    <strong>Description</strong> – {formData.description}
                  </span> */}
                </div>
              </div>
            </div>
          ) : (
            <div className={styles.productFormSection}>
              <div className={styles.sectionHeader}>
                <h3>Primary Information</h3>
              </div>
              <div
                className={`${styles.primaryInformationContainer} ${
                  showPrimaryDetailCard && !editProfile ? styles.hidden : ""
                }`}
              >
                <div>
                  <Input
                    label={PRODUCT_FORM_STRINGS.PRODUCT_NAME}
                    name="productName"
                    value={formData.productName}
                    onChange={handleChange}
                    placeholder={PRODUCT_FORM_STRINGS.PRODUCT_NAME_PLACEHOLDER_TEXT}
                    errorMessage={
                      touched.productName ? errors.productName : undefined
                    }
                    required={true}
                    autoFocus={true}
                    toolTipText={PRODUCT_FORM_STRINGS.PRODUCT_NAME_TOOLTIP_TEXT}
                    ref={(el) => {
                      fieldRefs.current.productName = el;
                    }}
                  />
                </div>
                <div>
                  <SearchableSelectInput
                    label={PRODUCT_FORM_STRINGS.CATEGORY_HIERARCHY}
                    name="categoryHierarchyId"
                    options={categoryHierarchyOptions}
                    value={formData.categoryHierarchyId}
                    onChange={(value) =>
                      handleChange({
                        target: { name: "categoryHierarchyId", value },
                      })
                    }
                    placeholder={PRODUCT_FORM_STRINGS.CATEGORY_HIERARCHY_PLACEHOLDER_TEXT}
                    errorMessage={
                      touched.categoryHierarchyId
                        ? errors.categoryHierarchyId
                        : undefined
                    }
                    ref={(el) => {
                      fieldRefs.current.categoryHierarchyId =
                        el as unknown as HTMLElement;
                    }}
                  />
                </div>
                <div>
                  <Input
                    label={PRODUCT_FORM_STRINGS.PRODUCT_CODE}
                    name="productCode"
                    value={formData.productCode}
                    onChange={handleChange}
                    placeholder={PRODUCT_FORM_STRINGS.PRODUCT_CODE_PLACEHOLDER_TEXT}
                    errorMessage={
                      touched.productCode ? errors.productCode : undefined
                    }
                    toolTipText={PRODUCT_FORM_STRINGS.PRODUCT_CODE_TOOLTIP_TEXT}
                    ref={(el) => {
                      fieldRefs.current.productCode = el;
                    }}
                  />
                </div>
                <div>
                  <ToggleSwitch
                    value={formData.stockEffect}
                    trueLabel="Yes"
                    falseLabel="No"
                    onChange={() =>
                      handleChange({
                        target: {
                          name: "stockEffect",
                          value: !formData.stockEffect,
                        },
                      })
                    }
                    label={PRODUCT_FORM_STRINGS.STOCK_EFFECT}
                  />
                </div>
                <div style={{ gridColumn: "span 2 " }}>
                  <SearchableSelectInput
                    label={PRODUCT_FORM_STRINGS.STOCK_CATEGORY}
                    options={stockCategories}
                    value={formData.stockCategoryId}
                    onChange={(value) =>
                      handleChange({
                        target: { name: "stockCategoryId", value },
                      })
                    }
                    placeholder={PRODUCT_FORM_STRINGS.STOCK_CATEGORY_PLACEHOLDER_TEXT}
                    errorMessage={errors.stockCategoryId}
                    required={true}
                    ref={(el) => {
                      fieldRefs.current.stockCategoryId =
                        el as unknown as HTMLElement;
                    }}
                  />
                </div>
                <div style={{ gridColumn: "span 3" }}>
                  <TextArea
                    label={STRINGS.DESCRIPTION}
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder={STRINGS.DESCRIPTION_PLACEHOLDER_TEXT}
                    errorMessage={
                      touched.description ? errors.description : undefined
                    }
                    toolTipText={[
                      STRINGS.DESCRIPTION_PLACEHOLDER_TEXT,
                    ]}
                  />
                </div>
              </div>
            </div>
          )}

          <div id="productDetails" className={styles.productFormSection}>
            <div className={styles.sectionHeader}>
              <h3>Product Details</h3>
            </div>
            <Tabs tabs={tabs} onTabChange={handleTabChange} />
            <div className={styles.tabContentWrapper}>
              {activeTab === "Tax Information" && (
                <>
                  <div>
                    <SelectInput
                      name="gstCategoryId"
                      label={PRODUCT_FORM_STRINGS.GST_CATEGORY}
                      options={gstCategories}
                      value={formData.gstCategoryId}
                      onChange={(value) =>
                        handleChange({
                          target: { name: "gstCategoryId", value },
                        })
                      }
                      placeholder={PRODUCT_FORM_STRINGS.SELECT_GST_CATEGORY}
                      errorMessage={
                        touched["gstCategoryId"]
                          ? errors["gstCategoryId"]
                          : undefined
                      }
                      required={true}
                      ref={(el) => {
                        fieldRefs.current.gstCategoryId =
                          el as unknown as HTMLElement;
                      }}
                    />
                  </div>
                  <div>
                    <SelectInput
                      label={PRODUCT_FORM_STRINGS.TYPE_OF_SUPPLY}
                      options={supplyTypes}
                      value={formData.typeOfSupply}
                      onChange={(value) =>
                        handleChange({
                          target: { name: "typeOfSupply", value },
                        })
                      }
                      placeholder={PRODUCT_FORM_STRINGS.TYPE_OF_SUPPLY_PLACEHOLDER_TEXT}
                      errorMessage={errors["typeOfSupply"]}
                      required={true}
                      ref={(el) => {
                        fieldRefs.current.typeOfSupply =
                          el as unknown as HTMLElement;
                      }}
                    />
                  </div>
                  <div>
                    <SearchableSelectInput
                      label={PRODUCT_FORM_STRINGS.HSN_SAC_CODE}
                      options={hsnCodes}
                      value={formData.hsnSacId}
                      onChange={(value) => {
                        handleChange({ target: { name: "hsnSacId", value } });
                        const gstId = hsnToGstGroupMap[value];
                        if (gstId) {
                          // set gstGroupId
                          handleChange({
                            target: { name: "gstGroupId", value: gstId },
                          });
                        }

                      }}
                      placeholder={PRODUCT_FORM_STRINGS.HSN_SAC_CODE_PLACEHOLDER_TEXT}
                      errorMessage={errors["hsnSacId"]}
                      required={true}
                      ref={(el) => {
                        fieldRefs.current.hsnSacId =
                          el as unknown as HTMLElement;
                      }}
                    />
                  </div>
                  <div>
                    <SelectInput
                      label={PRODUCT_FORM_STRINGS.GST_GROUP}
                      options={gstGroupIds}
                      value={formData.gstGroupId}
                      onChange={(value) =>
                        handleChange({ target: { name: "gstGroupId", value } })
                      }
                      placeholder={PRODUCT_FORM_STRINGS.GST_GROUP_PLACEHOLDER_TEXT}
                      errorMessage={errors["gstGroupId"]}
                      required={true}
                      ref={(el) => {
                        fieldRefs.current.gstGroupId =
                          el as unknown as HTMLElement;
                      }}
                      disabled={true}
                    />
                  </div>
                  <div>
                    <ToggleSwitch
                      value={formData.tdsApplicable}
                      trueLabel="Yes"
                      falseLabel="No"
                      onChange={(value) =>{
                        handleChange({
                          target: {
                            name: "tdsApplicable",
                            value: !formData.tdsApplicable,
                          },
                        })
                        
                        
                      }
                   
                        
                      }
                      label={PRODUCT_FORM_STRINGS.TDS_APPLICABLE}
                    />
                  </div>
                  {formData.tdsApplicable && (
                    <div>
                      <SelectInput
                        label={PRODUCT_FORM_STRINGS.TDS_NATURE_OF_PAYMENT}
                        name="tdsNatureOfPayId"
                        options={tdsNatureOfPayments}
                        value={formData.tdsNatureOfPayId}
                        onChange={(value) => {
                          // Update the field normally
                          handleChange({
                            target: { name: "tdsNatureOfPayId", value },
                          });
                  
                          // If TDS is applicable → mark as touched so validation runs
                          if (formData.tdsApplicable) {
                            setTouched((prev) => ({ ...prev, tdsNatureOfPayId: true }));
                          }
                        }}
                        placeholder={PRODUCT_FORM_STRINGS.TDS_NATURE_OF_PAYMENT_PLACEHOLDER_TEXT}
                        required={formData.tdsApplicable === true}
                        errorMessage={
                          (touched.tdsNatureOfPayId || formSubmitted) && 
                          (!formData.tdsNatureOfPayId || formData.tdsNatureOfPayId === "")
                            ? ProductValidationMessages.TDS_NATURE_PAYMENT_REQUIRED
                            : undefined
                        }
                      />
                    </div>
                  )}
                  <div>
                    <ToggleSwitch
                      value={formData.tcsApplicable}
                      trueLabel="Yes"
                      falseLabel="No"
                      onChange={() =>
                        handleChange({
                          target: {
                            name: "tcsApplicable",
                            value: !formData.tcsApplicable,
                          },
                        })
                      }
                      label={PRODUCT_FORM_STRINGS.TCS_APPLICABLE}
                    />
                  </div>
                  {formData.tcsApplicable && (
                    <div>
                      <SelectInput
                        label={PRODUCT_FORM_STRINGS.TCS_NATURE_OF_PAYMENT}
                        name="tcsNatureOfPayId"
                        options={tcsNatureOfPayments}
                        value={formData.tcsNatureOfPayId}
                        onChange={(value) =>
                          handleChange({
                            target: { name: "tcsNatureOfPayId", value },
                          })
                        }
                        placeholder={PRODUCT_FORM_STRINGS.TCS_NATURE_OF_PAYMENT_PLACEHOLDER_TEXT}
                        required={formData.tcsApplicable === true}
                        errorMessage={
                          (touched.tcsNatureOfPayId || formSubmitted) && 
                          (!formData.tcsNatureOfPayId || formData.tdsNatureOfPayId === "")
                            ? ProductValidationMessages.TCS_NATURE_PAYMENT_REQUIRED
                            : undefined
                        }
                      />
                    </div>
                  )}
                </>
              )}
              {activeTab === "Unit Information" && (
                <div style={{ gridColumn: "span 3" }}>
                  <div style={{width:'25%',marginBottom: '0.5rem'}}>
                    <SearchableSelectInput
                        label={PRODUCT_FORM_STRINGS.PRIMARY_UNIT}
                        options={units}
                        value={formData?.primaryUnit || null}
                        onChange={(value) => handleUnitInfoChange(0, "unitId", value)}
                        placeholder={PRODUCT_FORM_STRINGS.PRIMARY_UNIT_PLACEHOLDER_TEXT}
                        errorMessage={unitInfoErrors[0]?.unitId}
                        required={true}
                    />
                  </div>
                  {formData.unitInfo.map((config, index) => (
                    <div key={index} className={styles.unitInfoSection}>
                      <div className={styles.unitInfoSectionHeader}>
                        <h4>Unit Information {index + 1}</h4>
                        <button
                          onClick={() => handleRemoveUnitInfoConfig(index)}
                        >
                          <img src={Delete} />
                        </button>
                      </div>
                      <div className={styles.unitInfoSectionContainer}>
                        <div className="field-wrapper">
                          <div className="field-label-book-setting-text">
                            Primary Unit
                          </div>
                          <div className="field-value-book-setting-text">{units.find((value) => value.value === config.unitId)?.label || '-'}</div>
                        </div>
                        <Input
                          label={PRODUCT_FORM_STRINGS.NUMERATOR}
                          type="number"
                          value={config.numerator}
                          onChange={(e) =>
                            handleUnitInfoChange(
                              index,
                              "numerator",
                              e.target.value
                            )
                          }
                          onWheel={(e) => e.target.blur()}
                          placeholder={PRODUCT_FORM_STRINGS.NUMERATOR_PLACEHOLDER_TEXT}
                          errorMessage={unitInfoErrors[index]?.numerator}
                          toolTipText={PRODUCT_FORM_STRINGS.NUMERATOR_TOOLTIP_TEXT}
                          required={true}
                          ref={(el) => {
                            fieldRefs.current[`unitInfo.${index}.numerator`] =
                              el;
                          }}
                        />
                        <Input
                          label={PRODUCT_FORM_STRINGS.DENOMINATOR}
                          type="number"
                          value={config.denominator}
                          onChange={(e) =>
                            handleUnitInfoChange(
                              index,
                              "denominator",
                              e.target.value
                            )
                          }
                          onWheel={(e) => e.target.blur()}
                          placeholder={PRODUCT_FORM_STRINGS.DENOMINATOR_PLACEHOLDER_TEXT}
                          errorMessage={unitInfoErrors[index]?.denominator}
                          toolTipText={PRODUCT_FORM_STRINGS.DENOMINATOR_TOOLTIP_TEXT}
                          required={true}
                          ref={(el) => {
                            fieldRefs.current[`unitInfo.${index}.denominator`] =
                              el;
                          }}
                        />
                        <SearchableSelectInput
                          label={PRODUCT_FORM_STRINGS.SECONDARY_UNIT}
                          options={units}
                          value={config.convertedUnitId}
                          onChange={(value) =>
                            handleUnitInfoChange(
                              index,
                              "convertedUnitId",
                              value
                            )
                          }
                          placeholder={PRODUCT_FORM_STRINGS.SECONDARY_UNIT_PLACEHOLDER_TEXT}
                          errorMessage={unitInfoErrors[index]?.convertedUnitId}
                          required={true}
                          ref={(el) => {
                            fieldRefs.current[
                              `unitInfo.${index}.convertedUnitId`
                            ] = el as unknown as HTMLElement;
                          }}
                        />
                      </div>
                    </div>
                  ))}
                  <div className={styles.unitInfoSectionFooter}>
                    <button
                      type="button"
                      className={styles.addUnitInfoConfigButton}
                      onClick={handleAddUnitInfoConfig}
                      disabled={isLastUnitRowIncomplete()}
                      title={
                        formData.unitInfo.length > 0 &&
                          isLastUnitRowIncomplete()
                          ? "Please complete the current Unit row before adding a new one"
                          : "Add New Unit Row"
                      }
                    >
                      <img src={AddCircular} />
                      <span>{STRINGS.ADD_NEW_SECTION}</span>
                    </button>
                  </div>
                </div>
              )}

              {activeTab === "Cost Information" && (
                <>
                  <div>
                    <SearchableSelectInput
                      label={PRODUCT_FORM_STRINGS.COST_CENTER}
                      options={costCenters}
                      value={formData.costCenterId}
                      onChange={(value) =>
                        handleChange({
                          target: { name: "costCenterId", value },
                        })
                      }
                      placeholder={PRODUCT_FORM_STRINGS.COST_CENTER_PLACEHOLDER_TEXT}
                    />
                  </div>
                  <div>
                    <SelectInput
                      label={PRODUCT_FORM_STRINGS.COSTING_METHOD}
                      options={costingMethods}
                      value={formData.costingMethod}
                      onChange={(value) =>
                        handleChange({
                          target: { name: "costingMethod", value },
                        })
                      }
                      placeholder={PRODUCT_FORM_STRINGS.COSTING_METHOD_PLACEHOLDER_TEXT}
                      errorMessage={
                        touched["costingMethod"]
                          ? errors["costingMethod"]
                          : undefined
                      }
                      required={true}
                      ref={(el) => {
                        fieldRefs.current.costingMethod =
                          el as unknown as HTMLElement;
                      }}
                    />
                  </div>
                  <div>
                    <Input
                      label={PRODUCT_FORM_STRINGS.STANDARD_COST}
                      name="standardCost"
                      type="number"
                      value={formData.standardCost}
                      onChange={handleChange}
                      placeholder={PRODUCT_FORM_STRINGS.STANDARD_COST_PLACEHOLDER_TEXT}
                      errorMessage={
                        touched["standardCost"]
                          ? errors["standardCost"]
                          : undefined
                      }
                      toolTipText={PRODUCT_FORM_STRINGS.STANDARD_COST_TOOLTIP_TEXT}
                    />
                  </div>
                </>
              )}
              {activeTab === "Other Configurations" && (
                <>
                  <ToggleSwitch
                    value={formData.negativeStockAllowed}
                    trueLabel="Yes"
                    falseLabel="No"
                    onChange={() =>
                      handleChange({
                        target: {
                          name: "negativeStockAllowed",
                          value: !formData.negativeStockAllowed,
                        },
                      })
                    }
                    label={PRODUCT_FORM_STRINGS.ALLOW_NEGATIVE_STOCK_BALANCE}
                  />
                  <ToggleSwitch
                    value={formData.batchRequired}
                    trueLabel="Yes"
                    falseLabel="No"
                    onChange={() =>
                      handleChange({
                        target: {
                          name: "batchRequired",
                          value: !formData.batchRequired,
                        },
                      })
                    }
                    label={PRODUCT_FORM_STRINGS.BATCH_REQUIRED}
                  />
                  <ToggleSwitch
                    value={formData.manufacturingDateRequired}
                    trueLabel="Yes"
                    falseLabel="No"
                    onChange={() =>
                      handleChange({
                        target: {
                          name: "manufacturingDateRequired",
                          value: !formData.manufacturingDateRequired,
                        },
                      })
                    }
                    label={PRODUCT_FORM_STRINGS.MANUFACTURING_DATE_REQUIRED}
                  />
                  <ToggleSwitch
                    value={formData.expiryDateRequired}
                    trueLabel="Yes"
                    falseLabel="No"
                    onChange={() =>
                      handleChange({
                        target: {
                          name: "expiryDateRequired",
                          value: !formData.expiryDateRequired,
                        },
                      })
                    }
                    label={PRODUCT_FORM_STRINGS.EXPIRY_DATE_REQUIRED}
                  />
                  <NumberStepper
                    value={formData.expiryReminderDays}
                    onChange={(value) =>
                      handleChange({
                        target: { name: "expiryReminderDays", value },
                      })
                    }
                    min={0}
                    max={365}
                    step={1}
                    label={PRODUCT_FORM_STRINGS.EXPIRY_REMINDER_DAYS}
                    errorMessage={
                      touched["expiryReminderDays"]
                        ? errors["expiryReminderDays"]
                        : undefined
                    }
                  />
                </>
              )}
              {activeTab === "Image Setup" && (
                <div style={{ gridColumn: "span 3" }}>
                  <h4 className={styles.imageSetupLabel}>
                    The Thumbnail will serve as the primary representation of
                    the product
                  </h4>
                  <div className={styles.imageUploaderContainer}>
                    <ImageUploader
                      key="primaryThumbImage"
                      id="primaryThumbImage"
                      image={formData.primaryThumbImage}
                      isThumbnail={true}
                      onImageSelect={handleImageSelect}
                      onImageDelete={handleImageDelete}
                      onThumbnailSelect={() => { }} // No-op for primary thumbnail
                      accept={["image/png", "image/jpeg", "image/jpg"]}

                    />
                    <ImageUploader
                      key="image1"
                      id="image1"
                      image={formData.image1}
                      isThumbnail={false}
                      onImageSelect={handleImageSelect}
                      onImageDelete={handleImageDelete}
                      onThumbnailSelect={() =>
                        handleChange({
                          target: {
                            name: "primaryThumbImage",
                            value: formData.image1,
                          },
                        })
                      }
                      accept={["image/png", "image/jpeg", "image/jpg"]}
                    />
                    <ImageUploader
                      key="image2"
                      id="image2"
                      image={formData.image2}
                      isThumbnail={false}
                      onImageSelect={handleImageSelect}
                      onImageDelete={handleImageDelete}
                      onThumbnailSelect={() =>
                        handleChange({
                          target: {
                            name: "primaryThumbImage",
                            value: formData.image2,
                          },
                        })
                      }
                      accept={["image/png", "image/jpeg", "image/jpg"]}
                    />
                  </div>
                </div>
              )}
              {activeTab === "Inventory Configuration" && (
                <div style={{ gridColumn: "span 3" }}>
                  {formData.inventoryConfig.map((config, index) => (
                    <div key={index} className={styles.inventorySection}>
                      <div className={styles.inventorySectionHeader}>
                        <h4>Inventory Configuration {index + 1}</h4>
                        <button
                          onClick={() => handleRemoveInventoryConfig(index)}
                        >
                          <img src={Delete} />
                        </button>
                      </div>
                      <div className={styles.inventorySectionContent}>
                        <SelectInput
                          label={PRODUCT_FORM_STRINGS.BRANCH}
                          options={branches}
                          value={config.branchId}
                          onChange={(value) =>
                            handleInventoryChange(index, "branchId", value)
                          }
                          placeholder={PRODUCT_FORM_STRINGS.BRANCH_PLACEHOLDER_TEXT}
                          errorMessage={inventoryErrors[index]?.branchId}
                          required={true}
                          ref={(el) => {
                            fieldRefs.current[
                              `inventoryConfig.${index}.branchId`
                            ] = el as unknown as HTMLElement;
                          }}
                        />
                        <Input
                          label={PRODUCT_FORM_STRINGS.MIN_QUANTITY}
                          type="number"
                          min="0"
                          step="1"
                          value={config.minQty}
                          onChange={(e) =>
                            handleInventoryChange(
                              index,
                              "minQty",
                              e.target.value
                            )
                          }
                          placeholder={PRODUCT_FORM_STRINGS.MIN_QUANTITY_PLACEHOLDER_TEXT}
                          errorMessage={inventoryErrors[index]?.minQty}
                          toolTipText={PRODUCT_FORM_STRINGS.MIN_QUANTITY_TOOLTIP_TEXT}
                          required={true}
                          ref={(el) => {
                            fieldRefs.current[
                              `inventoryConfig.${index}.minQty`
                            ] = el as unknown as HTMLElement;
                          }}
                        />
                        <Input
                          label={PRODUCT_FORM_STRINGS.MAX_QUANTITY}
                          type="number"
                          min="0"
                          step="1"
                          value={config.maxQty}
                          onChange={(e) =>
                            handleInventoryChange(
                              index,
                              "maxQty",
                              e.target.value
                            )
                          }
                          placeholder={PRODUCT_FORM_STRINGS.MAX_QUANTITY_PLACEHOLDER_TEXT}
                          errorMessage={inventoryErrors[index]?.maxQty}
                          toolTipText={PRODUCT_FORM_STRINGS.MAX_QUANTITY_TOOLTIP_TEXT}
                          required={true}
                          ref={(el) => {
                            fieldRefs.current[
                              `inventoryConfig.${index}.maxQty`
                            ] = el as unknown as HTMLElement;
                          }}
                        />
                        <Input
                          label={PRODUCT_FORM_STRINGS.RECORD_LEVEL}
                          type="number"
                          min="0"
                          step="1"
                          value={config.reorderLevel}
                          onChange={(e) =>
                            handleInventoryChange(
                              index,
                              "reorderLevel",
                              e.target.value
                            )
                          }
                          placeholder={PRODUCT_FORM_STRINGS.RECORD_LEVEL_PLACEHOLDER_TEXT}
                          errorMessage={inventoryErrors[index]?.reorderLevel}
                          required={true}
                          ref={(el) => {
                            fieldRefs.current[
                              `inventoryConfig.${index}.reorderLevel`
                            ] = el as unknown as HTMLElement;
                          }}
                        />
                      </div>
                    </div>
                  ))}
                  <div className={styles.inventorySectionFooter}>
                    <button
                      type="button"
                      className={styles.addInventoryConfigButton}
                      onClick={handleAddInventoryConfig}
                      disabled={isLastInventoryRowIncomplete()}
                      title={
                        formData.inventoryConfig.length > 0 &&
                          isLastInventoryRowIncomplete()
                          ? "Please complete the current Inventory row before adding a new one"
                          : "Add New Inventory Row"
                      }
                    >
                      <img src={AddCircular} />
                      <span>{STRINGS.ADD_NEW_SECTION}</span>
                    </button>
                  </div>
                </div>
              )}
              {activeTab === "Trading Configuration" && (
                <>
                  <div className={styles.formulaSidebar}>
                    <SearchableMultiSelectInput
                      label={PRODUCT_FORM_STRINGS.FORMULA}
                      placeholder={PRODUCT_FORM_STRINGS.FORMULA_PLACEHOLDER_TEXT}
                      options={customFormulas}
                      value={formData.formulaList.map((f) => f.id)}
                      onChange={handleAddFormula}
                      required={true}
                      errorMessage={
                        touched["formulaList"]
                          ? errors["formulaList"]
                          : undefined
                      }
                      ref={(el) => {
                        // Store the component instance — we will call its exposed .focus()
                        fieldRefs.current.formulaList = el as any;
                      }}
                    />
                    {formData.formulaList.length > 0 && (
                      <div className={styles.formulaList}>
                        <p className={styles.formulaListTitle}>
                          Formulas Added
                        </p>
                        {formData.formulaList.map((formula, index) => (
                          <div key={index} className={styles.formulaCard}>
                            <div>
                              <p>
                                {customFormulas.find(
                                  (f) => f.value === formula.id
                                )?.label || formula.id}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
              {activeTab === "Price Setup" && (
                <>
                  <div>
                    <Input
                      label={PRODUCT_FORM_STRINGS.PURCHASE_RATE}
                      name="purchaseRate"
                      type="number"
                      value={formData.purchaseRate}
                      onChange={handleChange}
                      placeholder={PRODUCT_FORM_STRINGS.PURCHASE_RATE_PLACEHOLDER_TEXT}
                      errorMessage={
                        touched["purchaseRate"]
                          ? errors["purchaseRate"]
                          : undefined
                      }
                    />
                  </div>
                  <div>
                    <Input
                      label={PRODUCT_FORM_STRINGS.RETAIL_RATE}
                      name="retailRate"
                      type="number"
                      value={formData.retailRate}
                      onChange={handleChange}
                      placeholder={PRODUCT_FORM_STRINGS.RETAIL_RATE_PLACEHOLDER_TEXT}
                      errorMessage={
                        touched["retailRate"] ? errors["retailRate"] : undefined
                      }
                    />
                  </div>
                  <div>
                    <Input
                      label={PRODUCT_FORM_STRINGS.WHOLESALE_RATE}
                      name="wholesaleRate"
                      type="number"
                      value={formData.wholesaleRate}
                      onChange={handleChange}
                      placeholder={PRODUCT_FORM_STRINGS.WHOLESALE_RATE_PLACEHOLDER_TEXT}
                      errorMessage={
                        touched["wholesaleRate"]
                          ? errors["wholesaleRate"]
                          : undefined
                      }
                    />
                  </div>
                  <div>
                    <Input
                      label={PRODUCT_FORM_STRINGS.PROFILE_PERCENTAGE_RATE}
                      name="profitPercentage"
                      type="number"
                      value={formData.profitPercentage}
                      onChange={handleChange}
                      placeholder={PRODUCT_FORM_STRINGS.PROFILE_PERCENTAGE_PLACEHOLDER_TEXT}
                      errorMessage={
                        touched["profitPercentage"]
                          ? errors["profitPercentage"]
                          : undefined
                      }
                    />
                  </div>
                </>
              )}
            </div>
          </div>
          <div className={styles.formNavigation}>
            <Button
              type="button"
              variant="tertiary"
              tabIndex={-1}
              onClick={(e) => {
                e.preventDefault();
                window.location.reload();
              }}
            >
              {STRINGS.RESET_FIELDS}
            </Button>
            <Button type="button" variant="secondary" onClick={clearFields}>
              Clear Fields
            </Button>
            <Button
              type="button"
              disabled={!isFormValid}
              variant="secondary"
              onClick={(e) => handleSubmit(e, true)}
            >
              Save as Draft
            </Button>
            <Button
              type="submit"
              variant="primary"
              // disabled={!isFormValid}
              onClick={(e) => handleSubmit(e, false)}
            >
              {editMode ? "Update Product" : "Create Product"}
            </Button>
          </div>
        </form>
      </div>
      <ProductSuccessPopup
        isActive={isProductSuccessPopupOpen}
        onAddProduct={() => {
          setIsProductSuccessPopupOpen(false);
          setFormData(initialFormData);
          setActiveTab("Tax Information")
          searchParams.set("approvedId", '');
          searchParams.set("draftId", '');
          setSearchParams(searchParams);
        }}
        onViewDetails={() => navigator(ROUTES.PRODUCT_DASHBOARD)}
        productData={productSuccessPopupData}
      />
      {UnsavedChangesPopup}
    </div>
  );
};

export default CreateProductForm;
