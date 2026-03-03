// ✅ Workflow statuses
export enum WorkflowStatus {
    DRAFT = "DRAFT",
    PENDING_FOR_APPROVAL = "PENDING_FOR_APPROVAL",
    LOOKING_FOR_MORE = "LOOKING_FOR_MORE",
    CANCEL = "CANCEL",
    CANCELLED = "CANCELLED",
    REJECT = "REJECT",
    REJECTED = "REJECTED",
    ACTIVE = "ACTIVE",
    INACTIVE = "INACTIVE",
    APPROVE = "APPROVE",
    APPROVED = "APPROVED",
    PROGRESS = "progress",
    DONE = "done",
    FAILED = "failed",
}

// ✅ Workflow status display text
export enum WorkflowStatusText {
    DRAFT = "Draft",
    PENDING_FOR_APPROVAL = "Pending For Approval",
    LOOKING_FOR_MORE = "Looking For More",
    CANCEL = "Cancel",
    CANCELLED = "Cancelled",
    REJECT = "Reject",
    REJECTED = "Rejected",
    APPROVE = "Approve",
    APPROVED = "Approved",
    YES = "Yes",
    BACK = "Back",
    ACTIVE = "Active",
    INACTIVE = "In Active",
}

// ✅ Entity JSON keys
export enum EntityJsonKey {
    BRANCH_JSON = "BRANCH_JSON",
    CUSTOMER_JSON = "CUSTOMER_JSON",
    VENDOR_JSON = "VENDOR_JSON",
    EMPLOYEE_JSON = "EMPLOYEE_JSON",
}

// ✅ Entity draft/approved states
export enum EntityState {
    BRANCH_DRAFT = "BRANCH_DRAFT",
    BRANCH_APPROVED = "BRANCH_APPROVED",
    CUSTOMER_DRAFT = "CUSTOMER_DRAFT",
    CUSTOMER_APPROVED = "CUSTOMER_APPROVED",
    VENDOR_DRAFT = "VENDOR_DRAFT",
    VENDOR_APPROVED = "VENDOR_APPROVED",
    EMPLOYEE_DASHBOARD = "EMPLOYEE_DASHBOARD",
    EMPLOYEE_DRAFT = "EMPLOYEE_DRAFT",
    EMPLOYEE_APPROVED = "EMPLOYEE_APPROVED",
    BOOK_SETTING = 'BOOK_SETTING',
PRODUCT_APPROVED = "PRODUCT_APPROVED",
    PRODUCT_DRAFT = "PRODUCT_DRAFT",
    INVOICE_APPROVED = "INVOICE_APPROVED",

    JOURNAL_DRAFT = "JOURNAL_DRAFT",
    JOURNAL_APPROVED = "JOURNAL_APPROVED",
    LEDGER_ACCOUNT = "LEDGER_ACCOUNT",
    TENENT_USER ='TENENT_USER'
}

// ✅ Entity types
export enum EntityType {
    BRANCH_ENTITY_TYPE = "branch",
    CUSTOMER_ENTITY_TYPE = "customer",
    VENDOR_ENTITY_TYPE = "vendor",
    EMPLOYEE_ENTITY_TYPE = "employee",
    BOOK_SETTING_ENTITY_TYPE = "book-settings",
    PRODUCT_ENTITY_TYPE = "product",
    INVOICE_ENTITY_TYPE = "invoice",
    JOURNAL_ENTITY_TYPE = 'journal'
}

// ✅ Default layout types
export enum LayoutType {
    DEFAULT_LAYOUT_STEPPER = "stepper",
    DEFAULT_LAYOUT_LIST = "list",
    GRID = "grid",
    TABLE_LIST_VIEW = "list",
    HORIZONTAL = "horizontal",
    VERTICAL = "vertical",
    VERTICAL_LABEL = "Vertical",
    HORIZONTAL_LABEL = "Horizontal",
}

// ✅ Trial status
export enum TrialStatus {
    TRIAL_ACTIVATION_PENDING = "TRIAL_ACTIVATION_PENDING",
}

// ✅ Validation rules
export enum ValidationRule {
    REQUIRED = "required",
    MIN_LENGTH = "minLength",
    MAX_LENGTH = "maxLength",
    PATTERN = "pattern",
    MIN_VALUE = "minValue",
    MAX_VALUE = "maxValue",
    CUSTOM_VALIDATOR = "customValidator",
    FILESIZE = "fileSize",
    FILETYPE = "fileType",
    UNIQUE_IN_REPEATING_SECTION = "uniqueInRepeatingSection",
}

