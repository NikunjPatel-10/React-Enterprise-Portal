export interface ICostCenter {
    costCenterId?: string | any;
    costCenterName: string;
    isActive: boolean | any;
    description: string;
  }
  
  export interface  IGetAllCostCenterPayload{
      searchParam: string,
      isActive: boolean
      page: number,
      pageSize: number,
      sortBy: string,
      sortDir: string,
      isImportant:any
  }