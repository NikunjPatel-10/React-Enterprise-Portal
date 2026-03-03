
// Define interfaces for module data
export interface SubModule {
    subModuleId: string;
    subModuleName: string;
    subModuleDescription: string;
    price: number;
    // Add selected property for UI state
    selected?: boolean;
}

export interface Module {
    moduleId: number;
    moduleName: string;
    isDefault: boolean;
    moduleDescription: string;
    totalPrice: number;
    subModules: SubModule[];
}

export interface DefaultModuleResponseModel {
    displayMessage: string;
    pagination: null;
    rcode: number;
    rdata: Module[];
    rmsg: string;
    rstatus: string;
}
export interface ModuleSelection {
    moduleId: number;
    subModuleIds: number[];
}
