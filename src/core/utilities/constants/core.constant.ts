

// Utility: Simple hash function for string → number
import {DataSourceType, FieldTypes, WorkflowStatus, WorkflowStatusText} from "../enums/core.enum.ts";
import {COLORS} from "./colors.tsx";
import {STRINGS} from "./strings.tsx";

function stringToHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return hash;
}

// Convert hash → pastel HSL color
function hashToLightColor(hash: number): string {
    const h = Math.abs(hash) % 360;          // Hue: 0–359
    const s = 60 + (Math.abs(hash) % 20);    // Saturation: 60–80%
    const l = 70 + (Math.abs(hash) % 10);    // Lightness: 70–80%
    return `hsl(${h}, ${s}%, ${l}%)`;
}

// Get initials from a name
export const getInitials = (name: string): string => {
    return name
        .split(" ")
        .map(word => word.charAt(0).toUpperCase())
        .join("")
        .slice(0, 2); // limit to 2 initials
}

// Main: Generate 3 light colors from name hash
export const getNameColors = (name: string): string[] =>{
    const baseHash = stringToHash(name);
    return [
        hashToLightColor(baseHash),
        hashToLightColor(baseHash * 31),
        hashToLightColor(baseHash * 131)
    ];
}

// Pick 1 consistent light color for the name
export const getNameColor = (name: string): string =>{
    const colors = getNameColors(name.toUpperCase());
    const index = Math.abs(stringToHash(name.toUpperCase())) % colors.length;
    return colors[index];
}

export  function formatAmount(amount: number): string {
    // Format number with Indian commas and 2 decimal places
    const formattedNumber = amount.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

    // Return with ₹ symbol and "Cr." suffix
    return `₹ ${formattedNumber}`;
}


export const statusOptions = [
    {
        value: WorkflowStatus.APPROVED,
        label: WorkflowStatusText.APPROVE,
    },
    {
        value: WorkflowStatus.DRAFT,
        label: WorkflowStatusText.DRAFT,
    },
    {
        value: WorkflowStatus.PENDING_FOR_APPROVAL,
        label: WorkflowStatusText.PENDING_FOR_APPROVAL,
    },
    {
        value: WorkflowStatus.LOOKING_FOR_MORE,
        label: WorkflowStatusText.LOOKING_FOR_MORE,
    },
    {
        value: WorkflowStatus.REJECTED,
        label: WorkflowStatusText.REJECT,
    },
    {
        value: WorkflowStatus.CANCELLED,
        label: WorkflowStatusText.CANCEL,
    },
];


export const selectStatusOptionsForFilter = [
    {
        value: WorkflowStatus.APPROVED,
        label: WorkflowStatusText.APPROVED,
        description: STRINGS.CUSTOMER_APPROVE_TO_SYSTEM,
        color: COLORS.APPROVED_BG,
        textColor: COLORS.APPROVED_TEXT
    },
    {
        value: WorkflowStatus.DRAFT,
        label: WorkflowStatusText.DRAFT,
        description: STRINGS.CUSTOMER_ADDED_DRAFT,
        color: COLORS.DRAFT_BG,
        textColor: COLORS.DRAFT_TEXT
    },
    {
        value: WorkflowStatus.PENDING_FOR_APPROVAL,
        label: WorkflowStatusText.PENDING_FOR_APPROVAL,
        description: STRINGS.CUSTOMER_ADDED_AND_PENDING_FOR_APPROVAL,
        color: COLORS.DRAFT_BG,
        textColor: COLORS.DRAFT_TEXT
    },
    {
        value: WorkflowStatus.LOOKING_FOR_MORE,
        label: WorkflowStatusText.LOOKING_FOR_MORE,
        description: STRINGS.NEED_MORE_INFO,
        color: COLORS.LOOKING_FOR_MORE_BG,
        textColor: COLORS.LOOKING_FOR_MORE_TEXT
    },
    {
        value: WorkflowStatus.REJECTED,
        label: WorkflowStatusText.REJECTED,
        description: STRINGS.CUSTOMER_REJECTED_FROM_SYSTEM,
        color: COLORS.REJECT_BG,
        textColor: COLORS.REJECT_TEXT
    },
    {
        value: WorkflowStatus.CANCELLED,
        label: WorkflowStatusText.CANCELLED,
        description: STRINGS.CUSTOMER_CANCELLED_FROM_SYSTEM,
        color: COLORS.REJECT_BG,
        textColor: COLORS.REJECT_TEXT
    },
];

// dynamic form field types


// Field types list
export const FIELD_TYPES = [
    FieldTypes.TEXT,
    FieldTypes.NUMBER,
    FieldTypes.EMAIL,
    FieldTypes.SELECT,
    FieldTypes.MULTISELECT,
    FieldTypes.SELECT_SEARCH,
    FieldTypes.MULTI_SELECT_SEARCH,
    FieldTypes.RADIO,
    FieldTypes.CHECKBOX,
    FieldTypes.CURRENCY,
    FieldTypes.DATE,
    FieldTypes.TEXTAREA,
    FieldTypes.FILE,
    FieldTypes.ATTACHMENT,
    FieldTypes.PASSWORD,
    FieldTypes.TIME,
    FieldTypes.TIMERANGE,
    FieldTypes.RANGE,
    FieldTypes.URL,
    FieldTypes.DATE_RANGE_PICKER,
    FieldTypes.BRANCH,
    FieldTypes.CUSTOMER,
    FieldTypes.VENDOR,
    FieldTypes.EMPLOYEE,
    FieldTypes.DEPARTMENT,
    FieldTypes.DESIGNATION,
    FieldTypes.USER,
];

