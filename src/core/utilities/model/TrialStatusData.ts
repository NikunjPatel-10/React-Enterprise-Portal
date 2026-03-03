// TrialStatusData.ts
export interface TrialStatusData {
    startDate: string;
    endDate: string;
    trialStatus: string;
}

export interface TrialStatusResponse {
    displayMessage: string;
    pagination: null | any; // Could be more specific if you know the pagination structure
    rstatus: string;
    rcode: number;
    rmsg: string;
    rdata: TrialStatusData;
}