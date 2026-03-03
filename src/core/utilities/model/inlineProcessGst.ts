// models/GstVerificationResponse.ts

/**
 * Interface for GST verification business activity
 * Represents the nature of business activities associated with a GST number
 */
export type BusinessActivity =
    | 'Retail Business'
    | 'Import'
    | 'Warehouse / Depot'
    | 'Wholesale Business'
    | 'Export'
    | 'Leasing Business'
    | string; // Allow for other activity types

/**
 * Interface for GST verification data
 * Contains business details returned from GST verification
 */
export interface GstVerificationData {
    id: string;
    requestType: string;
    subjectIdentificationText: string;
    city: string;
    state: string;
    country: string;
    pinCode: string;
    businessLegalName: string;
    verificationStatus: string;
    registeredAddress: string;
    isSez: string;
    gstStatus: string;
    natureOfBusinessActivity: BusinessActivity[];
}

/**
 * Interface for GST verification API response
 * The complete response structure returned from the GST verification endpoint
 */
export interface GstVerificationResponse {
    displayMessage: string;
    pagination: null;
    rstatus: string;
    rmsg: string;
    rcode: number;
    rdata: GstVerificationData;
}