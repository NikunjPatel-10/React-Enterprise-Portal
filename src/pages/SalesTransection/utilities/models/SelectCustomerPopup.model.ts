export interface Customer {
  zipCode: string | null;
  country: string | null;
  city: string | null;
  nickName: string;
  panNumber: string | null;
  branch: Branch[];
  legalName: string;
  gstNumber: string | null;
  cityName: string | null;
  stateName: string | null;
  customerId: string; 
  addressName: string | null;
  countryName: string | null;
  registeredAddress?: string;
  state: string | null;
  phoneNumber?: string | null;
  email?: string | null;
  contactNumber?: string | null;
  pendingInvoiceOrders : any;
}

export interface Branch {
  id: BranchId;
  branchTitle: string;
}

export interface BranchId {
  enterpriseId: string;
  id: string;
}


interface PendingInvoiceOrder {
  orderDate: string; // e.g. '12 March 2025'
  orderNumber: string; // e.g. '#SO1234'
  productCount: number; // e.g. 100
  itemCount: number; // e.g. 2
  totalCost: number; // e.g. 48000
  status: "pending" | "confirmed";
  products: InvoiceProduct[];
  gstPercentage: number; // e.g. 8
  gstAmount: number; // e.g. 4.00
}

interface InvoiceProduct {
  productName: string;
  productId: string;
  quantity: number;
  categoryHierarchy: string;
  amount: number;

  tradingConfiguration: ProductTradingConfiguration;
}

interface ProductTradingConfiguration {
  gstPercentage: number; // e.g. 8
  gstAmount: number; // e.g. 4
  amount: number; // e.g. 1200
  quantity: number; // e.g. 10
  netRate: number; // e.g. 120
}



export interface IQuickCustomer { 
  branchIdList: string[];              
  legalName: string;                    
  nickName: string;                     
  gstRegistrationType: string;          
  panNumber?: string;                   
  gstNumber?: string;                   
  openingBalance: number;              
  openingBalanceType: string;           
  country?: string;                     
  state?: string;                       
  city?: string;                        
  pinCode?: string;                     
  registeredAddress?: string;   
}