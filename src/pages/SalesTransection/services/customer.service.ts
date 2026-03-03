import axiosInstance, { endpoints } from "../../../utils/axios"
import { IQuickCustomer } from "../utilities/models/SelectCustomerPopup.model"

export const saveQuickCustomer = (quickCustomerAddPayload: IQuickCustomer) => {
  return axiosInstance.post(endpoints.customer.quick, quickCustomerAddPayload)
}