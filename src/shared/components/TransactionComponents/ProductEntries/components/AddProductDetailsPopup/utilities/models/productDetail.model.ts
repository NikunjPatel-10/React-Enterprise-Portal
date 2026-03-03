
import { ProductLineItem } from "../../../../../../../../store/ProductLineItemsContext";
import {  ILedgerAdjustment } from "../../../../../AdditionalPlusMinus/AdditionalPlusMinus";

interface FormulaField {
  fieldId: string;
  fieldName: string;
  fieldType: string;
}

export interface FormulaContext {
  formulaId: string;
  formula: string;
  formulaFieldDetails: FormulaField[];
}

interface UnitContext {
  unitId: string;
  unitName: string;
  numerator: number;
  denominator: number;
  convertedUnit: string;
  convertedUnitName: string;
}

interface UnitSeparate {
  unitId: string;
  unitName: string;
}

interface ProductItemContext {
  productId: string;
  productUniqueIdentifier: string;
  gstGroupId: string;
  tdsApplicable: boolean;
  tdsPercentage: string;
  taxableRate: string;
  formulaContextList: FormulaContext[];
  unitContextList: UnitContext[];
  unitSeparateList: UnitSeparate[];
}

export interface ProductContextApiResponse {
  taxApplicable: boolean;
  cgstApplicable: boolean;
  cgstPercentage: string;
  sgstApplicable: boolean;
  sgstPercentage: string;
  igstApplicable: boolean;
  igstPercentage: string;
  rateSource: string;
  rate: string;
  productItemContext: ProductItemContext;
}

export interface FieldRow {
  fieldId: string;
  fieldName: string;
  fieldType: string;
  value: any;
  isFormulaResult: boolean;
  displayFormula?: string;
  required?: boolean;
  options?: { label: string; value: string }[]; 
}



export interface IProductContextPayload {
  branchId: string;             // UUID - required
  sourceOfSupply: number;       // State ID - required
  placeOfSupply: number;        // State ID - required
  resourceId: string;           // CustomerId / VendorId - required
  resourceType: 'CUSTOMER_APPROVED' | 'VENDOR_APPROVED'; // required
  bookId: string;               // PurchaseBook / SalesBook - required
  productId: string;            // Can repeat / duplicate - required
  documentType: 'PURCHASE' | 'SALE';                    // required
  flowType: 'LEAD' | 'QUOTATION' | 'ORDER' | 'INVOICE' | 'CHALLAN'; // required
  ledgerAccountId?: string;
} 

export interface IProductCalculationRequest extends Omit<IProductContextPayload, 'productId'> {
  ledgerAdjustmentDetails: ILedgerAdjustment[],
    productLineItems: ProductLineItem[],
}