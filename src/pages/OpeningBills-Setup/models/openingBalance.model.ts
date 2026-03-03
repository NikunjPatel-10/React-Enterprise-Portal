

export interface ISaveOpeningBalancePayload {
ledgerAccountId: string;
  financialYearId?: number;
  amount: number;
  balanceType: 'DR' | 'CR';
}


export interface IBill {
  id?: string;
  billId: string;
  date: string;
  billNo: string;
  bookId: string;
  amount: number;
  pendingAmount: number;
  description: string;
}

export interface ISaveBillsPayload {
   ledgerAccountId: string;
  fyId?: number;
  bills: IBill[];
}


export interface IOpeningBalanceListPayload {
    fyId?: number;
  excludeZeroAmount: boolean;
  excludeZeroBills: boolean;
  searchText: string;
  sortBy: string;
  sortDir: string;

}

export interface IOpeningBillsPayload {
  fyId?: number;
  ledgerAccountId: string;
  bookIds?: string[];
  startDate?: string;
  endDate?: string;
  searchText: string;
  sortBy: string;
  sortDir: string;
}


export interface IOpeningBalanceRecord {
  enterpriseId: string;
  balanceId: string;
  ledgerAccountId: string;
  ledgerAccountName: string;
  ledgerAccountCode: string;
  debitBalance: number;
  creditBalance: number;
  openingBillsCount: number;
}