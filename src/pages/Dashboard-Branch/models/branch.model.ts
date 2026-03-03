// Branch response model interfaces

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

// Branch data model
export interface BranchData {
  id: string;
  branchCode: string;
  branchTitle: string;
  gstNumber: string;
  panNumber: string;
  registeredAddress: string | null;
  status: string;
  isImportant: string | null;
  createdAt: string;
  comment:string[] | string;
  resourceOwnershipResponseDtos: ResourceOwnershipResponseDto[];
}

export interface BranchDdl {
  displayValue: string;
  displayName: string;
  branchType: string;
  branchCode: string;
  gstNumber: string;
  panNumber: string;
  city: string;
  state: string;
  country: string;
  pinCode: string;
  registeredAddress: string;
}

// Pagination model
export interface Pagination {
  totalPage: number;
  totalRecords: number;
  currentPage: number;
  recordsPerPage: number;
}

// Branch response model
export interface BranchResponse {
  displayMessage: string | null;
  pagination: Pagination;
  rstatus: string;
  rmsg: string;
  rcode: number;
  rdata: BranchData[];
}