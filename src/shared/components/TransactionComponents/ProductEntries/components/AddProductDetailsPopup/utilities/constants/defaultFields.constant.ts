import { FieldRow } from "../models/productDetail.model";

export const DEFAULT_FIELDS: FieldRow[] = [
    {
         fieldId: "mrp",
    fieldName: "MRP",
    fieldType: "INTEGER",
    value: null,
    isFormulaResult: false,
    required: true,
    },
     {
    fieldId: "ratePerItem",
    fieldName: "Rate Per Item",
    fieldType: "DECIMAL",
    value: "",
    isFormulaResult: false,
     required: true,
  },
   {
    fieldId: "unitId",
    fieldName: "Unit",
    fieldType: "SELECT",
    value: "",
    isFormulaResult: false,
    options: [], // Will be populated from API
     required: true,
  },
  {
    fieldId: "quantity",
    fieldName: "Quantity",
    fieldType: "INTEGER",
    value: null,
    isFormulaResult: false,
    required: true,
  },
   {
    fieldId: "taxInclusive",
    fieldName: "Tax Inclusive",
    fieldType: "BOOLEAN",
    value: true,
    isFormulaResult: false,
     required: true,
  },
  
 {
    fieldId: "taxExclusiveRatePerItem",
    fieldName: "Tax Exclusive Rate Per Item",
    fieldType: "INTEGER",
    value: null,
    isFormulaResult: false,
     required: false,
  },
   {
    fieldId: "gstGroupId",
    fieldName: "GST Group",
    fieldType: "SELECT",
    value: "",
    isFormulaResult: false,
    options: [], // To be filled
     required: true,
  },
   {
    fieldId: "discountAmount",
    fieldName: "Discount Amount",
    fieldType: "DECIMAL",
    value: null,
    isFormulaResult: false,
  },
  {
    fieldId: "discountPercentage",
    fieldName: "Discount %",
    fieldType: "DECIMAL",
    value: null,
    isFormulaResult: false,
  },
 
 
 
  {
    fieldId: "barcode",
    fieldName: "Barcode",
    fieldType: "TEXT",
    value: "",
    isFormulaResult: false,
  },
  // NEW: Essential Dropdowns
  {
    fieldId: "warehouseId",
    fieldName: "Warehouse",
    fieldType: "SELECT",
    value: "",
    isFormulaResult: false,
    options: [], // To be filled
     required: true,
  },
 
];