// OTPVerificationResponse.ts

interface ResponseData {
    token: string;
    tokenValidTill: string;
}

export interface OTPVerificationResponse {
    displayMessage: string;
    pagination: null;
    rdata: any;
    rstatus: string;
    rcode: number;
    rmsg: string;
}