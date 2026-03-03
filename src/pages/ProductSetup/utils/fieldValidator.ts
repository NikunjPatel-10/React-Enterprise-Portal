import { InventoryConfig, UnitInfo } from "../models/product.model";
import { ProductValidationMessages } from "./product.constant";



export const REQUIRED_FIELDS_MAP = {
  productName: ProductValidationMessages.PRODUCT_NAME_REQUIRED,
  stockCategoryId: ProductValidationMessages.STOCK_CATEGORY_REQUIRED,
  gstCategoryId: ProductValidationMessages.GST_CATEGORY_REQUIRED,
  typeOfSupply: ProductValidationMessages.TYPE_OF_SUPPLY_REQUIRED,
  hsnSacId: ProductValidationMessages.HSN_SAC_REQUIRED,
  gstGroupId: ProductValidationMessages.GST_GROUP_REQUIRED,
  tdsNatureOfPayId:ProductValidationMessages.TDS_NATURE_PAYMENT_REQUIRED,
  tcsNatureOfPayId:ProductValidationMessages.TCS_NATURE_PAYMENT_REQUIRED,
  costingMethod: ProductValidationMessages.COSTING_METHOD_REQUIRED,
  formulaList: ProductValidationMessages.FORMULA_REQUIRED,
} as const;

