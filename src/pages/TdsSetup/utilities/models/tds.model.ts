
export interface ITdsTCS {
    tdsTcsId: string | any;
    tdsName?: string | any;
    tcsName?: string;
    type?: string;
    percentage: number | any ;
    isActive: boolean;
    description: string;
  }
  
  export interface  IGetAllTdsTcsPayload{
      searchParam: string,
      isActive: boolean
      page: number,
      pageSize: number,
      sortBy: string,
      sortDir: string,
      type: string
  }
  
 