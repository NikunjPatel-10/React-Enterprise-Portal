// Validation Messages
export const ProductValidationMessages = {
  // Required Fields
  PRODUCT_NAME_REQUIRED: 'A product name is required to proceed.',
  STOCK_CATEGORY_REQUIRED: 'A stock category is required to proceed.',
  GST_CATEGORY_REQUIRED: 'A GST category is required to proceed.',
  TYPE_OF_SUPPLY_REQUIRED: 'A type of supply is required to proceed.',
  HSN_SAC_REQUIRED: 'A HSN/SAC is required to proceed.',
  GST_GROUP_REQUIRED: 'A GST group is required to proceed.',
  TDS_NATURE_PAYMENT_REQUIRED:'A TDS nature of payment is required to proceed.',
  TCS_NATURE_PAYMENT_REQUIRED:'A TCS nature of payment is required to proceed.',
  COSTING_METHOD_REQUIRED: 'A costing method is required to proceed.',
  FORMULA_REQUIRED: 'A formula is required to proceed.',

  // Pattern Validation (split min/max/allowed chars)
  PRODUCT_NAME_MIN_LENGTH: 'Product name must be at least 1 character.',
  PRODUCT_NAME_MAX_LENGTH: 'Product name must not exceed 50 characters.',
  PRODUCT_NAME_PATTERN:
    'Please enter a valid Product Name.',

  PRODUCT_CODE_MIN_LENGTH: 'Product code must be at least 1 character.',
  PRODUCT_CODE_MAX_LENGTH: 'Product code must not exceed 20 characters.',
  PRODUCT_CODE_PATTERN:
    'Please enter a valid Product Code.',

  HSN_CODE_MIN_LENGTH: 'HSN code must be at least 1 character.',
  HSN_CODE_MAX_LENGTH: 'HSN code cannot exceed 8 characters.',
  HSN_CODE_PATTERN: 'Please enter a valid HSN code.',

  NUMERATOR_INVALID: 'Please enter a valid numerator.',
  DENOMINATOR_INVALID: 'Please enter a valid denominator.',
  STANDARD_COST_INVALID: 'Please enter a valid standard cost.',
  PURCHASE_RATE_INVALID: 'Please enter a valid purchase rate.',
  RETAIL_RATE_INVALID: 'Please enter a valid retail rate.',
  WHOLESALE_RATE_INVALID: 'Please enter a valid wholesale rate.',
  PROFIT_PERCENTAGE_INVALID: 'Please enter a valid profit percentage.',
  DESCRIPTION_INVALID: 'Please enter a valid description.',

  // Unit Info
  PRIMARY_UNIT_REQUIRED: 'A primary unit is required to proceed.',
  NUMERATOR_REQUIRED: 'A numerator is required to proceed.',
  DENOMINATOR_REQUIRED: 'A denominator is required to proceed.',
  SECONDARY_UNIT_REQUIRED: 'A secondary unit is required to proceed.',
  UNITS_CANNOT_BE_SAME: 'Secondary unit cannot be the same as primary unit.',
  NUMERATOR_NOT_NUMBER: 'Please enter a valid numerator.',
  DENOMINATOR_NOT_NUMBER: 'Please enter a valid denominator.',

  // Inventory Config
  BRANCH_REQUIRED: 'A branch is required to proceed.',
  MIN_QTY_REQUIRED: 'A minimum quantity is required to proceed.',
  MAX_QTY_REQUIRED: 'A maximum quantity is required to proceed.',
  REORDER_LEVEL_REQUIRED: 'A reorder level is required to proceed.',
  BRANCH_ALREADY_SELECTED:
    'This branch is already selected. Please select a different branch.',
  MIN_MAX_QTY_INVALID:
    'Minimum quantity must be less than or equal to maximum quantity.',
  MAX_MIN_QTY_INVALID:
    'Maximum quantity must be greater than or equal to minimum quantity.',
  MIN_QTY_NUMBER: 'Please enter a valid minimum quantity.',
  MAX_QTY_NUMBER: 'Please enter a valid maximum quantity.',
  REORDER_LEVEL_NUMBER: 'Please enter a valid reorder level.',
};


