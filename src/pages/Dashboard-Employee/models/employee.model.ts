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
export interface EmployeeData {
  id: string;
  panNumber: string;
  isImportant:string | null;
  employeeName: string,
  nickName: string,
  aadharNumber: string,
  status: string;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
  comment?:string | string[]
  resourceOwnershipResponseDtos: ResourceOwnershipResponseDto[];
  profileImage?:string;
  state?:string,
  city?:string,
  pincode?:string
}

// Pagination model
export interface Pagination {
  totalPage: number;
  totalRecords: number;
  currentPage: number;
  recordsPerPage: number;
}

// Branch response model
export interface EmployeeResponse {
  displayMessage: string | null;
  pagination: Pagination;
  rstatus: string;
  rmsg: string;
  rcode: number;
  rdata: EmployeeData[];
}