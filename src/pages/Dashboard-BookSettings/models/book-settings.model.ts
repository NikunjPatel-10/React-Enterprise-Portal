// System User response model interfaces

// Resource ownership response DTO
export interface ResourceOwnershipResponseDto {
  id: string;
  userId: string;
  userName: string;
  email: string;
  ownershipCode: string;
  createdAt: string;
  resourceId: string;
}

// System User data model
export interface SystemUserData {
  id: string;
  name: string;
  mobileNumber: string;
  email: string;
  isActive: any;
  isImportant: any;
  createdBy: string;
  createdAt: string;
  updatedBy: string;
  updatedAt: string;
  designationName: string;
  departmentName: string;
  branchList: any[];
  resourceOwnershipResponseDtos: ResourceOwnershipResponseDto[];
}

// Pagination model
export interface Pagination {
  totalPage: number;
  totalRecords: number;
  currentPage: number;
  recordsPerPage: number;
}

// System User response model
export interface SystemUserResponse {
  displayMessage: string | null;
  pagination: Pagination;
  rmsg: string;
  rstatus: string;
  rcode: number;
  rdata: SystemUserData[];
}

// Book Settings data model
export interface BookSettingsData {
  bookId: string;
  bookName: string;
  bookTypeId: string;
  ledgerAccountCode: string;
  openBalance: number;
  openBalanceType: string;
  invoiceFormatId: string;
  defaultPayMode: string;
  cashLedgerId: string;
  invoicePrefix: string;
  invoiceMode: string;
  rateType: string;
  lotSetting: string;
  negativeStkAllowed: boolean;
  rulesRegulations: string;
  agentRequired: boolean;
  employeeRequired: boolean;
  rateSource: string;
  projectSelection: boolean;
  godownSelection: boolean;
  emailTemplateId: string | null;
  smsTemplateId: string | null;
  whatsUpTemplateId: string | null;
  zeroRateProductAllowed: boolean;
  tdsApplicable: boolean;
  backDateEntryAllowed: boolean;
  customerInfoRequiredCashBill: boolean;
  formulaList: string[];
  isActive: boolean;
  favourite: boolean;
  description: string;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
  actionSource: string;
}

// Book Settings response model
export interface BookSettingsResponse {
  displayMessage: string | null;
  pagination: Pagination;
  trackerId: string | null;
  subTrackerId: string | null;
  rdata: BookSettingsData[];
  rstatus: string;
  rmsg: string;
  rcode: number;
}
