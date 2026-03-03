export interface BookFlowResponse {
    displayMessage: string;
    pagination: any | null;
    trackerId: string | null;
    subTrackerId: string | null;
    rdata: BookFlow[];
    rstatus: string;
    rmsg: string;
    rcode: number;
}

export interface BookFlow {
    bookFlowId: string;
    bookTypeMasterId: string;
    bookTypeGroupName: string;
    stepCode: string;
    stepName: string;
    stepOrder: number;
    isQcApplicable: boolean;
    isQcAllowed: boolean;
    isActive: boolean;
    isRequired: boolean;
}
export class BookFlow {
    constructor(
        public bookFlowId: string,
        public bookTypeMasterId: string,
        public bookTypeGroupName: string,
        public stepCode: string,
        public stepName: string,
        public stepOrder: number,
        public isQcApplicable: boolean,
        public isQcAllowed: boolean,
        public isActive: boolean | false,
        public isRequired: boolean | false,
    ) {}
}

export class BookFlowResponse {
    constructor(
        public displayMessage: string,
        public pagination: any | null,
        public trackerId: string | null,
        public subTrackerId: string | null,
        public rdata: BookFlow[],
        public rstatus: string,
        public rmsg: string,
        public rcode: number
    ) {}
}
