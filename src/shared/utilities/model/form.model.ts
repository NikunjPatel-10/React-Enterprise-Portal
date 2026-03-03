// src/shared/utilities/model/form.model.ts

// Define all the validation types
import {LogicalOperator, TriggerEvent, ValidationRule} from "../../../core/utilities/enums/core.enum.ts";

export interface FieldValidation {
    type: ValidationRule.REQUIRED | ValidationRule.MIN_LENGTH | ValidationRule.MAX_LENGTH | ValidationRule.PATTERN | ValidationRule.MIN_VALUE | ValidationRule.MAX_VALUE | ValidationRule.CUSTOM_VALIDATOR | ValidationRule.FILESIZE | ValidationRule.FILETYPE| ValidationRule.UNIQUE_IN_REPEATING_SECTION;
    value: string;
    message: string;
}

// Define visibility conditions
export interface VisibilityCondition {
    fieldId: string;
    operator: string;
    value: any;
}

// Define complex expression structures for conditional display
export interface ConditionExpression {
    operator: LogicalOperator.AND | LogicalOperator.OR ;
    conditions: Array<VisibilityCondition | ConditionExpression>;
}

// Define editability conditions
export interface EditabilityCondition {
    type: string;
    conditions: any;
    defaultEditable: boolean;
}

// Form field layout options
export interface FieldLayout {
    columnCount: number;
    labelPosition: string;
}


export interface DynamicOptions {
    url: string;
    method: string;
    valueKey: string;
    labelKey: string;
}

// Updated form field to match the new schema

export interface FormField {
    id: string;
    name: string;
    label: string;
    type: string;
    defaultValue?: any;
    description?: string;
    hidden?: boolean;
    disabled?: boolean;
    placeholder?: string;
    inLineProcessId?: string;
    inLineProcessText?: string;
    validateOnlyIf?: string;
    isSystemField?: boolean;
    modifiableAttributes: [];
    formatter?: string;
    format?: string;
    dependsOn?: string | string[];
    readOnlyDisplay?: string;
    readOnlyTemplate?: string;
    helperText?: string;
    cssClass?: string;
    layout?: FieldLayout;
    validations?: FieldValidation[];
    dataSource?: {
        type: string,
        endpoint: string,
        method: string,
        searchParam?: string,
        minChars?: number | string,
        debounceMs?: number,
        dependsOn?: string | string[],
        bodyParams?: Record<string, any>,
        data?: Array<{
            value: string,
            label: string,
            description?: string
        }>,
        responseMapping?: {
            items?: any,
            value?: string,
            label?: string,
            description?: string
        }
    };
    visibility?: boolean;
    editability?: string;
    conditionalDisplay?: string;
    formula: string;
    min?: number;
    max?: number;
    step?: number;

    // Additional field-specific properties
    [key: string]: any;
}

// Updated section interface
export interface FormSection {
    id: string;
    title: string;
    description?: string;
    order: number | string;
    layout?: {
        columnCount: string;
        cssClass?: string;
        collapsible?: string;
        defaultCollapsed?: string;
    };
    fields: FormField[];
}

// Step definition
export interface Step {
    id: string;
    title: string;
    icon: string;
    description?: string;
    order: number | string;
    sectionId?: string | string[];
}

// Layout options
export interface LayoutOption {
    type: string;
    steps: Step[];
}

// Schema layout
export interface SchemaLayout {
    columnCount?: number;
    cssClass?: string;
    layoutOptions?: LayoutOption[];
    defaultView: string
}

// Updated form schema
export interface FormSchema {
    formTitle: string;
    formDescription?: string;
    submitButtonText?: string;
    layout: SchemaLayout;
    sections: FormSection[];
}

// Form state remains similar
export interface FormState {
    formData: Record<string, any>;
    errors: Record<string, string>;
    touched: Record<string, boolean>;
    currentStep: string;
    currentStepIndex: number;
    isSubmitting: boolean;
    isValid: boolean;
}


export interface InlineProcessState {
    field: FormField | null;
    value: string;
    triggerType: (TriggerEvent.ON_BLUR | TriggerEvent.ON_CLICK | TriggerEvent.ON_CHANGE) | '';
    failedReason:string;
}