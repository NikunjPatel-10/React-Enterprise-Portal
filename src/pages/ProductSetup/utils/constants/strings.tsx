export const PRODUCT_FORM_STRINGS = {
  PRODUCT_NAME: 'Product Name',
  PRODUCT_NAME_PLACEHOLDER_TEXT: 'Enter Product Name',
  PRODUCT_NAME_TOOLTIP_TEXT: [
    "Product name should be unique and should not contain any special characters.",
    "Product name should be less than 50 characters.",
    "Example: 'WireLess Mouse'",
  ],
  CATEGORY_HIERARCHY:'Category Hierarchy',
  CATEGORY_HIERARCHY_PLACEHOLDER_TEXT:'Select Or Create Category',

  PRODUCT_CODE: 'Product Code',
  PRODUCT_CODE_PLACEHOLDER_TEXT: 'Enter Product Code',
  PRODUCT_CODE_TOOLTIP_TEXT: [
    "Product code should be unique and should not contain any special characters or spaces.",
    "Product code should be less than 20 characters.",
    "Example: 'WI-MOUSE'",
  ],

  STOCK_EFFECT:'Stock Effect',
  STOCK_CATEGORY:'Stock Category',
  STOCK_CATEGORY_PLACEHOLDER_TEXT:'Select Stock Categories',

 GST_CATEGORY :'GST Category',
 SELECT_GST_CATEGORY:'Select GST Category',

 TYPE_OF_SUPPLY:'Type Of Supply',
 TYPE_OF_SUPPLY_PLACEHOLDER_TEXT:'Select Supply Type',

 HSN_SAC_CODE:'HSN Code',
 HSN_SAC_CODE_PLACEHOLDER_TEXT:'Select HSN Code',

 GST_GROUP:'GST Group',
 GST_GROUP_PLACEHOLDER_TEXT:'Select GST Group',

 TDS_APPLICABLE:'TDS Applicable',
 TDS_NATURE_OF_PAYMENT:'Nature Of Payment (TDS)',
 TDS_NATURE_OF_PAYMENT_PLACEHOLDER_TEXT:'Select Nature Of Payment For TDS',

 TCS_APPLICABLE:'TCS Applicable',
 TCS_NATURE_OF_PAYMENT:'Nature Of Payment (TCS)',
 TCS_NATURE_OF_PAYMENT_PLACEHOLDER_TEXT:'Select Nature Of Payment For TCS',

 PRIMARY_UNIT:'Primary Unit',
 PRIMARY_UNIT_PLACEHOLDER_TEXT:'Select Primary Unit',

 NUMERATOR: 'Numerator',
 NUMERATOR_PLACEHOLDER_TEXT: 'Enter Numerator',
 NUMERATOR_TOOLTIP_TEXT: [
  "Numerator must be a valid positive number.",
  "This is the top part of the conversion ratio.",
  "Example: For 1 Box = 12 Pieces, Numerator = 1.",
  "Changing this value will affect the conversion factor."
],

 DENOMINATOR: 'Denominator',
 DENOMINATOR_PLACEHOLDER_TEXT: 'Enter Denominator',
 DENOMINATOR_TOOLTIP_TEXT: [
  "Denominator must be a valid positive number.",
  "Cannot be zero because division by zero is invalid.",
  "Example: For 1 Box = 12 Pieces, Denominator = 12.",
  "Represents how many secondary units equal one primary unit."
],

SECONDARY_UNIT:'Secondary Unit',
SECONDARY_UNIT_PLACEHOLDER_TEXT:'Select Secondary Unit',


COST_CENTER:'Cost Center',
COST_CENTER_PLACEHOLDER_TEXT:'Select Cost Center',

COSTING_METHOD:'Costing Method',
COSTING_METHOD_PLACEHOLDER_TEXT:'Select Costing Method',

 STANDARD_COST:'Standard Cost',
 STANDARD_COST_PLACEHOLDER_TEXT:'Enter Standard Cost',
 STANDARD_COST_TOOLTIP_TEXT:["Standard Cost must be a number."],

 ALLOW_NEGATIVE_STOCK_BALANCE:'Allow Negative Stock Balance',
 BATCH_REQUIRED:'Batch Required',

 MANUFACTURING_DATE_REQUIRED:'Manufacturing Date Required',
 EXPIRY_DATE_REQUIRED:'Expiry Date Required',

 EXPIRY_REMINDER_DAYS:'Expiry Reminder Days',

 BRANCH:'Branch',
 BRANCH_PLACEHOLDER_TEXT:'Select BranchId',

 MIN_QUANTITY:'Min Quantity',
 MIN_QUANTITY_PLACEHOLDER_TEXT:'Enter Min Quantity',
 MIN_QUANTITY_TOOLTIP_TEXT:[
  "Min quantity should be less than or equal to max quantity",
],

 MAX_QUANTITY:'Max Quantity',
 MAX_QUANTITY_PLACEHOLDER_TEXT:'Enter Max Quantity',
 MAX_QUANTITY_TOOLTIP_TEXT:[
  "Max quantity should be greater than 0.",
  "Max quantity should be greater than or equal to min quantity",
],

RECORD_LEVEL:'Reorder Level',
RECORD_LEVEL_PLACEHOLDER_TEXT:'Enter Reorder Level',

FORMULA:'Formula',
FORMULA_PLACEHOLDER_TEXT:'Search And Add Formulas',

PURCHASE_RATE:'Purchase Rate',
PURCHASE_RATE_PLACEHOLDER_TEXT:'Enter Purchase Rate',

RETAIL_RATE:'Retail Rate',
RETAIL_RATE_PLACEHOLDER_TEXT:'Enter Retail Rate',

WHOLESALE_RATE:'Wholesale Rate',
WHOLESALE_RATE_PLACEHOLDER_TEXT:'Enter Wholesale Rate',

PROFILE_PERCENTAGE_RATE:'Profit Percentage',
PROFILE_PERCENTAGE_PLACEHOLDER_TEXT:'Enter Profit Percentage',


}