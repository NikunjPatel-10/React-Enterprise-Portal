export interface IHsnSac {
  hsnSacId: string | null;
  code: string | any;
  type: string;
  gstGroupName: string;
  isActive: boolean;
  description: string;
}

export interface IGetAllHsnSacPayload {
  searchParam: string;
  isActive: boolean;
  page: number;
  pageSize: number;
  sortBy: string;
  sortDir: string;
  createdBy: string;
  type: string;
  gstGroupId:any;
  isImportant:any
}
