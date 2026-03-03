// Create Product Interfaces 
interface FormulaList {
  id: string;
}

export interface InventoryConfig {
  branchId: string;
  minQty: string;
  maxQty: string;
  reorderLevel: string;
}

export interface UnitInfo {
  numerator: string;
  unitId: string;
  denominator: string;
  convertedUnitId: string;
}

export interface IProductFormData {
  draftId: string | null;
  approvedId: string | null;
  productName: string;
  status?: string;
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
  primaryUnit: string;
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
// Create Product Interfaces END




export interface QueryParams {

  searchParam?: string;

  isActive?: boolean;

  page?: number;

  pageSize?: number;
}

export interface ProductSaveApiResponse {
  displayMessage: string;
  pagination: any | null;
  trackerId: string | null;
  subTrackerId: string | null;
  rstatus: 'OK' | 'ERROR' | string;
  rmsg: string;
  rcode: number;
  rdata: any | null;
}



// TDS-TCS
export interface TDSQueryParams extends QueryParams {
  type: string
}

// HSN_SAC Code Master
export interface HSNQueryParams extends QueryParams {
  type: string,
  isActive: boolean
}