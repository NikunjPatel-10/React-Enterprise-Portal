// models/BillingEstimationResponse.ts

export interface BillingEstimationResponse {
    displayMessage: string;
    pagination: any; // You can refine this if pagination is expected to be an object
    rdata: BillingEstimationData;
    rstatus: string;
    rcode: number;
    rmsg: string;
}

export interface BillingEstimationData {
    enterpriseId: string;
    totalModules: number;
    billingDetails: BillingDetail[];
}

export interface BillingDetail {
    subscriptionType: 'Yearly' | 'Monthly' | 'Quarterly' | string;
    totalPrice: number;
    gst: number;
    cgst: number;
    sgst: number;
    igst: number;
    totalSubCost: number;
    otherCharges: number;
    perAdditionalBranch: number;
    costPerUser: number;
    totalAdditionalBranchCharge: number;
    features: Feature[];
}

export interface Feature {
    feature: string;
    value: string;
}
