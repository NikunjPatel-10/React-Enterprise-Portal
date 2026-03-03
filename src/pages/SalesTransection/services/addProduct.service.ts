import { IProductCalculationRequest } from "../../../shared/components/TransactionComponents/ProductEntries/components/AddProductDetailsPopup/utilities/models/productDetail.model"
import { ProductLineItem } from "../../../store/ProductLineItemsContext"
import axiosInstance, { endpoints } from "../../../utils/axios"
import { IProductContextPayload } from "../utilities/models/addProductDetailPopup.model"


export const getProductContextDetailsAPI = (productContextPayload: IProductContextPayload) => {
  return axiosInstance.post(endpoints.transaction.productContext, productContextPayload)
}

export const getProductTaxationCalculationResultAPI = (productCalculationRequest: IProductCalculationRequest) => {
  return axiosInstance.post(endpoints.transaction.productTaxationCalculation, productCalculationRequest)
}

export const saveQuotationApi = (data:any) => {
  return axiosInstance.post(endpoints.transaction.productContext,data)
}