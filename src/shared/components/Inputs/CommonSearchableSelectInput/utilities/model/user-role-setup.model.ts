// ==================== TYPES ====================
export type SelectVariant = 'standard' | 'pills' | 'avatar-list' | 'branch-list' | 'employee' | 'customer' | 'vendor';

export type OptionVariant =
    | 'rich'
    | 'name-only'
    | 'detailed'
    | 'branch'
    | 'system-user'
    | 'employee'
    | 'customer'
    | 'vendor'
    | 'department'
    | 'designation'


export type SelectBehavior =
    | 'single-select'
    | 'single-select-search'
    | 'multi-select'
    | 'multi-select-search';

export interface SelectItem {
    [key: string]: any;
}

export interface CommonSearchableSelectProps {
    // Data
    items: SelectItem[];
    value: string | string[];

    // Behavior Configuration
    behavior: SelectBehavior;

    // Configuration
    variant?: SelectVariant;
    optionVariant?: OptionVariant;
    labelKey?: string;

    // UI Configuration
    label?: string;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    showCheckbox?: boolean;
    showClearButton?: boolean;
    errorMessage?: string;

    // Callbacks
    onChange: (value: any) => void;
    onSearchChange?: (value: string) => void;

    // Infinite Scroll
    onLoadMore?: () => void;
    hasMore?: boolean;
}


