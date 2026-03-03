export interface IFormulaEvaluationPayload {
  values: {
    fieldId: string;   // UUID of the field
    fieldValue: string;
  }[];
  formula: string;
}



export interface EvaluationResponse {
  displayMessage: string | null;
  pagination: any | null;
  rstatus: string;
  rmsg: string;
  rcode: number;
  rdata: {
    result: string;
    errorMessage: string | null;
  };
}

export interface  IGetAllFormulasPayload{
    searchParam: string,
    isActive: boolean
    page: number,
    pageSize: number,
  sortDir: string ,
  sortBy: string
}


export  interface IFormulaListData {
  formulaId: string;
  formulaName: string;
  formula: string;
  isActive: boolean;
  formulaFields: string[];
  systemFormula: boolean;
  description: string;
  createdAt: string;   // ISO date string
  createdBy: string;
  updatedAt: string;   // ISO date string
  updatedBy: string;
  actionSource: string;
}

export interface FormulaFormState {
  formulaId: string;
  formulaName: string;
  formula: string;
  isActive: string;
  description: string;
}
export interface FormulaData {
  formulaId: string;
  formulaName: string;
  formula: string;
  isActive: boolean;
  description: string;
  formulaFields: string[];
}
