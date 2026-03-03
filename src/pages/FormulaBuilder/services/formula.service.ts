import axiosInstance, { endpoints } from "../../../utils/axios";




export const getSingleformula = (formulaId: string) => {
  return axiosInstance.post(endpoints.formula.getByFormulaId, { formulaId: formulaId });
}