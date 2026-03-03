import axiosInstance, { endpoints } from "../../../utils/axios";
import { IOpeningBalanceListPayload, IOpeningBillsPayload, ISaveBillsPayload, ISaveOpeningBalancePayload } from "../models/openingBalance.model";





export const getLedgerDDLApi  =  () => {
    return axiosInstance.get(`${endpoints.ledgerddl.getledgerddl}?includeInactive=true`);
};


export const getAllOpeningBalanceApi = (payload:IOpeningBalanceListPayload) => {
    return axiosInstance.post(endpoints.dashboardLedger.openingBalanceList,payload);
};


export const addOpeningBalanceApi = (data: ISaveOpeningBalancePayload) => {
    return axiosInstance.post(endpoints.dashboardLedger.addOpeningBalance, data);
};



export const getAllOpeningBillsApi = (payload: IOpeningBillsPayload) => {
    return axiosInstance.post(endpoints.dashboardLedger.openingBillsList,payload);
};


export const addOpeningBillsApi = (data: ISaveBillsPayload) => {
    return axiosInstance.post(endpoints.dashboardLedger.upsertOpeningBills, data);
};


export const getAllBookTypes = () => {
    return axiosInstance.get(endpoints.bookSetting.getAllBookTypes);
};


export const getLedgerById = (data: any) => {
    return axiosInstance.post(`${endpoints.dashboardLedger.dashboardLedgerGetById}`,data);
};