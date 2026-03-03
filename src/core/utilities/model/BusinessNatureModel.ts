// BusinessNatureModel.tsx

// Interface for the individual business nature item
export interface BusinessNature {
    id: number;
    name: string;
}

// Interface for the complete response from the API
export interface BusinessNatureResponse {
    displayMessage: string;
    pagination: null | any; // You can define a Pagination interface if needed
    rdata: BusinessNature[];
    rstatus: string;
    rcode: number;
    rmsg: string;
}