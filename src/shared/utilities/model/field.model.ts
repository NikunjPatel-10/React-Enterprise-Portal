export interface BaseField {
    id: string;
    name: string;
    label: string;
    type: string;
    hidden: string;
    defaultValue: string;
    inLineProcessText: string;
    inLineProcessId: string;
    isSystemField: boolean,
    modifiableAttributes: [],
    description: string;
    placeholder: string;
    helperText: string[] | string;
    dependsOn: string[] | string;
    cssClass: string;
    layout: {
        columnCount: string;
        labelPosition: "top";
        alignment?: string; // Added for RADIO
    };
    validations: Validation[];
    visibility: boolean | string;
    editability: string[] | string;
    validateOnlyIf: string[] | string;
    inlineProcessTrigger: string[] | string;
    conditionalDisplay: string[] | string;
    formula: string
}

// Validation  export 
export interface Validation {
    type: string;
    value: string | string[] | boolean;
    message: string;
}

// Type-specific interfaces
export interface FileField extends BaseField {
    type: "FILE";
    accept?: string;
    multiple?: boolean;
}
export interface AttachmentField extends BaseField {
    type: "ATTACHMENT";
    accept?: string;
    multiple: false;
}

export interface SelectFieldDataSource {
    type: "STATIC" | "API" | "KEY_VALUE";
    dependsOn: string[];
    data?: {
        value: string;
        label: string;
        description: string;
    }[];
    endpoint?: string;
    method?: string;
    searchParam?: string;
    minChars?: string;
    debounceMs?: number;
    responseMapping?: {
        items: string | null;
        value: string;
        label: string;
        description: string;
    };
    key?: string; // Only present when type is KEY_VALUE
}

export interface SelectField extends BaseField {
    type: "SELECT";
    selectAll?: string;
    allowCreate?: string;
    createLabel?: string;
    displayFields?: string[];
    maxSelections?: string;
    dataSource: SelectFieldDataSource;
}

export interface TextField extends BaseField {
    type: "TEXT";
    min?: string;
    max?: string;
    step?: string;
    formatter?: string;
}

export interface UrlField extends BaseField {
    type: "URL";
}

export interface TextareaField extends BaseField {
    type: "TEXTAREA";
}

export interface TelField extends BaseField {
    type: "TEL";
}

export interface EmailField extends BaseField {
    type: "EMAIL";
}

export interface NumberField extends BaseField {
    type: "NUMBER";
    min?: string;
    max?: string;
    step?: string;
}

export interface RadioField extends BaseField {
    type: "RADIO";
    options: {
        value: string;
        label: string;
        description: string;
        icon: string;
    }[];
}

export interface MultiselectField extends BaseField {
    type: "MULTISELECT";
    selectAll?: string;
    allowCreate?: string;
    createLabel?: string;
    displayFields?: string[];
    maxSelections?: string;
    dataSource: SelectFieldDataSource;
}

export interface SearchableSelectField extends BaseField {
    type: "SELECT_SEARCH";
    selectAll?: string;
    allowCreate?: string;
    createLabel?: string;
    displayFields?: string[];
    maxSelections?: string;
    dataSource: SelectFieldDataSource;
}

export interface SearchableMultiselectField extends BaseField {
    type: "MULTI_SELECT_SEARCH";
    selectAll?: string;
    allowCreate?: string;
    createLabel?: string;
    displayFields?: string[];
    maxSelections?: string;
    dataSource: SelectFieldDataSource;
}

export interface CheckboxField extends BaseField {
    type: "CHECKBOX";
}

export interface CheckboxGroupField extends BaseField {
    type: "CHECKBOXGROUP";
    options: {
        value: string;
        label: string;
        description?: string;
    }[];
    maxSelections?: string;
}

export interface RadioGroupField extends BaseField {
    type: "RADIOGROUP";
    options: {
        value: string;
        label: string;
        description?: string;
    }[];
}

export interface CurrencyField extends BaseField {
    type: "CURRENCY";
    currencyCode?: string;
    min?: string;
    max?: string;
    step?: string;
    formatter?: string;
}

export interface DateField extends BaseField {
    type: "DATE";
    minDate?: string;
    maxDate?: string;
    format?: string;
}

export interface PasswordField extends BaseField {
    type: "PASSWORD";
    minLength?: string;
    maxLength?: string;
    showStrengthIndicator?: boolean;
}

export interface TimeField extends BaseField {
    type: "TIME";
    minTime?: string;
    maxTime?: string;
    step?: string;
    format?: string;
}

export interface TimeRangeField extends BaseField {
    type: "TIMERANGE";
    minTime?: string;
    maxTime?: string;
    step?: string;
    format?: string;
    defaultStartTime?: string;
    defaultEndTime?: string;
}

export interface RangeField extends BaseField {
    type: "RANGE";
    min?: string;
    max?: string;
    step?: string;
    defaultMinValue?: string;
    defaultMaxValue?: string;
}

export interface HiddenField extends BaseField {
    type: "HIDDEN";
}

export interface DateRangeField extends BaseField {
    type: "DATE_RANGE_PICKER";
    minDate?: string;
    maxDate?: string;
    format?: string;
    defaultStartDate?: string;
    defaultEndDate?: string;
}