// ✅ Logical operators
export enum LogicalOperator {
    AND = "AND",
    OR = "OR",
}

// ✅ Trigger events
export enum TriggerEvent {
    ON_BLUR = "ON_BLUR",
    ON_CHANGE = "ON_CHANGE",
    ON_CLICK = "ON_CLICK",
}

// ✅ User roles
export enum UserRole {
    EDITOR = "EDITOR",
    OWNER = "OWNER",
}

// ✅ Common flags
export enum CommonFlag {
    YES = "YES",
    NO = "NO",
    DASHBOARD = "Dashboard",
}

// ✅ Sorting order
export enum SortOrder {
    ASC = "ASC",
    DESC = "DESC",
}

// ✅ UI Labels
export enum UiLabel {
    CLOSE = "Close",
    BACK = "Back",
    NOTES = "Notes",
    DOCUMENTS = "Documents",
    STATUS = "Status",
}

// ✅ Navigation actions
export enum NavigationAction {
    NEXT = "NEXT",
    PREVIOUS = "PREVIOUS",
    SAVE_DRAFT = "SAVE_DRAFT",
    SUBMIT = "SUBMIT",
}

export enum FormActionType {
    UPDATE_FIELD = "UPDATE_FIELD",
    UPDATE_MULTIPLE_FIELDS = "UPDATE_MULTIPLE_FIELDS",
    SET_ERROR = "SET_ERROR",
    CLEAR_ERROR = "CLEAR_ERROR",
    CLEAR_FIELD = "CLEAR_FIELD",
    TOUCH_FIELD = "TOUCH_FIELD",
    SET_STEP = "SET_STEP",
    SUBMIT_START = "SUBMIT_START",
    SUBMIT_SUCCESS = "SUBMIT_SUCCESS",
    SUBMIT_FAILURE = "SUBMIT_FAILURE",
    RESET_FORM = "RESET_FORM",
    CLEAR_CURRENT_STEP_FIELDS = "CLEAR_CURRENT_STEP_FIELDS",
    SET_STEP_INDEX = "SET_STEP_INDEX",
}

export enum InlineProcessActionType {
    INLINE_PROCESS_EXECUTE = "INLINE_PROCESS_EXECUTE",
    INLINE_PROCESS_FAILED = "INLINE_PROCESS_FAILED",
    INLINE_PROCESS_SUCCESS = "INLINE_PROCESS_SUCCESS",
}

export enum ApiStatusPassOnSubmitDraft {
    DRAFT = "DRAFT",
    SUBMIT = "SUBMIT",
}

export enum FieldTypes {
    REPEATING_SECTION = "REPEATING_SECTION",
    ATTACHMENT = "ATTACHMENT",
    FILE_UPLOAD = "FILE_UPLOAD",
    IMAGE_UPLOAD = "IMAGE_UPLOAD",
    FILE = "FILE",
    MULTI_SELECT_SEARCH = "MULTI_SELECT_SEARCH",
    MULTISELECT = "MULTISELECT",
    DATE_RANGE_PICKER = "DATE_RANGE_PICKER",
    TEXT ="TEXT",
    NUMBER ="NUMBER",
    EMAIL = "EMAIL",
    SELECT="SELECT",
    SELECT_SEARCH="SELECT_SEARCH",
    RADIO="RADIO",
    CHECKBOX="CHECKBOX",
    CURRENCY="CURRENCY",
    DATE ="DATE",
    TEXTAREA="TEXTAREA",
    PASSWORD ="PASSWORD",
    TIME="TIME",
    TIMERANGE ="TIMERANGE",
    RANGE ="RANGE",
    URL="URL",
    TEL="TEL",
    CHECKBOXGROUP="CHECKBOXGROUP",
    RADIOGROUP="RADIOGROUP",
    BRANCH="BRANCH",
    CUSTOMER="CUSTOMER",
    VENDOR="VENDOR",
    EMPLOYEE="EMPLOYEE",
    DEPARTMENT="DEPARTMENT",
    DESIGNATION ="DESIGNATION",
    USER="USER",
}


export enum FileStatus {
    UPLOADED = "UPLOADED",
}

export enum WindowsEventType {
    POPSTATE = "popstate",
    ESCAPE = "Escape",
    KEYDOWN = "keydown",
    BACKSPACE = "Backspace",
    ENTER = "Enter",
    HIDDEN = "hidden",
}

