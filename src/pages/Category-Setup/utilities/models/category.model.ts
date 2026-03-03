export interface IUnit {
    unitId?: string | any;
    unitName: string;
    isActive: boolean | any;
    description: string;
  }
  
  export interface  IGetAllCategoryPayload{
      searchParam: string,
      isActive: string,
      page: number,
      pageSize: number,
      sortBy: string ,
      sortDir: string ,
      isImportant:any
  }