
  export interface IUnit {
    unitId?: string | any;
    unitName: string;
    isActive: boolean | any;
    description: string;
  }
  
  export interface  IGetAllUnitPayload{
      searchParam: string,
      isActive: boolean
      page: number,
      pageSize: number,
      sortBy: string ,
      isImportant:any,
      sortDir:any,
      createdBy:any,
  }
  
 