export enum SubmitFormAction  {
    APPROVED_ID = "approvedId",
    DRAFT_ID = "draftId",
    ACTION = "action",
}

export enum SourceType {
    FORGOT_PASSWORD = "forgot-password",
    SIGNUP = "signup",
    OTHER = "other",
}


export enum FieldTypeExtension {
    PDF = "pdf",
    JPG = "jpg",
    JPEG = "jpeg",
    PNG = "png",
    XLS = "xls",
    XLSX = "xlsx",
    GIF = "gif",
    WEBP = "webp",
    SVG = "svg",
}


export enum DataSourceType {
    KEY_VALUE = "KEY_VALUE",
    STATIC = "STATIC",
    API = "API",
    GET = "GET",
    POST = "POST",
}

export enum NotesDocText {
    NOTES = 'Notes',
    DOCUMENTS = 'Documents'
}

export enum BookTypes {
    SALES_JOB_INVOICE =  "SALES_JOB_INVOICE",
    PURCHASE_JOB_INVOICE = "PURCHASE_JOB_INVOICE",
    SALES_INVOICE =  "SALES_INVOICE",
    PURCHASE_INVOICE =  "PURCHASE_INVOICE",
    SALES_RETURN = "SALES_RETURN",
    PURCHASE_RETURN =   "PURCHASE_RETURN",
    DEBIT_NOTE =  "DEBIT_NOTE",
    CREDIT_NOTE =   "CREDIT_NOTE"
}

export enum PaymentTypes {
    CASH = "CASH",
    PARTY = "PARTY",
    BANK = "BANK",
}

export enum InvoiceModeType {
    YEARLY = "YEARLY",
    MONTHLY = "MONTHLY",
    DAILY = "DAILY",
}

export enum RateSourceType {
    MASTER = "MASTER",
    LAST_TRANSACTION = "LAST_TRANSACTION",
    GROUP_SETUP = "GROUP_SETUP",
}

export enum LotSettingType {
    GROUP = "GROUP",
    SINGLE = "SINGLE",
    NO_LOT = "NO_LOT",
    NO_LOT_Text = "NO LOT",
}

export enum RateType {
    WHOLESALE = "WHOLESALE",
    RETAIL = "RETAIL",
}

export enum BalanceType {
    DEBIT = "DEBIT",
    CREDIT = "CREDIT",
}

export enum TabName {
    CUSTOMER_LIST = "Customer List",
    Vendor_LIST = "Vendor List",
    EMPLOYEE_LIST = "Employee List",
    Jv_LIST = "Jv List",
    BRANCH_LIST = "Branch List",
    InvoiceList = "Invoice List",
    BOOK_SETTING_LIST = "Book Settings List",
    SYSTEM_USER_LIST = "System Users List",
    LEDGER_LIST = "Ledger List",
    PRODUCT_LIST = "Product List",
    BRANCH_SCREEN_CONFIG = "Branch Screen Configuration",
    CUSTOMER_SCREEN_CONFIG = "Customer Screen Configuration",
    EMPLOYEE_SCREEN_CONFIG = "Employee Screen Configuration",
    VENDOR_SCREEN_CONFIG = "Vendor Screen Configuration",
    EDIT_BRANCH = "Edit Branch",
    EDIT_PRODUCT = "Edit Product",
    EDIT_BOOK = "Edit Book Settings",
    EDIT_SYSTEM_USER = "Edit System User",
    EDIT_LEDGER = "Edit Ledger",
    EDIT_CUSTOMER = "Edit Customer",
    EDIT_EMPLOYEE = "Edit Employee",
    EDIT_JV = "Edit Jv",
    EDIT_VENDOR = "Edit Vendor",
    DASHBOARD = "Dashboard",
    CUSTOMER_BREADCRUMB_LIST = "List",
    BRANCH_BREADCRUMB_LIST = "List",
    EMPLOYEE_BREADCRUMB_LIST = "List",
    Jv_BREADCRUMB_LIST = "List",
    VENDOR_BREADCRUMB_LIST = "List",
    SYSTEM_USER_BREADCRUMB_LIST = "List",
    PRODUCT_BREADCRUMB_LIST = "List",
    LEDGER_BREADCRUMB_LIST = "List",
    BOOK_SETTING_BREADCRUMB_LIST = "List",
    INVOICE_BREADCRUMB_LIST = "List",
    INVOICE_DASHBOARD = "Invoice",
    INVOICE_LIST = "Invoice List",
    EDIT_INVOICE = "Edit Invoice"

}