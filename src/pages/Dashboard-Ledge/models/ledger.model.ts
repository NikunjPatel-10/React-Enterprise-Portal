interface IBankDetail {
  bankName: string;
  accountNumber: string;
  accountType: string;
  ifscCode: string;
  micrCode: string;
  accountCategory: string;
}

export interface ILedgerAccount {
  ledgerAccountId?: string;
  accountName: string;
  accountCode: string;
  accountType: string;
  ledgerHeadId: string;
  openingBalance: number;
  description: string;
  bankDetails: IBankDetail[];
  openingBalanceType: string;
  activeStatus?: string;
  isImportant?: string | null;
  createdAt?: string;
  createdBy?: string;
  currentBalance?: number;
}
// Pagination model
export interface IPagination {
  totalPage: number;
  totalRecords: number;
  currentPage: number;
  recordsPerPage: number;
}
export interface ILedgerResponse {
  status?:number,
  error?:string,
  displayMessage: string;
  pagination: IPagination;
  rstatus: string;
  rmsg: string;
  rcode: number;
  rdata: ILedgerAccount[];
}