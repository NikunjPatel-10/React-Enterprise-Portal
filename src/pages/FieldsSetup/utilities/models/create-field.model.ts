export interface IFields {
  fieldId: string | null;
  fieldName: string;
  type: "TEXT" | "INTEGER" | "DECIMAL" | "DATE" | "DATETIME" | "TIME" | "SystemField" ;
   systemField?: boolean;
  isActive: boolean;
  defaultValue: any;
    sequenceNo: number | null;
  description: string;
}

export interface  IGetAllFieldsPayload{
    searchParam: string,
    isActive: boolean
    page: number,
    pageSize: number,
    sortDir: string,
    sortBy: string,
}

export interface ISaveFieldPayload {
  fieldId: string | null;
  fieldName: string;
  type: "TEXT" | "INTEGER" | "DECIMAL" | "DATE" | "DATETIME" | "TIME" | "SystemField";
 
  isActive: boolean;
  defaultValue: any;
  description: string;
}