type RequiredField = keyof typeof REQUIRED_FIELDS_MAP;
export const REQUIRED_FIELDS: RequiredField[] = Object.keys(
  REQUIRED_FIELDS_MAP
) as RequiredField[];



 export  const validationPatterns: Record<
    string,
    { pattern: RegExp; message: string }[]
  > = {
    productName: [
      {
        pattern: /^.{1,}$/,
        message: ProductValidationMessages.PRODUCT_NAME_MIN_LENGTH,
      },
      {
        pattern: /^.{0,50}$/,
        message: ProductValidationMessages.PRODUCT_NAME_MAX_LENGTH,
      },
      {
        pattern: /^[a-zA-Z0-9\s]+$/,
        message: ProductValidationMessages.PRODUCT_NAME_PATTERN,
      },
    ],
    productCode: [
      {
        pattern: /^.{1,}$/,
        message: ProductValidationMessages.PRODUCT_CODE_MIN_LENGTH,
      },
      {
        pattern: /^.{0,20}$/,
        message: ProductValidationMessages.PRODUCT_CODE_MAX_LENGTH,
      },
      {
        pattern: /^[a-zA-Z0-9.,_\-\s]+$/,
        message: ProductValidationMessages.PRODUCT_CODE_PATTERN,
      },
    ],
    "unitInfo.numerator": [
      {
        pattern: /^\d*\.?\d*$/,
        message: ProductValidationMessages.NUMERATOR_INVALID,
      },
    ],
    "unitInfo.denominator": [
      {
        pattern: /^\d*\.?\d*$/,
        message: ProductValidationMessages.DENOMINATOR_INVALID,
      },
    ],
    standardCost: [
      {
        pattern: /^\d*\.?\d*$/,
        message: ProductValidationMessages.STANDARD_COST_INVALID,
      },
    ],
    purchaseRate: [
      {
        pattern: /^\d*\.?\d*$/,
        message: ProductValidationMessages.PURCHASE_RATE_INVALID,
      },
    ],
    retailRate: [
      {
        pattern: /^\d*\.?\d*$/,
        message: ProductValidationMessages.RETAIL_RATE_INVALID,
      },
    ],
    wholesaleRate: [
      {
        pattern: /^\d*\.?\d*$/,
        message: ProductValidationMessages.WHOLESALE_RATE_INVALID,
      },
    ],
    profitPercentage: [
      {
        pattern: /^\d*\.?\d*$/,
        message: ProductValidationMessages.PROFIT_PERCENTAGE_INVALID,
      },
    ],
    description: [
      {
        pattern: /^[^"]*$/,
        message: ProductValidationMessages.DESCRIPTION_INVALID,
      },
    ],
  };
 export  const validateField = (name: string, value: any): string | undefined => {
    // ---- required ----
    if ((REQUIRED_FIELDS as string[]).includes(name)) {
      const isEmpty = Array.isArray(value)
        ? value.length === 0
        : !value || (typeof value === "string" && !value.trim());

      if (isEmpty) {
        // Pull the custom message from the map
        return (
          REQUIRED_FIELDS_MAP[name as RequiredField] ?? `${name} is required`
        );
      }
    }

    // ---- pattern ----
    const patterns = validationPatterns[name];
    if (patterns && typeof value === "string") {
      for (const { pattern, message } of patterns) {
        if (value && !pattern.test(value)) {
          return message;
        }
      }
    }

    if (name === "tdsNatureOfPayId" && !value && formData.tdsApplicable) {
      return ProductValidationMessages.TDS_NATURE_PAYMENT_REQUIRED;
    }
    if (name === "tcsNatureOfPayId" && !value && formData.tcsApplicable) {
      return ProductValidationMessages.TCS_NATURE_PAYMENT_REQUIRED;
    }
    return undefined;
  };







  export  const validateInventoryConfig = (
      config: InventoryConfig,
      allConfigs: InventoryConfig[],
      index: number
    ): Partial<Record<keyof InventoryConfig, string>> => {
      const errors: Partial<Record<keyof InventoryConfig, string>> = {};
  
      if (!config.branchId)
        errors.branchId = ProductValidationMessages.BRANCH_REQUIRED;
      if (!config.minQty)
        errors.minQty = ProductValidationMessages.MIN_QTY_REQUIRED;
      if (!config.maxQty)
        errors.maxQty = ProductValidationMessages.MAX_QTY_REQUIRED;
      if (!config.reorderLevel)
        errors.reorderLevel = ProductValidationMessages.REORDER_LEVEL_REQUIRED;
  
      // Duplicate branch
      if (config.branchId) {
        const duplicates = allConfigs.filter(
          (c, i) => i !== index && c.branchId === config.branchId
        );
        if (duplicates.length > 0) {
          errors.branchId = ProductValidationMessages.BRANCH_ALREADY_SELECTED;
        }
      }
  
      // Integer validation
      if (config.minQty && !/^\d+$/.test(config.minQty)) {
        errors.minQty = ProductValidationMessages.MIN_QTY_NUMBER;
      }
      if (config.maxQty && !/^\d+$/.test(config.maxQty)) {
        errors.maxQty = ProductValidationMessages.MAX_QTY_NUMBER;
      }
      if (config.reorderLevel && !/^\d+$/.test(config.reorderLevel)) {
        errors.reorderLevel = ProductValidationMessages.REORDER_LEVEL_NUMBER;
      }
  
      // Min ≤ Max
      if (config.minQty && config.maxQty) {
        const min = parseInt(config.minQty);
        const max = parseInt(config.maxQty);
        if (min > max) {
          errors.minQty = ProductValidationMessages.MIN_MAX_QTY_INVALID;
          errors.maxQty = ProductValidationMessages.MAX_MIN_QTY_INVALID;
        }
      }
  
      return errors;
    };
  


    export  const validateUnitInfoConfig = (
        config: UnitInfo,
        allConfigs: UnitInfo[],
        index: number
      ): Partial<Record<keyof UnitInfo, string>> => {
        const errors: Partial<Record<keyof UnitInfo, string>> = {};
    
        // Required field checks
        if (!config.unitId) {
          errors.unitId = ProductValidationMessages.PRIMARY_UNIT_REQUIRED;
        }
        if (!config.numerator) {
          errors.numerator = ProductValidationMessages.NUMERATOR_REQUIRED;
        }
        if (!config.denominator) {
          errors.denominator = ProductValidationMessages.DENOMINATOR_REQUIRED;
        }
        if (!config.convertedUnitId) {
          errors.convertedUnitId =
            ProductValidationMessages.SECONDARY_UNIT_REQUIRED;
        }
    
        // Same unit validation
        if (
          config.unitId &&
          config.convertedUnitId &&
          config.unitId === config.convertedUnitId
        ) {
          errors.convertedUnitId = ProductValidationMessages.UNITS_CANNOT_BE_SAME;
        }
    
        // Number format validation
        if (config.numerator && !/^\d*\.?\d*$/.test(config.numerator)) {
          errors.numerator = ProductValidationMessages.NUMERATOR_NOT_NUMBER;
        }
        if (config.denominator && !/^\d*\.?\d*$/.test(config.denominator)) {
          errors.denominator = ProductValidationMessages.DENOMINATOR_NOT_NUMBER;
        }
    
        return errors;
      };