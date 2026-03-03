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
}