// EnterpriseBillingSummaryModel.tsx
// This file contains TypeScript interfaces for the Enterprise Billing Summary

export interface SubModule {
  subModuleId: number;
  subModuleName: string;
  subModuleDescription: string;
  price: number;
  payableAmount?: number;
  carryForwardAmount?: number;
}

export interface Module {
  moduleId: number;
  moduleName: string;
  isDefault: boolean;
  moduleDescription: string;
  subModules: SubModule[];
  totalPrice: number;
  totalPayableAmount?: number;
  totalCarryForwardAmount?: number;
}

export interface BillingDetails {
  subscriptionType: string;
  totalPrice?: number;
  gst: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalSubCost: number;
  otherCharges: number;
  perAdditionalBranch: number;
  costPerUser?: number;
  totalAdditionalBranchCharge?: number;
  features: any[];
}

export interface BillingDetailsForAlreadySavedModules {
  enterpriseId: string;
  totalModules: number;
  billingDetails: BillingDetails;
}

export interface RepresentationDto {
  enterpriseId: string;
  totalModules: number;
  impactNoOfUsers: number;
  costOfAllModulesPerUser: number;
  totalPayableAmount: number;
  totalCarryForwardAmount: number;
  displayMessage: string;
}

export interface BillingForBranchRepresentationDto {
  enterpriseId: string;
  existingBranchCount: number;
  requestedBranchCount: number;
  branchCountDifference: number;
  totalPayableAmount: number;
  totalCarryForwardAmount: number;
  message: string;
}

export interface FinalBillingDetails {
  subscriptionType: string;
  totalPayableAmount: number;
  totalCarryForwardAmount: number;
  gst: number;
  cgst: number;
  sgst: number;
  igst: number;
  numberOfUsers: number;
  numberOfBranches: number;
  totalSubCost: number;
  otherCharges: number;
  perAdditionalBranch: number;
  payableAdditionalBranchCharge: number;
  carryForwardAdditionalBranchCharge: number;
  finalAmountToBePaid: number;
  finalAmountToBeCarryForward: number;
  message: string;
}

export interface EnterpriseBillingSummaryModel {
  totalPlanDuration: string;
  remainingPlanDuration: string;
  enterpriseSelectedModulesList: Module[];
  newlyAddedModuleList: Module[];
  newlyRemovedModuleList: Module[];
  billingDetailsForAlreadySavedModules: BillingDetailsForAlreadySavedModules;
  representationDtos: RepresentationDto[];
  billingForBranchRepresentationDtos: BillingForBranchRepresentationDto[];
  finalBillingDetails: FinalBillingDetails;
}

// Response model that wraps the EnterpriseBillingSummaryModel
export interface EnterpriseBillingSummaryResponse {
  displayMessage: string;
  pagination: null;
  rstatus: string;
  rmsg: string;
  rcode: number;
  rdata: EnterpriseBillingSummaryModel;
}