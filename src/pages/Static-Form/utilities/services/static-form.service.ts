import axiosInstance, { endpoints } from "../../../../utils/axios";

interface BranchFormDraft {
  branchId: string;
  draftId: string;
}


interface DynamicFormSchema {
  screenName: string;
}

export const getBranchFormDraft = (BranchFormDraft: BranchFormDraft) => {
  return axiosInstance.post(endpoints.branch.getDraft,BranchFormDraft);
};

export const getBranchSchema = (DynamicFormSchema: DynamicFormSchema) => {
  return axiosInstance.post(endpoints.dynamicJson.get, DynamicFormSchema);
};