// Field Names (for refs, keys, etc.)
export const ProductFieldNames = {
  PRODUCT_NAME: "productName",
  CATEGORY_HIERARCHY_ID: "categoryHierarchyId",
  PRODUCT_CODE: "productCode",
  STOCK_CATEGORY_ID: "stockCategoryId",
  STOCK_EFFECT: "stockEffect",
  GST_CATEGORY_ID: "gstCategoryId",
  TYPE_OF_SUPPLY: "typeOfSupply",
  HSN_SAC_ID: "hsnSacId",
  GST_GROUP_ID: "gstGroupId",
  TDS_APPLICABLE: "tdsApplicable",
  TDS_NATURE_OF_PAY_ID: "tdsNatureOfPayId",
  TCS_APPLICABLE: "tcsApplicable",
  TCS_NATURE_OF_PAY_ID: "tcsNatureOfPayId",
  COST_CENTER_ID: "costCenterId",
  COSTING_METHOD: "costingMethod",
  STANDARD_COST: "standardCost",
  NEGATIVE_STOCK_ALLOWED: "negativeStockAllowed",
  BATCH_REQUIRED: "batchRequired",
  MANUFACTURING_DATE_REQUIRED: "manufacturingDateRequired",
  EXPIRY_DATE_REQUIRED: "expiryDateRequired",
  EXPIRY_REMINDER_DAYS: "expiryReminderDays",
  PRIMARY_THUMB_IMAGE: "primaryThumbImage",
  IMAGE_1: "image1",
  IMAGE_2: "image2",
  FORMULA_LIST: "formulaList",
  PURCHASE_RATE: "purchaseRate",
  RETAIL_RATE: "retailRate",
  WHOLESALE_RATE: "wholesaleRate",
  PROFIT_PERCENTAGE: "profitPercentage",
  DESCRIPTION: "description",
};

// Tab Labels
export const ProductTabLabels = {
  TAX_INFORMATION: "Tax Information",
  UNIT_INFORMATION: "Unit Information",
  COST_INFORMATION: "Cost Information",
  OTHER_CONFIGURATIONS: "Other Configurations",
  IMAGE_SETUP: "Image Setup",
  INVENTORY_CONFIGURATION: "Inventory Configuration",
  TRADING_CONFIGURATION: "Trading Configuration",
  PRICE_SETUP: "Price Setup",
};

// Button & UI Text
export const ProductUIText = {
  ADD_NEW_SECTION: "Add New Section",
  PRIMARY_INFORMATION: "Primary Information",
  PRODUCT_DETAILS: "Product Details",
  FORMULAS_ADDED: "Formulas Added",
  THUMBNAIL_INFO:
    "The Thumbnail will serve as the primary representation of the product",
  EDIT_PRIMARY_INFO: "Edit Primary Info",
  CREATE_PRODUCT: "Create Product",
  SAVE_AS_DRAFT: "Save as Draft",
  CLEAR_FIELDS: "Clear Fields",
  RESET_FIELDS: "Reset Fields",
};

// Image Upload Config
export const ProductImageConfig = {
  ALLOWED_TYPES: ["image/jpeg", "image/png"],
  MAX_SIZE_MB: 5,
  MAX_SIZE_BYTES: 5 * 1024 * 1024,
};

// Costing Methods
export const CostingMethods = {
  FIFO: { value: "FIFO", label: "FIFO" },
  AVERAGE: { value: "AVERAGE", label: "Average" },
};

// Supply Types
export const SupplyTypes = {
  SERVICE: { value: "SERVICE", label: "Service" },
  GOODS: { value: "GOODS", label: "Goods" },
  CAPITAL_GOODS: { value: "CAPITAL_GOODS", label: "Capital Goods" },
};

// Toggle Labels
export const ToggleLabels = {
  YES: "Yes",
  NO: "No",
};

// Unit Info Field Names (for dynamic refs)
export const UnitInfoFieldNames = {
  UNIT_ID: "unitId",
  NUMERATOR: "numerator",
  DENOMINATOR: "denominator",
  CONVERTED_UNIT_ID: "convertedUnitId",
};

// Inventory Config Field Names
export const InventoryConfigFieldNames = {
  BRANCH_ID: "branchId",
  MIN_QTY: "minQty",
  MAX_QTY: "maxQty",
  REORDER_LEVEL: "reorderLevel",
};

// Default Query Params
export const DefaultQueryParams = {
  SEARCH_PARAM: "",
  PAGE: 1,
  PAGE_SIZE: 100,
  IS_ACTIVE: true,
};

// TDS/TCS Query Params
export const TDSQueryParams = {
  TYPE_TDS: "TDS",
  TYPE_TCS: "TCS",
};

// HSN Query Params
export const HSNQueryParams = {
  TYPE_HSN: "HSN",
};