export const OPTION_BASED_TYPES = [
    FieldTypes.SELECT,
    FieldTypes.MULTISELECT,
    FieldTypes.SELECT_SEARCH,
    FieldTypes.MULTI_SELECT_SEARCH,
    FieldTypes.RADIO,
    FieldTypes.CHECKBOX,
];



// Predefined data sources configuration
export const PREDEFINED_DATA_SOURCES = [
    {
        name: "Branch",
        dataSource: {
            type: DataSourceType.API,
            endpoint: "/enterprise/branch/get-all-branch",
            method: "GET",
            dependsOn: [],
            debounceMs: 300,
            minChars: 0,
            bodyParams: "",
            responseMapping: {
                items: ["rdata"],
                value: "displayValue",
                label: "displayName",
                description: "branchDescription",
            },
            data: [],
        },
    },
    {
        name: "Designation",
        dataSource: {
            type: DataSourceType.API,
            endpoint: "/enterprise/designation/ddl",
            method: "GET",
            dependsOn: [],
            debounceMs: 300,
            minChars: 0,
            bodyParams: "",
            responseMapping: {
                items: ["rdata"],
                value: "id",
                label: "name",
                description: "designationDescription",
            },
            data: [],
        },
    },
    {
        name: "Department",
        dataSource: {
            type: DataSourceType.API,
            endpoint: "/enterprise/department/ddl",
            method: "GET",
            dependsOn: [],
            debounceMs: 300,
            minChars: 0,
            bodyParams: "",
            responseMapping: {
                items: ["rdata"], // Specify the path to the items array
                value: "id",
                label: "title",
                description: "departmentDescription",
            },
            data: [],
        },
    },
];

// Mapping of field types to allowed properties
export const FIELD_TYPE_PROPERTIES: Record<string, string[]> = {
    BASE: [
        "id",
        "name",
        "label",
        "type",
        "defaultValue",
        "description",
        "inLineProcessText",
        "inLineProcessId",
        "inlineProcessTrigger",
        "validateOnlyIf",
        "modifiableAttributes",
        "isSystemField",
        "hidden",
        "placeholder",
        "helperText",
        "dependsOn",
        "cssClass",
        "layout",
        "validations",
        "visibility",
        "editability",
        "conditionalDisplay",
        "formula",
    ],
    FILE: ["maxNumberOfFiles"],
    ATTACHMENT: ["maxNumberOfFiles"],
    SELECT: [
        "selectAll",
        "allowCreate",
        "createLabel",
        "displayFields",
        "maxSelections",
        "dataSource",
    ],
    TEXT: ["min", "max", "step", "disabled", "readOnlyDisplay", "formatter"],
    URL: [],
    TEXTAREA: [],
    TEL: [],
    EMAIL: [],
    NUMBER: [],
    RADIO: ["options"],
    CHECKBOX: ["options", "checkedValue", "uncheckedValue"],
    MULTISELECT: [
        "selectAll",
        "allowCreate",
        "createLabel",
        "displayFields",
        "maxSelections",
        "dataSource",
    ],
    SELECT_SEARCH: [
        "selectAll",
        "allowCreate",
        "createLabel",
        "displayFields",
        "maxSelections",
        "dataSource",
    ],
    MULTI_SELECT_SEARCH: [
        "selectAll",
        "allowCreate",
        "createLabel",
        "displayFields",
        "maxSelections",
        "dataSource",
    ],
    CURRENCY: ["currencyCode", "min", "max", "step", "formatter"],
    DATE: ["minDate", "maxDate", "format"],
    PASSWORD: ["minLength", "maxLength", "showStrengthIndicator"],
    TIME: ["minTime", "maxTime", "step", "format"],
    TIMERANGE: [
        "minTime",
        "maxTime",
        "step",
        "format",
        "defaultStartTime",
        "defaultEndTime",
    ],
    RANGE: ["min", "max", "step", "defaultMinValue", "defaultMaxValue"],
    DATE_RANGE_PICKER: [
        "minDate",
        "maxDate",
        "format",
        "defaultStartDate",
        "defaultEndDate",
    ],
};

// Define allowed properties for RADIO and CHECKBOX fields
export const RADIO_CHECKBOX_ALLOWED_PROPERTIES = [
    "id",
    "name",
    "label",
    "type",
    "description",
    "layout",
    "dependsOn",
    "helperText",
    "cssClass",
    "options",
    "defaultValue",
    "validations",
    "visibility",
    "editability",
    "conditionalDisplay",
    "formula",
    "inLineProcessText",
    "inLineProcessId",
    "validateOnlyIf",
    "inlineProcessTrigger",
    "modifiableAttributes",
    "isSystemField",
];


export const Active_InActive_Status_Options = [
    {
      value: "active",
      label: "Active",
    },
    {
      value: "inActive",
      label: "In Active",
    },
  ];

export const statusOptionForApi = [
    { label: "Active", value: "true" },
    { label: "In Active", value: "false" },
];

export const setYesNoOption = [
    { label: "Yes", value: "true" },
    { label: "No", value: "false" },
];

  export const accountTypes = [
    { value: 'RECEIVABLE', label: 'Receivable' },
    { value: 'PAYABLE', label: 'Payable' },
    { value: 'RECEIVABLE_AND_PAYABLE', label: 'Receivable and Payable' },
    { value: 'ASSET', label: 'Asset' },
    { value: 'LIABILITY', label: 'Liability' },
    { value: 'INCOME', label: 'Income' },
    { value: 'EXPENSE', label: 'Expense' },
    { value: 'EQUITY', label: 'Equity' },
  ];

 
