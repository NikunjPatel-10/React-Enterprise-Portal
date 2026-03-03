// Pagination info
export interface Pagination {
  totalPage: number;
  totalRecords: number;
  currentPage: number;
  recordsPerPage: number;
}

// Unit info per product
export interface UnitInfo {
  numerator: number;
  unitId: string;
  denominator: number;
  convertedUnitId: string;
}

// Inventory configuration per branch
export interface InventoryConfig {
  branchId: string;
  maxQty: number;
  reorderLevel: number;
  minQty: number;
}

// Single product record
export interface Product {
  approvedId: string | null;
  productName: string;
  categoryHierarchyId: string;
  productCode: string;
  stockCategoryId: string;
  action: string | null;
  draftId: string;
  stockEffect: boolean;
  isActive: boolean;
  status: string;
  description: string;
  gstCategoryId: string;
  typeOfSupply: string;
  hsnSacId: string;
  gstGroupId: number;
  tdsApplicable: boolean;
  tdsNatureOfPayId: string | null;
  tcsApplicable: boolean;
  tcsNatureOfPayId: string | null;
  unitInfo: UnitInfo[];
  costCenterId: string;
  costingMethod: string;
  standardCost: number | null;
  negativeStockAllowed: boolean;
  batchRequired: boolean;
  manufacturingDateRequired: boolean;
  expiryDateRequired: boolean;
  expiryReminderInDays: number;
  inventoryConfig: InventoryConfig[];
  primaryThumbImage: string | null;
  image1: string | null;
  image2: string | null;
  primaryThumbImagePath: string;
  image1Path: string;
  image2Path: string;
  formulaList: string[];
  comment: string | null;
}

// API response
export interface IProduct {
  displayMessage: string | null;
  pagination: Pagination | null;
  trackerId: string | null;
  subTrackerId: string | null;
  rdata: Product[];
  rstatus: string;
  rmsg: string;
  rcode: number;
}
