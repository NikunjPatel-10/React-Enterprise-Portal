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
export interface CustomerData {
  id: string;
  customerCode: string;
  legalName: string;
  gstNumber: string;
  panNumber: string;
  businessNature:string;
  isImportant:string | null;
  status: string;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
  comment?:string[] | string[]
  resourceOwnershipResponseDtos: ResourceOwnershipResponseDto[];
}



// Pagination model
export interface Pagination {
  totalPage: number;
  totalRecords: number;
  currentPage: number;
  recordsPerPage: number;
}

// Branch response model
export interface CustomerResponse {
  displayMessage: string | null;
  pagination: Pagination;
  rstatus: string;
  rmsg: string;
  rcode: number;
  rdata: CustomerData[];
}