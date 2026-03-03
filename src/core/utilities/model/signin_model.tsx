
export interface SignInResponseModel {
    displayMessage: string;
    pagination:     null;
    rcode:          number;
    rdata:          SignInResponseRdata;
    rmsg:           string;
    rstatus:        string;
}

export interface SignInResponseRdata {
    grantToken: string;
    refreshToken: string;
    isPasswordResetRequired: boolean;
    remainingAttempts: number;
}