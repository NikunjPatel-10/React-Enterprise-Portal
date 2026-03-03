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

