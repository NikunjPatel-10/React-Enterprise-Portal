import axiosInstance, { endpoints } from "../../../../utils/axios";


interface LedgerHeadPayload  {
  ledgerHeadId: any,
  ledgerHeadCode: string,
  ledgerHeadName: string,
  parentLedgerHeadId: any | null,
  category: string,
  accountNature: string,
  sequence: string,
}


interface getAllLedgerHeadPayload {
  searchParam: string,
  categoryType: string,
  isSystemAccountLedgerHead?: boolean | null,
  isActive?: string | null,
  isImportant: string
}

export const saveUpdateLedgerHead = (ledgerHeadFormData:{items:LedgerHeadPayload[]})=>{
  return axiosInstance.post(endpoints.ledgerHeadSetup.saveUpdateLedgerHead,ledgerHeadFormData,{
    screenName: 'ledger-head-form', // Pass the screen name here
  })
}
export const getAllLedgerHead = (getAllLedgerHeadPayload:getAllLedgerHeadPayload)=>{
  return axiosInstance.post(endpoints.ledgerHeadSetup.getAllLedgerHead,getAllLedgerHeadPayload,{
    screenName: 'ledger-head-setup', // Pass the screen name here
  })
}

export const getLedgerHeadDDL = () => {
  return axiosInstance.get(endpoints.ledgerHeadSetup.ledgerHeadDDL,{
    screenName: 'ledger-head-setup', // Pass the screen name here
  });
};


 
