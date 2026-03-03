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
  return axiosInstance.post(endpoints.dynamicJson.get + '/' + DynamicFormSchema.screenName);
};



const statusOptions = [
  { value: 'APPROVED', label: 'Approved' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'PENDING_FOR_APPROVAL', label: 'Pending for Approval' },
  { value: 'LOOKING_FOR_MORE', label: 'Looking for More' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

function formatLabel(value: string): string {
  return value
      .toLowerCase()
      .replace(/_/g, ' ')
      .replace(/\b\w/g, char => char.toUpperCase());
}

export function getStatusLabel(value: string): string {
  const option = statusOptions.find(opt => opt.value === value);
  return option ? option.label : formatLabel(value);
}
