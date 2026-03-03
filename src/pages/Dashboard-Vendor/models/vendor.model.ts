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
export interface VendorData {
  id: string;
  vendorCode: string;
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
  comment?:string[] | string;
  resourceOwnershipResponseDtos: ResourceOwnershipResponseDto[];
}

export interface VendorDdl {
  id: string;
  legalName: string;
  nickName?: string;
  gstNumber?: string;
  panNumber?: string;
  profileImage?: string | null;
  zipCode?: string | null;
  cityName?: string | null;
  stateName?: string | null;
  countryName?: string | null;
  addressName?: string | null;
  branch?: any;
  isImportant?: string | null;
  status?: string;
}

// Pagination model
export interface Pagination {
  totalPage: number;
  totalRecords: number;
  currentPage: number;
  recordsPerPage: number;
}

// Branch response model
export interface VendorResponse {
  displayMessage: string | null;
  pagination: Pagination;
  rstatus: string;
  rmsg: string;
  rcode: number;
  rdata: VendorData[];
}