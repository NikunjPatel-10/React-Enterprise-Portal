// src/context/FormContext.tsx
import React, {
    createContext,
    Dispatch,
    ReactNode,
    useCallback,
    useContext,
    useEffect,
    useReducer, useRef, useState,
} from "react";
import {
    ConditionExpression,
    FieldValidation,
    FormField,
    FormSchema,
    FormState,
    InlineProcessState,
    VisibilityCondition,
} from "../shared/utilities/model/form.model";
import {
    getDraftApiEndPoint,
    getSubmissionEndpoint,
    submitFormData,
} from "../shared/utilities/services/form-submission.service";
import {useLocation, useNavigate, useSearchParams} from "react-router-dom";
import {
    formData,
    processNestedObject,
} from "../pages/Customer-Form/utilities/constants/core.constant.ts";
import axiosInstance from "../utils/axios.ts";
import {
    ApiStatusPassOnSubmitDraft,
    EntityType,
    FieldTypes,
    FormActionType,
    InlineProcessActionType,
    TriggerEvent,
    ValidationRule,
    WindowsEventType,
} from "../core/utilities/enums/core.enum.ts";
import {STRINGS} from "../core/utilities/constants/strings.tsx";
import {ROUTES} from "../core/utilities/constants/routes.tsx";
import {unsavedChangesBypass} from "../shared/utilities/hooks/useUnsavedChanges.tsx";

interface FormContextProps {
    schema: FormSchema;
    state: FormState;
    updateField: (fieldId: string, value: any) => void;
    clearField: (fieldId: string) => void;
    validateField: (fieldId: string, newValue?: any) => void;
    validateCurrentStep: () => boolean;
    validateAllSteps: () => boolean;
    nextStep: () => void;
    prevStep: () => void;
    goToStep: (stepId: string) => void;
    submitForm: () => Promise<void>;
    saveDraftAllField: () => Promise<void>;
    saveDraft: () => Promise<void>;
    proceedToNextDraft: () => Promise<void>;
    resetForm: () => void;
    evaluateVisibility: (field: FormField) => boolean;
    evaluateJavaScriptExpression: (
        expression: string,
        dependencyValues: any
    ) => boolean;
    evaluateEditability: (field: FormField) => boolean;
    getCurrentStepFields: () => FormField[];
    clearFields: any;
    updateFormData: (newValues: Record<string, any>) => void;
    entityType?:
        | EntityType.CUSTOMER_ENTITY_TYPE
        | EntityType.VENDOR_ENTITY_TYPE
        | EntityType.BRANCH_ENTITY_TYPE
        | EntityType.EMPLOYEE_ENTITY_TYPE;
    dispatch?: Dispatch<FormAction>;
    dispatchInlineProcess?: Dispatch<InlineProcessAction>;
    inlineProcessState?: InlineProcessState;
    setInitiationInProgress: any;
    initiationInProgress: boolean;
     isFormSubmitted?: boolean;

}

const FormContext = createContext<FormContextProps | undefined>(undefined);

type FormAction =
    | { type: FormActionType.UPDATE_FIELD; fieldId: string; value: any }
    | { type: FormActionType.UPDATE_MULTIPLE_FIELDS; values: Record<string, any> }
    | { type: FormActionType.SET_ERROR; fieldId: string; error: string }
    | { type: FormActionType.CLEAR_ERROR; fieldId: string }
    | { type: FormActionType.CLEAR_FIELD; fieldId: string }
    | { type: FormActionType.TOUCH_FIELD; fieldId: string }
    | { type: FormActionType.SET_STEP; stepId: string }
    | { type: FormActionType.SUBMIT_START }
    | { type: FormActionType.SUBMIT_SUCCESS }
    | { type: FormActionType.SUBMIT_FAILURE; errors: Record<string, string> }
    | { type: FormActionType.RESET_FORM }
    | { type: FormActionType.CLEAR_CURRENT_STEP_FIELDS; schema: FormSchema }
    | { type: FormActionType.SET_STEP_INDEX; stepIndex: number };

type InlineProcessAction =
    | {
    type: InlineProcessActionType.INLINE_PROCESS_EXECUTE;
    field: FormField;
    value: string;
    triggerType:
        | TriggerEvent.ON_BLUR
        | TriggerEvent.ON_CHANGE
        | TriggerEvent.ON_CLICK;
}
    | {
    type: InlineProcessActionType.INLINE_PROCESS_FAILED;
    field: FormField;
    value: string;
    failedReason: string;
}
    | {
    type: InlineProcessActionType.INLINE_PROCESS_SUCCESS;
    field: FormField;
    value: string;
};

export const formReducer = (
    state: FormState,
    action: FormAction
): FormState => {
    let updatedState = null;
    switch (action.type) {
        case FormActionType.SET_STEP_INDEX:
            return {
                ...state,
                currentStepIndex: action.stepIndex,
            };
        case FormActionType.UPDATE_FIELD:
            updatedState = {
                ...state,
                    formData: {
                ...state.formData,
                        [action.fieldId]: action.value,
                },
                    touched: {
                    ...state.touched,
                            [action.fieldId]: true,
                    },
                }
            return updatedState;
        // Then add this case to your formReducer
        case FormActionType.UPDATE_MULTIPLE_FIELDS:
             updatedState = {
                ...state,
                formData: {
                    ...state.formData,
                    ...action.values, // <-- This line will throw unless you define `values` in the action type
                },
                touched: {
                    ...state.touched,
                    ...Object.keys(action.values).reduce((acc, fieldId) => {
                        acc[fieldId] = true;
                        return acc;
                    }, {} as Record<string, boolean>),
                },
            }
            return updatedState;
        case FormActionType.SET_ERROR:
            return {
                ...state,
                errors: {
                    ...state.errors,
                    [action.fieldId]: action.error,
                },

                isValid: Object.values({
                    ...state.errors,
                    [action.fieldId]: action.error,
                }).every((error) => !error),
            };

        case FormActionType.CLEAR_ERROR: {
            const newErrors = {...state.errors};
            delete newErrors[action.fieldId];
            return {
                ...state,
                errors: newErrors,
                isValid: Object.values(newErrors).every((error) => !error),
            };
        }

        case FormActionType.TOUCH_FIELD:
            return {
                ...state,
                touched: {
                    ...state.touched,
                    [action.fieldId]: true,
                },
            };
        case FormActionType.SET_STEP:
            return {
                ...state,
                currentStep: action.stepId,
            };
        case FormActionType.SUBMIT_START:
            return {
                ...state,
                isSubmitting: true,
            };
        case FormActionType.SUBMIT_SUCCESS:
            return {
                ...state,
                isSubmitting: false,
            };
        case FormActionType.SUBMIT_FAILURE:
            return {
                ...state,
                errors: action.errors,
                isSubmitting: false,
                isValid: false,
            };
        case FormActionType.CLEAR_FIELD: {
            const newFormData = {...state.formData};
            delete newFormData[action.fieldId];
            return {
                ...state,
                formData: newFormData,
            };
        }
        case FormActionType.RESET_FORM:
            return {
                formData: {},
                errors: {},
                touched: {},
                currentStep: state.currentStep,
                isSubmitting: false,
                isValid: true,
            };

        case FormActionType.CLEAR_CURRENT_STEP_FIELDS: {
            // Find the current step
            const currentStep = action.schema.layout.layoutOptions?.[0]?.steps?.find(
                (step) => step.id === state.currentStep
            );

            // Filter sections based on the current step's sectionId
            const currentStepSections = action.schema.sections.filter((section) =>
                currentStep?.sectionId?.includes(section.id)
            );

            // Get all fields in the current step with their types
            const currentStepFields: { id: string; type: string }[] = [];

            currentStepSections.forEach((section) => {
                section.fields.forEach((field) => {
                    if (field.type === FieldTypes.REPEATING_SECTION) {
                        // For repeating sections, we need to clear all items
                        currentStepFields.push({id: field.id, type: field.type});

                        // Also add all nested field IDs with their prefixes
                        if (field.fields && state.formData[field.id]) {
                            const items = state.formData[field.id] as any[];
                            items.forEach((_, index) => {
                                field.fields?.forEach((nestedField) => {
                                    currentStepFields.push({
                                        id: `${field.id}_${index}_${nestedField.id}`,
                                        type: nestedField.type,
                                    });
                                });
                            });
                        }
                    } else {
                        currentStepFields.push({id: field.id, type: field.type});
                    }
                });
            });

            // Create new formData without the current step fields
            const newFormData = {...state.formData};
            const newErrors = {...state.errors};
            const newTouched = {...state.touched};

            // Remove current step fields from formData, errors, and touched
            currentStepFields.forEach((field) => {
                // Special handling for file type fields
                if (
                    field.type === FieldTypes.FILE ||
                    field.type === FieldTypes.ATTACHMENT
                ) {
                    // For file fields, ensure we clear the object properly
                    if (newFormData[field.id]) {
                        newFormData[field.id] = null;
                    }
                } else {
                    // For other fields, simply delete them
                    delete newFormData[field.id];
                }

                delete newErrors[field.id];
                delete newTouched[field.id];
            });

            return {
                ...state,
                formData: newFormData,
                errors: newErrors,
                touched: newTouched,
                isValid: Object.values(newErrors).every((error) => !error),
            };
        }

        default:
            return state;
    }
};

export const inlineProcessReducer = (
    state: InlineProcessState,
    action: InlineProcessAction
): InlineProcessState => {
    switch (action.type) {
        case InlineProcessActionType.INLINE_PROCESS_EXECUTE:
            return {
                field: action.field,
                value: action.value,
                triggerType: action.triggerType,
            };
        case InlineProcessActionType.INLINE_PROCESS_FAILED:
            return {
                field: action.field,
                value: action.value,
                failedReason: action.failedReason,
            };
        case InlineProcessActionType.INLINE_PROCESS_SUCCESS:
            return {
                field: action.field,
                value: action.value,
            };
        default:
            return state;
    }
};

interface FormProviderProps {
    schema: FormSchema;
    draftId: any;
    approvedId: any;
    children: ReactNode;
    onSubmit: (formData: Record<string, any>, schema: any) => Promise<void>;
    entityType?:
        | EntityType.CUSTOMER_ENTITY_TYPE
        | EntityType.VENDOR_ENTITY_TYPE
        | EntityType.BRANCH_ENTITY_TYPE
        | EntityType.EMPLOYEE_ENTITY_TYPE;
    initialData?: Record<string, any>;
    setMessage: any;
    setIsApiFailureOpen: any;
    setIsSubmitDone: any;
    newFormData: any;
}

export const FormProvider: React.FC<FormProviderProps> = ({
                                                              schema,
                                                              children,
                                                              onSubmit,
                                                              entityType,
                                                              initialData,
                                                              draftId,
                                                              approvedId,
                                                              setMessage,
                                                              setIsApiFailureOpen,
                                                              setIsSubmitDone,
                                                          }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const [initiationInProgress, setInitiationInProgress] = useState(true);
    const [isFormSubmitted, setIsFormSubmitted] = useState(false);
    const [searchParams, setSearchParams] = useSearchParams();

    // Find the initial step from the layout
    const findInitialStep = (): string => {
        if (schema.layout.layoutOptions && schema.layout.layoutOptions.length > 0) {
            // Use the first layout option (either stepper or list)
            const layoutOption = schema.layout.layoutOptions[0];
            if (layoutOption.steps && layoutOption.steps.length > 0) {
                // Sort steps by order
                const sortedSteps = [...layoutOption.steps].sort(
                    (a, b) => a.order - b.order
                );
                return sortedSteps[0].id;
            }
        }
        return "";
    };
    const updateHistory = useCallback(
        (stepId: string, replace: boolean = false) => {
            // Add replace flag
            const tab = searchParams.get("mainTab");
           const  draftId  = localStorage.getItem("draftId");
            const stepIndex = schema.layout.layoutOptions?.[0]?.steps?.findIndex(
                (step) => step.id === stepId
            );
            // Use replace: true for backward nav (simulates pop without adding to stack)
            // Use replace: false for forward nav (pushes new entry)
            navigate(`${location.pathname}?mainTab=${tab}&draftId=${draftId}`, {
                state: {...location.state, currentStep: stepId, stepIndex},
                replace, // Key change: respect the flag
            });
        },
        [schema, location.pathname, location.state, navigate]
    );

    const initialState: FormState = {
        formData: initialData || {},
        errors: {},
        touched: {},
        currentStep: findInitialStep(),
        currentStepIndex: 0,
        isSubmitting: false,
        isValid: true,
    };

    const inlineProcessInitialState: InlineProcessState = {
        field: null,
        value: "",
        triggerType: "",
        failedReason: "",
    };

    const [state, dispatch] = useReducer(formReducer, initialState);
    const [inlineProcessState, dispatchInlineProcess] = useReducer(
        inlineProcessReducer,
        inlineProcessInitialState
    );

    // Get all fields for the current step
    const getCurrentStepFields = (): FormField[] => {
        // Find the current step
        const currentStep = schema.layout.layoutOptions?.[0]?.steps?.find(
            (step) => step.id === state.currentStep
        );

        // Filter sections based on the current step's sectionId
        const currentStepSections = schema.sections.filter((section) =>
            currentStep?.sectionId?.includes(section.id)
        );

        return currentStepSections.flatMap((section) => {
            if (
                section.fields.some(
                    (field) => field.type === FieldTypes.REPEATING_SECTION
                )
            ) {
                return section.fields.flatMap((field) => {
                    if (field.type === FieldTypes.REPEATING_SECTION) {
                        return field.fields || [];
                    }
                    return field;
                });
            }
            return section.fields;
        });
    };

    // Validate all fields in the current step
    const validateCurrentStep = (): boolean => {
        // Find the current step
        const currentStep = schema.layout.layoutOptions?.[0]?.steps?.find(
            (step) => step.id === state.currentStep
        );
        // Filter sections based on the current step's sectionId
        const currentStepSections = schema.sections.filter((section) =>
            currentStep?.sectionId?.includes(section.id)
        );

        let isValid = true;

        // Process all fields in the current step sections
        currentStepSections.forEach((section) => {
            section.fields.forEach((field) => {
                // Skip fields that are not visible
                if (field.visibility && !evaluateVisibility(field)) {
                    return;
                }

                if (field.type === FieldTypes.REPEATING_SECTION) {
                    // Get array of repeating items from form data
                    const repeatingItems = state.formData[field.id] || [];

                    // Validate the repeating section itself (e.g., required validation)
                    const sectionValid = validateFieldDirectly(
                        field.id,
                        repeatingItems,
                        field
                    );
                    if (!sectionValid) {
                        isValid = false;
                    }

                    // Validate each item in the repeating section
                    repeatingItems.forEach((item: Record<string, any>, index: number) => {
                        if (field.fields) {
                            field.fields.forEach((nestedField) => {
                                // Skip nested fields that are not visible
                                if (
                                    nestedField.visibility &&
                                    !evaluateVisibility(nestedField)
                                ) {
                                    return;
                                }
                                // Create the unique field ID for this nested field in this repeating item
                                const fieldId = `${field.id}_${index}_${nestedField.id}`;

                                // Get the value from the item object, falling back to defaultValue if needed
                                let value = item[nestedField.id];

                                // If value is undefined but field has a defaultValue, use the defaultValue
                                if (
                                    (value === undefined || value === null) &&
                                    nestedField.defaultValue !== undefined
                                ) {
                                    value = nestedField.defaultValue;
                                    const newItems = [...repeatingItems];
                                    newItems[index] = {
                                        ...newItems[index],
                                        [nestedField.id]: value,
                                    };
                                    updateField(field.id, newItems);

                                    // Also update the item with the default value
                                    if (!item[nestedField.id]) {
                                        const newItems = [...repeatingItems];
                                        if (!newItems[index]) {
                                            newItems[index] = {};
                                        }
                                        newItems[index] = {
                                            ...newItems[index],
                                            [nestedField.id]: value,
                                        };
                                        updateField(field.id, newItems);
                                    }
                                }

                                // Validate the field
                                const fieldValid = validateFieldDirectly(
                                    fieldId,
                                    value,
                                    nestedField
                                );
                                if (!fieldValid) {
                                    isValid = false;
                                }
                            });
                        }
                    });
                } else {
                    // For regular fields, validate directly
                    // Use getFieldValue to get the value, which will fall back to defaultValue if needed
                    const value = getFieldValue(field.id);
                    const fieldValid = validateFieldDirectly(field.id, value, field);
                    if (!fieldValid) {
                        isValid = false;
                    }
                }
            });
        });

        return isValid;
    };

    // Evaluate a single visibility condition
    const evaluateSingleCondition = (condition: VisibilityCondition): boolean => {
        const {fieldId, operator, value} = condition;
        const fieldValue = state.formData[fieldId];

        switch (operator.toLowerCase()) {
            case "equals":
                return fieldValue === value;
            case "notequals":
                return fieldValue !== value;
            case "greaterthan":
                return Number(fieldValue) > Number(value);
            case "greaterthanorequal":
                return Number(fieldValue) >= Number(value);
            case "lessthan":
                return Number(fieldValue) < Number(value);
            case "lessthanorequal":
                return Number(fieldValue) <= Number(value);
            case "contains":
                return String(fieldValue).includes(String(value));
            case "startswith":
                return String(fieldValue).startsWith(String(value));
            case "endswith":
                return String(fieldValue).endsWith(String(value));
            case "empty":
                return (
                    !fieldValue ||
                    fieldValue === "" ||
                    fieldValue === null ||
                    fieldValue === undefined
                );
            case "notempty":
                return !!fieldValue && fieldValue !== "";
            default:
                return false;
        }
    };

    // Evaluate complex condition expressions
    const evaluateConditionExpression = (
        expression: ConditionExpression
    ): boolean => {
        const {operator, conditions} = expression;

        if (conditions.length === 0) return true;

        const evaluatedConditions = conditions.map((condition) => {
            if (
                "operator" in condition &&
                (condition.operator === "AND" || condition.operator === "OR")
            ) {
                return evaluateConditionExpression(condition as ConditionExpression);
            } else {
                return evaluateSingleCondition(condition as VisibilityCondition);
            }
        });

        if (operator === "AND") {
            return evaluatedConditions.every((result) => result);
        } else if (operator === "OR") {
            return evaluatedConditions.some((result) => result);
        }

        return false;
    };

    const visibilityRef = useRef<Record<string, boolean>>({});
    const fieldDefaults: Record<string, any> = {};

    schema.sections.forEach(section => {
        section.fields.forEach(field => {
            if (field.defaultValue !== undefined) {
                fieldDefaults[field.id] = field.defaultValue;
            }
        });
    });
    // Evaluate visibility for a field
    const evaluateVisibility = (field: FormField): boolean => {
        let isVisible = true;

        if (field.conditionalDisplay) {
            isVisible = evaluateJavaScriptExpression(field.conditionalDisplay);
        } else if (field.visibility) {
            const { type, conditions, expression } = field.visibility;

            if (type === "simple" && Array.isArray(conditions)) {
                isVisible = conditions.every(evaluateSingleCondition);
            } else if (type === "complex" && expression) {
                isVisible = evaluateConditionExpression(expression);
            }
        }

        const prevVisible = visibilityRef.current[field.id];

        // 🔑 Clear ONLY on true → false transition
        if (prevVisible && !isVisible) {
            if (state.formData[field.id] !== undefined) {
                clearField(field.id);
            }
        }

        // Store current visibility
        visibilityRef.current[field.id] = isVisible;

        return isVisible;
    };

    // Evaluate editability for a field
    const evaluateEditability = (field: FormField): boolean => {
        if (!field.editability) return true;

        // Handle string expression format: "formEvent === 'edit' ? 'readonly' : 'editable'"
        try {
            const shouldEditable = evaluateJavaScriptExpression(
                field.editability,
                null,
                field
            );
            return shouldEditable;
        } catch (error) {
            return true; // Default to editable if there's an error
        }
    };
    // Check if a field validation is applicable based on its type
    const isValidationApplicable = (
        validation: FieldValidation,
        value: any
    ): boolean => {
        if (value === undefined || value === null || value === "") {
            return (
                validation.type === ValidationRule.REQUIRED &&
                validation.value === "true"
            );
        }
        return true;
    };

    // Helper to get a field's value, falling back to defaultValue if not present in formData
    function getFieldValue(fieldId: string) {
        // Try formData first
        if (state.formData.hasOwnProperty(fieldId)) {
            return state.formData[fieldId];
        }
        // Fallback to schema defaultValue
        const allFields = schema.sections.flatMap((section) => section.fields);
        const field = allFields.find((f) => f.id === fieldId);
        if (field && field.defaultValue !== undefined) {
            return field.defaultValue;
        }
        return undefined;
    }

    const validateField = (fieldId: string, overrideValue?: any) => {
        // Check if this is a prefixed ID from a repeating section (format: sectionId_index_fieldId)
        const prefixMatch = fieldId.match(/^(.+)_(\d+)_(.+)$/);

        if (prefixMatch) {
            // For repeating section fields
            const [, sectionId, indexStr, baseFieldId] = prefixMatch;
            const index = parseInt(indexStr, 10);

            // Find the repeating section field
            const sectionField = schema.sections
                .flatMap((section) => section.fields)
                .find(
                    (field) =>
                        field.id === sectionId &&
                        field.type === FieldTypes.REPEATING_SECTION
                );

            if (!sectionField || !sectionField.fields) return;

            // Find the nested field in the repeating section
            const nestedField = sectionField.fields.find(
                (field) => field.id === baseFieldId
            );
            if (!nestedField) return;

            // Get the repeating items array
            const repeatingItems = state.formData[sectionId] || [];
            if (!repeatingItems[index]) return;

            // Get the value from the specific item in the repeating section
            const value = overrideValue ?? repeatingItems[index][baseFieldId];

            validateFieldWithValue(fieldId, value, nestedField);
            // Validate with the nested field definition but the prefixed ID
        } else {
            // For regular fields
            const allFields = schema.sections.flatMap((section) => section.fields);
            const field = allFields.find((f) => f.id === fieldId);

            if (!field) return;

            // For repeating sections, validate the entire array
            if (field.type === FieldTypes.REPEATING_SECTION) {
                const value = overrideValue ?? state.formData[fieldId];
                validateFieldWithValue(fieldId, value, field);
            } else {
                // For regular fields, validate the single value
                const value = overrideValue ?? state.formData[fieldId];
                validateFieldWithValue(fieldId, value, field);
            }
        }
    };

    // Evaluate a JavaScript expression in the context of the form data
    const evaluateJavaScriptExpression = (
        expression: string,
        dependencyValues?: any,
        field?: FormField
    ): boolean => {
        try {
            // Replace field references with actual values, considering defaultValue
            let processedExpression = expression
                .replace(/\${([^}]+)}/g, (match, fieldId) => {
                    const value = getFieldValue(fieldId);
                    return value === undefined ? "null" : JSON.stringify(value);
                })
                .replace(
                    /([a-zA-Z0-9_]+)\.([a-zA-Z0-9_]+)/g,
                    (match, sectionId, fieldId) => {
                        const fullFieldId = `${sectionId}.${fieldId}`;
                        const value = dependencyValues
                            ? dependencyValues[fieldId]
                            : getFieldValue(fullFieldId) ?? getFieldValue(fieldId);
                        return value === undefined ? "null" : JSON.stringify(value);
                    }
                );
            processedExpression = processedExpression.replace(
                "isDraftForApprovedRecord",
                state.formData["isDraftForApprovedRecord"]
                    ? state.formData["isDraftForApprovedRecord"]
                    : false
            );
            // eslint-disable-next-line no-new-func
            return new Function(`return ${processedExpression}`)();
        } catch (error) {
            return true; // Default to validating if there's an error
        }
    };

    function formatPanLabel(text: string): string {
        const [first, ...rest] = text.split(" ");
        return (
            first.toUpperCase() +
            (rest.length ? " " + rest.join(" ").toLowerCase() : "")
        );
    }

    const validateFieldWithValue = (
        fieldId: string,
        value: any,
        field?: FormField
    ) => {
        if (!field) return;

        // Mark the field as touched when validating
        dispatch({type: FormActionType.TOUCH_FIELD, fieldId});

        // Skip validation if dependencies exist and are all empty
        if (field.dependsOn && field.dependsOn.length > 0) {
            const deps = Array.isArray(field.dependsOn)
                ? field.dependsOn.map((depId) => state.formData[depId])
                : [state.formData[field.dependsOn as string]];
            const allEmpty = deps.every(
                (v) =>
                    v === undefined ||
                    v === null ||
                    (typeof v === "string" && v.trim() === "")
            );
            if (allEmpty) {
                if (state.errors[fieldId]) {
                    dispatch({type: FormActionType.CLEAR_ERROR, fieldId});
                }
                // If the field has a formula and validations, force re-validation
                if (
                    field.formula &&
                    field.validations &&
                    field.validations.length > 0
                ) {
                    // Proceed to validation instead of skipping
                } else {
                    return;
                }
            }
        }

        // Check if field is visible based on visibility conditions
        if (field.visibility && !evaluateVisibility(field)) {
            if (state.errors[fieldId]) {
                dispatch({type: FormActionType.CLEAR_ERROR, fieldId});
            }
            return;
        }

        // Check validateOnlyIf condition if present
        let hasError = false;
        if (field.validateOnlyIf) {
            const shouldValidate = evaluateJavaScriptExpression(field.validateOnlyIf);
            if (!shouldValidate) {
                // Skip required validation but allow pattern validation for non-empty values
                let validations = [...(field.validations || [])].filter(
                    (v) => v.type !== ValidationRule.REQUIRED
                );
                for (const validation of validations) {
                    if (isValidationApplicable(validation, value)) {
                        let isValid = true;
                        switch (validation.type) {
                            case ValidationRule.PATTERN:
                                isValid = new RegExp(validation.value).test(String(value));
                                break;
                            // Add other non-required validation types as needed
                        }
                        if (!isValid) {
                            dispatch({
                                type: FormActionType.SET_ERROR,
                                fieldId,
                                error: validation.message,
                            });
                            hasError = true;
                            return;
                        }
                    }
                }
            } else {
                // If shouldValidate is true, include required validation
                let validations = [...(field.validations || [])];
                const hasRequiredValidation = validations.some(
                    (v) => v.type === ValidationRule.REQUIRED && v.value === "true"
                );
                if (!hasRequiredValidation) {
                    validations.push({
                        type: ValidationRule.REQUIRED,
                        value: "true",
                        message:
                            "A " + formatPanLabel(field.label) + " is required to proceed.",
                    });
                }
                for (const validation of validations) {
                    if (isValidationApplicable(validation, value)) {
                        let isValid = true;
                        switch (validation.type) {
                            case ValidationRule.REQUIRED:
                                isValid =
                                    value !== undefined &&
                                    value !== null &&
                                    ((typeof value === "string" && value.trim() !== "") ||
                                        (typeof value === "number" && !isNaN(value)) ||
                                        typeof value === "boolean" ||
                                        value instanceof File ||
                                        (typeof value === "object" &&
                                            "file" in value &&
                                            value.file instanceof File) ||
                                        (Array.isArray(value) && value.length > 0) ||
                                        (typeof value === "object" &&
                                            Object.keys(value).length > 0));
                                break;
                            case ValidationRule.PATTERN:
                                isValid = new RegExp(validation.value).test(String(value));
                                break;
                            // Add other validation types as needed
                        }
                        if (!isValid) {
                            dispatch({
                                type: FormActionType.SET_ERROR,
                                fieldId,
                                error: validation.message,
                            });
                            hasError = true;
                            return;
                        }
                    }
                }
            }
        } else {
            // No validateOnlyIf, apply all validations
            let validations = [...(field.validations || [])];
            for (const validation of validations) {
                if (isValidationApplicable(validation, value)) {
                    let isValid = true;
                    switch (validation.type) {
                        case ValidationRule.REQUIRED:
                            isValid =
                                value !== undefined &&
                                value !== null &&
                                ((typeof value === "string" && value.trim() !== "") ||
                                    (typeof value === "number" && !isNaN(value)) ||
                                    typeof value === "boolean" ||
                                    value instanceof File ||
                                    (typeof value === "object" &&
                                        "file" in value &&
                                        value.file instanceof File) ||
                                    (Array.isArray(value) && value.length > 0) ||
                                    (typeof value === "object" && Object.keys(value).length > 0));
                            break;
                        case ValidationRule.PATTERN:
                            isValid = new RegExp(validation.value).test(String(value));
                            break;
                        case ValidationRule.MIN_LENGTH:
                            isValid = String(value).length >= parseInt(validation.value, 10);
                            break;
                        case ValidationRule.MAX_LENGTH:
                            isValid = String(value).length <= parseInt(validation.value, 10);
                            break;
                        case ValidationRule.MIN_VALUE:
                            isValid = Number(value) >= parseFloat(validation.value);
                            break;
                        case ValidationRule.MAX_VALUE:
                            isValid = Number(value) <= parseFloat(validation.value);
                            break;
                        case ValidationRule.FILESIZE:
                            if (value instanceof File) {
                                isValid = value.size <= parseInt(validation.value, 10);
                            } else if (Array.isArray(value)) {
                                isValid = value.every(
                                    (file) => file.size <= parseInt(validation.value, 10)
                                );
                            }
                            break;
                        case ValidationRule.FILETYPE: {
                            const allowedTypes = Array.isArray(validation.value)
                                ? validation.value
                                : [validation.value];
                            if (value instanceof File) {
                                isValid = allowedTypes.includes(value.type);
                            } else if (Array.isArray(value)) {
                                isValid = value.every((file) =>
                                    allowedTypes.includes(file.type)
                                );
                            }
                            break;
                        }
                        case ValidationRule.CUSTOM_VALIDATOR:
                            isValid = true;
                            break;
                    }
                    if (!isValid) {
                        dispatch({
                            type: FormActionType.SET_ERROR,
                            fieldId,
                            error: validation.message,
                        });
                        hasError = true;
                        return;
                    }
                }
            }
        }

        // Clear any existing errors if no errors were detected
        if (!hasError && state.errors[fieldId]) {
            dispatch({type: FormActionType.CLEAR_ERROR, fieldId});
        }
    };

    // NEW FUNCTION: Handle derived/computed fields
    const updateDerivedFields = (changedFieldId: string, newValue: any) => {
        const allFields = schema.sections.flatMap((section) => section.fields);

        allFields.forEach((field) => {
            const dependsOn = Array.isArray(field.dependsOn)
                ? field.dependsOn
                : field.dependsOn
                    ? [field.dependsOn]
                    : [];
            const isDependent = dependsOn.includes(changedFieldId);

            if (isDependent) {
                // Collect values based on dynamic dependency keys
                const dependencies: Record<string, any> = {};
                dependsOn.forEach((depId) => {
                    dependencies[depId] = newValue;
                });

                try {
                    const computedValue = evaluateJavaScriptExpression(
                        field.formula,
                        dependencies
                    );
                    if (computedValue !== null && computedValue !== undefined) {
                        updateField(field.id, computedValue);
                    }
                } catch (error) {
                    console.error(`Error computing value for ${field.id}`, error);
                }
            }
        });
    };

    // Clear dependent fields to handle cascading dependencies (e.g., state → city)
    const clearDependentFields = (changedFieldId: string, visited: Set<string> = new Set()) => {
        if (initiationInProgress) return;
        if (visited.has(changedFieldId)) return;
        visited.add(changedFieldId);

        const changePrefixMatch = changedFieldId.match(/^(.+)_(\d+)_(.+)$/);
        const isRepeating = !!changePrefixMatch;
        let sectionId, index, baseFieldId;
        if (isRepeating) {
            [, sectionId, index, baseFieldId] = changePrefixMatch;
            index = parseInt(index, 10);
        } else {
            baseFieldId = changedFieldId;
        }

        const allFields = schema.sections.flatMap((section) =>
            section.fields.flatMap((field) => {
                if (field.type === FieldTypes.REPEATING_SECTION) {
                    return field.fields || [];
                }
                return field;
            })
        );

        allFields.forEach((field) => {
            const dependsOn = Array.isArray(field.dependsOn) ? field.dependsOn : field.dependsOn ? [field.dependsOn] : [];
            if (dependsOn.includes(baseFieldId)) {
                if (field.type === 'SELECT' || field.type === 'SELECT_SEARCH') {
                    let clearedValue = field.maxSelections && parseInt(field.maxSelections, 10) > 1 ? [] : '';
                    let targetFieldId = field.id;

                    if (isRepeating) {
                        const repeatingSection = schema.sections
                            .flatMap((s) => s.fields)
                            .find((f) => f.id === sectionId && f.type === FieldTypes.REPEATING_SECTION);
                        if (repeatingSection && repeatingSection.fields?.some((nested) => nested.id === field.id)) {
                            const repeatingItems = [...(state.formData[sectionId] || [])];
                            if (repeatingItems[index]) {
                                repeatingItems[index] = {
                                    ...repeatingItems[index],
                                    [field.id]: clearedValue,
                                };
                                dispatch({
                                    type: FormActionType.UPDATE_FIELD,
                                    fieldId: sectionId,
                                    value: repeatingItems,
                                });
                                targetFieldId = `${sectionId}_${index}_${field.id}`;
                                validateFieldWithValue(targetFieldId, clearedValue, field);
                            }
                        } else {
                            return;
                        }
                    } else {
                        dispatch({
                            type: FormActionType.UPDATE_FIELD,
                            fieldId: targetFieldId,
                            value: clearedValue,
                        });
                        validateFieldWithValue(targetFieldId, clearedValue, field);
                    }

                    // Recurse to clear further dependents
                    clearDependentFields(targetFieldId, visited);
                }
            }
        });
    };

    const updateField = (fieldId: string, value: any) => {
        // Check if this is a field in a repeating section (format: sectionId_index_fieldId)
        const prefixMatch = fieldId.match(/^(.+)_(\d+)_(.+)$/);

        if (prefixMatch) {
            // For repeating section fields
            const [, sectionId, indexStr, baseFieldId] = prefixMatch;
            const index = parseInt(indexStr, 10);

            // Get the current repeating items array
            const repeatingItems = [...(state.formData[sectionId] || [])];

            // Ensure the item at this index exists
            if (!repeatingItems[index]) {
                repeatingItems[index] = {};
            }

            // Update the specific field in the specific item
            repeatingItems[index] = {
                ...repeatingItems[index],
                [baseFieldId]: value,
            };
            // Update the entire repeating section array
            dispatch({
                type: FormActionType.UPDATE_FIELD,
                fieldId: sectionId,
                value: repeatingItems,
            });

            // Validate the field with the new value
            validateFieldWithValue(fieldId, value, null); // Pass null for field to fetch dynamically
        } else {
            // For regular fields, update directly
            dispatch({type: FormActionType.UPDATE_FIELD, fieldId, value});

            // Validate the field with the new value
            validateFieldWithValue(fieldId, value, null);
        }

        clearDependentFields(fieldId);
        updateDerivedFields(fieldId, value);
    };

    // Clear a field's value
    const clearField = (fieldId: string) => {
        // Check if this is a field in a repeating section (format: sectionId_index_fieldId)
        const prefixMatch = fieldId.match(/^(.+)_(\d+)_(.+)$/);

        if (prefixMatch) {
            // For repeating section fields
            const [, sectionId, indexStr, baseFieldId] = prefixMatch;
            const index = parseInt(indexStr, 10);

            // Get the current repeating items array
            const repeatingItems = [...(state.formData[sectionId] || [])];

            // If the item at this index exists
            if (repeatingItems[index]) {
                // Create a new item without the specified field
                const newItem = {...repeatingItems[index]};
                delete newItem[baseFieldId];

                // Update the repeating items array
                repeatingItems[index] = newItem;

                // Update the entire repeating section array
                dispatch({
                    type: FormActionType.UPDATE_FIELD,
                    fieldId: sectionId,
                    value: repeatingItems,
                });
            }
        } else {
            // --- Regular fields ---
            const defaultValue =
                fieldDefaults[fieldId] !== undefined ? fieldDefaults[fieldId] : null;

            dispatch({
                type: FormActionType.UPDATE_FIELD,
                fieldId,
                value: defaultValue,
            });
        }
    };

    // Find the current step index and related information
    const getCurrentStepInfo = () => {
        // Use the first layout option for now (could be made configurable)
        const layoutOption = schema.layout.layoutOptions?.[0];
        if (!layoutOption) return {currentIndex: -1, steps: []};

        const steps = layoutOption.steps;
        const sortedSteps = [...steps].sort((a, b) => a.order - b.order);
        const currentIndex = sortedSteps.findIndex(
            (step) => step.id === state.currentStep
        );

        return {currentIndex, steps: sortedSteps};
    };

    // Navigate to previous step
    const prevStep = async () => {
        const {currentIndex, steps} = getCurrentStepInfo();
        if (currentIndex > 0) {
            const prevStepId = steps[currentIndex - 1].id;
            dispatch({type: FormActionType.SET_STEP, stepId: prevStepId});
            dispatch({
                type: FormActionType.SET_STEP_INDEX,
                stepIndex: currentIndex - 1,
            });
            updateHistory(prevStepId, true);
            const endpoint = getDraftApiEndPoint(entityType);
            await getDraftApiFun(endpoint);
        }
    };
    const getDraftApiFun = async (endpoint: any) => {
        try {
            const response = await axiosInstance.post(
                endpoint.draft,
                endpoint.passId
            );
            const res = response.data;
            if (res.rcode === 200) {
                if (response?.data?.rdata?.dataJson?.draftRecord) {
                    processNestedObject(response?.data?.rdata?.dataJson?.draftRecord);
                    updateFormData(formData);
                }
            }
        } catch (error) {
            console.log(error);
        }
    };
    // Go to a specific step
    const goToStep = (stepId: string) => {
        dispatch({type: FormActionType.SET_STEP, stepId});
        updateHistory(stepId); // Push new history entry
    };

    const handlePopState = useCallback(async () => {
        const {currentIndex, steps} = getCurrentStepInfo();

        if (currentIndex > 0 && steps.length > 1) {
            // Intercept for non-first steps: Move to previous step and replace current history entry
            const prevStepId = steps[currentIndex - 1].id;
            dispatch({type: FormActionType.SET_STEP, stepId: prevStepId});
            dispatch({
                type: FormActionType.SET_STEP_INDEX,
                stepIndex: currentIndex - 1,
            });
            // Replace current entry to simulate clean "pop" without adding new stack entries
            updateHistory(prevStepId, true);
            const endpoint = getDraftApiEndPoint(entityType);
            await getDraftApiFun(endpoint);
        }
    }, [
        state.currentStep,
        state.formData,
        schema,
        getCurrentStepInfo,
        updateHistory,
    ]);

    // No need for deps on location.state/state.currentStep since handlePopState is memoized.
    useEffect(() => {
        window.addEventListener(WindowsEventType.POPSTATE, handlePopState);
        return () =>
            window.removeEventListener(WindowsEventType.POPSTATE, handlePopState);
    }, [handlePopState]); // Only recreate if handlePopState changes (rare)

    //   Initialize history with the initial step (unchanged)
    useEffect(() => {
        if (window?.history?.state?.usr?.currentStep) {
            dispatch({
                type: FormActionType.SET_STEP,
                stepId: window.history.state.usr.currentStep,
            });
        }
    }, []); // Empty deps since initial only

    // Validate all steps in the form
    const validateAllSteps = (): boolean => {
        let isValid = true;

        // Get all steps from the schema
        const steps = schema.layout.layoutOptions?.[0]?.steps || [];

        // Validate each step individually
        steps.forEach((step) => {
            // Filter sections based on the step's sectionId
            const stepSections = schema.sections.filter((section) =>
                step.sectionId?.includes(section.id)
            );

            // Process all fields in the step sections
            stepSections.forEach((section) => {
                section.fields.forEach((field) => {
                    // Skip fields that are not visible
                    if (field.visibility && !evaluateVisibility(field)) {
                        return;
                    }

                    if (field.type === FieldTypes.REPEATING_SECTION) {
                        // Get array of repeating items from form data
                        const repeatingItems = state.formData[field.id] || [];

                        // Validate the repeating section itself (e.g., required validation)
                        const sectionValid = validateFieldDirectly(
                            field.id,
                            repeatingItems,
                            field
                        );
                        if (!sectionValid) {
                            isValid = false;
                        }

                        // Validate each item in the repeating section
                        repeatingItems.forEach(
                            (item: Record<string, any>, index: number) => {
                                if (field.fields) {
                                    field.fields.forEach((nestedField) => {
                                        // Skip nested fields that are not visible
                                        if (
                                            nestedField.visibility &&
                                            !evaluateVisibility(nestedField)
                                        ) {
                                            return;
                                        }

                                        // Create the unique field ID for this nested field in this repeating item
                                        const fieldId = `${field.id}_${index}_${nestedField.id}`;

                                        // Get the value from the item object, falling back to defaultValue if needed
                                        let value = item[nestedField.id];

                                        // If value is undefined but field has a defaultValue, use the defaultValue
                                        if (
                                            (value === undefined || value === null) &&
                                            nestedField.defaultValue !== undefined
                                        ) {
                                            value = nestedField.defaultValue;

                                            // Also update the item with the default value
                                            if (!item[nestedField.id]) {
                                                const newItems = [...repeatingItems];
                                                if (!newItems[index]) {
                                                    newItems[index] = {};
                                                }
                                                newItems[index] = {
                                                    ...newItems[index],
                                                    [nestedField.id]: value,
                                                };
                                                updateField(field.id, newItems);
                                            }
                                        }

                                        // Validate the field
                                        const fieldValid = validateFieldDirectly(
                                            fieldId,
                                            value,
                                            nestedField
                                        );
                                        if (!fieldValid) {
                                            isValid = false;
                                        }
                                    });
                                }
                            }
                        );
                    } else {
                        // For regular fields, validate directly
                        // Use getFieldValue to get the value, which will fall back to defaultValue if needed
                        const value = getFieldValue(field.id);
                        const fieldValid = validateFieldDirectly(field.id, value, field);
                        if (!fieldValid) {
                            isValid = false;
                        }
                    }
                });
            });
        });

        return isValid;
    };

    // Helper function to validate a field directly and return if it's valid
    // This is a reusable function used by both validateCurrentStep and validateForm
    const validateFieldDirectly = (
        fieldId: string,
        value: any,
        field: FormField
    ): boolean => {
        // Mark the field as touched
        dispatch({type: FormActionType.TOUCH_FIELD, fieldId});

        // If value is undefined but field has a defaultValue, use the defaultValue
        // This ensures default values are used during validation
        if (
            (value === undefined || value === null) &&
            field.defaultValue !== undefined
        ) {
            value = field.defaultValue;

            // Also update the form data with the default value
            // This ensures the default value is set in the form data
            if (!state.formData[fieldId]) {
                updateField(fieldId, value);
            }
        }

        // Skip validation if dependencies exist and are all empty
        if (field.dependsOn && field.dependsOn.length > 0) {
            const prefixMatch = fieldId.match(/^(.+)_(\d+)_(.+)$/);

            let allEmpty = true;
            if (prefixMatch) {
                // For repeating section fields
                const [, sectionId, indexStr] = prefixMatch;
                const index = parseInt(indexStr, 10);
                const repeatingItems = state.formData[sectionId] || [];

                const deps = field?.dependsOn?.map((depId: any) => {
                    // Resolve dependency within the same repeating section item
                    const depValue = repeatingItems[index]?.[depId];
                    return depValue;
                });

                allEmpty = deps.every(
                    (v) =>
                        v === undefined ||
                        v === null ||
                        (typeof v === "string" && v.trim() === "")
                );
            } else {
                // For regular fields
                const deps = field.dependsOn.map((depId) => state.formData[depId]);
                allEmpty = deps.every(
                    (v) =>
                        v === undefined ||
                        v === null ||
                        (typeof v === "string" && v.trim() === "")
                );
            }
            if (allEmpty) {
                // Clear any existing errors for this field
                if (state.errors[fieldId]) {
                    dispatch({type: FormActionType.CLEAR_ERROR, fieldId});
                }
                return true;
            }
        }

        // Check if field is visible based on visibility conditions
        if (field.visibility && !evaluateVisibility(field)) {
            // Clear any existing errors for this field if it's not visible
            if (state.errors[fieldId]) {
                dispatch({type: FormActionType.CLEAR_ERROR, fieldId});
            }
            return true;
        }

        // Check validateOnlyIf condition if present
        if (field.validateOnlyIf) {
            const shouldValidate = evaluateJavaScriptExpression(field.validateOnlyIf);
            if (!shouldValidate) {
                // Skip validation and clear any existing errors
                if (state.errors[fieldId]) {
                    dispatch({type: FormActionType.CLEAR_ERROR, fieldId});
                }
                return true;
            }
            // If shouldValidate is true, continue with validation and set required to true
        }

        // Create a copy of the validations array
        let validations = [...(field.validations || [])];

        // If validateOnlyIf is true, ensure there's a required validation
        if (
            field.validateOnlyIf &&
            evaluateJavaScriptExpression(field.validateOnlyIf)
        ) {
            // Check if a required validation already exists
            const hasRequiredValidation = validations.some(
                (v) => v.type === ValidationRule.REQUIRED && v.value === "true"
            );

            // If not, add one
            if (!hasRequiredValidation) {
                validations.push({
                    type: ValidationRule.REQUIRED,
                    value: "true",
                    message:
                        "A " + formatPanLabel(field.label) + " is required to proceed.",
                });
            }
        }
        for (const validation of validations) {
            if (isValidationApplicable(validation, value)) {
                let fieldIsValid = true;

                switch (validation.type) {
                    case ValidationRule.REQUIRED:
                        fieldIsValid =
                            value !== undefined &&
                            value !== null &&
                            ((typeof value === "string" && value.trim() !== "") ||
                                (typeof value === "number" && !isNaN(value)) ||
                                typeof value === "boolean" ||
                                value instanceof File ||
                                (typeof value === "object" &&
                                    true &&
                                    "file" in value &&
                                    value.file instanceof File) ||
                                (Array.isArray(value) && value.length > 0) ||
                                (typeof value === "object" && Object.keys(value).length > 0));
                        break;
                    case ValidationRule.MIN_LENGTH:
                        fieldIsValid =
                            String(value).length >= parseInt(validation.value, 10);
                        break;
                    case ValidationRule.MAX_LENGTH:
                        fieldIsValid =
                            String(value).length <= parseInt(validation.value, 10);
                        break;
                    case ValidationRule.PATTERN:
                        fieldIsValid = new RegExp(validation.value).test(String(value));
                        break;
                    case ValidationRule.MIN_VALUE:
                        fieldIsValid = Number(value) >= parseFloat(validation.value);
                        break;
                    case ValidationRule.MAX_VALUE:
                        fieldIsValid = Number(value) <= parseFloat(validation.value);
                        break;
                    case ValidationRule.FILESIZE:
                        if (value instanceof File) {
                            fieldIsValid = value.size <= parseInt(validation.value, 10);
                        } else if (Array.isArray(value)) {
                            fieldIsValid = value.every(
                                (file) => file.size <= parseInt(validation.value, 10)
                            );
                        }
                        break;
                    case ValidationRule.FILETYPE: {
                        const allowedTypes = Array.isArray(validation.value)
                            ? validation.value
                            : [validation.value];

                        if (value instanceof File) {
                            fieldIsValid = allowedTypes.includes(value.type);
                        } else if (Array.isArray(value)) {
                            fieldIsValid = value.every((file) =>
                                allowedTypes.includes(file.type)
                            );
                        }
                        break;
                    }
                    case ValidationRule.CUSTOM_VALIDATOR:
                        // Custom validators would be implemented here
                        fieldIsValid = true;
                        break;
                    case ValidationRule.UNIQUE_IN_REPEATING_SECTION: {
                        // Only apply this validation if the current value matches the one that should be unique
                        if (value === validation.value) {
                            // Check if this is a field in a repeating section
                            const prefixMatch = fieldId.match(/^(.+)_(\d+)_(.+)$/);

                            if (prefixMatch) {
                                const [, sectionId, currentIndex, baseFieldId] = prefixMatch;
                                const currentIndexNum = parseInt(currentIndex, 10);

                                // Get all items in this repeating section
                                const repeatingItems = state.formData[sectionId] || [];

                                // Check if any other item has the same value for this field
                                const hasDuplicate = repeatingItems.some(
                                    (item, index) =>
                                        index !== currentIndexNum &&
                                        item[baseFieldId] === validation.value
                                );

                                fieldIsValid = !hasDuplicate;
                            }
                        }
                        break;
                    }
                }

                if (!fieldIsValid) {
                    dispatch({
                        type: FormActionType.SET_ERROR,
                        fieldId,
                        error: validation.message,
                    });
                    return false;
                }
            }
        }

        // Clear any existing errors for this field
        if (state.errors[fieldId]) {
            dispatch({type: FormActionType.CLEAR_ERROR, fieldId});
        }

        return true;
    };

    // Save form as draft
    const saveDraft = async (): Promise<void> => {
        dispatch({type: FormActionType.SUBMIT_START});
        try {
            // Get the appropriate endpoint for draft submission
            const endpoint = getSubmissionEndpoint(entityType, true);

            // Submit the form data with attachments
            const response = await submitFormData(
                state.formData,
                schema,
                endpoint,
                true,
                state.currentStep,
                draftId,
                approvedId,
                ApiStatusPassOnSubmitDraft.DRAFT
            );
            if (response?.data?.rcode === 200) {
                if (response.data.rdata.draftId) {
                    localStorage.setItem("draftId", response.data.rdata.draftId);
                    const {currentIndex, steps} = getCurrentStepInfo();
                    if (currentIndex == steps.length - 1) {
                        setIsSubmitDone(true);
                        setIsFormSubmitted(true);
                    }
                    // window.history.replaceState({ status: ApiStatusPassOnSubmitDraft.DRAFT }, "", window.location.href);
                }
                dispatch({type: FormActionType.SUBMIT_SUCCESS});
            }

            // Call the onSubmit callback if provided
            if (onSubmit) {
                await onSubmit(state.formData, schema);
            }
        } catch (error) {
            dispatch({
                type: FormActionType.SUBMIT_FAILURE,
                errors: {
                    ...state.errors,
                    submit: STRINGS.FAILED_TO_SAVE_DRAFT,
                },
            });
        }
    };

    const proceedToNextDraft = async (): Promise<void> => {
        const activeTab = searchParams.get("mainTab");
        dispatch({type: FormActionType.SUBMIT_START});
        try {
            // Get the appropriate endpoint for draft submission
            const endpoint = getSubmissionEndpoint(entityType, true);

            // Submit the form data with attachments
            const response = await submitFormData(
                state.formData,
                schema,
                endpoint,
                true,
                state.currentStep,
                draftId,
                approvedId,
                ApiStatusPassOnSubmitDraft.DRAFT
            );
            if (response?.data?.rcode === 200) {
                if (response.data.rdata.draftId) {
                    localStorage.setItem("draftId", response.data.rdata.draftId);
                    unsavedChangesBypass.enabled = true; // 🔥 bypass active form blocker
                    if (entityType === EntityType.BRANCH_ENTITY_TYPE) {
                        navigate(`${ROUTES.BRANCH_DETAILS_REVIEW}?mainTab=${activeTab}&draftId=${response.data.rdata.draftId}`);
                    } else if (entityType === EntityType.CUSTOMER_ENTITY_TYPE) {
                        navigate(`${ROUTES.CUSTOMER_DETAILS_REVIEW}?mainTab=${activeTab}&draftId=${response.data.rdata.draftId}`);
                    } else if (entityType === EntityType.VENDOR_ENTITY_TYPE) {
                        navigate(`${ROUTES.VENDOR_DETAILS_REVIEW}?mainTab=${activeTab}&draftId=${response.data.rdata.draftId}`);
                    } else if (entityType   ===  EntityType.EMPLOYEE_ENTITY_TYPE) {
                        navigate(`${ROUTES.EMPLOYEE_DETAILS_REVIEW}?mainTab=${activeTab}&draftId=${response.data.rdata.draftId}`);
                    }
                }
                dispatch({type: FormActionType.SUBMIT_SUCCESS});
            }

            // Call the onSubmit callback if provided
            if (onSubmit) {
                await onSubmit(state.formData, schema);
            }
        } catch (error) {
            dispatch({
                type: FormActionType.SUBMIT_FAILURE,
                errors: {
                    ...state.errors,
                    submit: STRINGS.FAILED_TO_SAVE_DRAFT,
                },
            });
        }
    };

    // Submit the form
    const submitForm = async (): Promise<void> => {
        dispatch({type: FormActionType.SUBMIT_START});
        try {
            // Get the appropriate endpoint for final submission
            const endpoint = getSubmissionEndpoint(entityType, false);
            // Submit the form data with attachments
            const response = await submitFormData(
                state.formData,
                schema,
                endpoint,
                false,
                state.currentStep,
                draftId,
                approvedId,
                ApiStatusPassOnSubmitDraft.SUBMIT
            );
            if (response?.data?.rcode === 200) {
                if (response.data.rdata.draftId) {
                    localStorage.setItem("draftId", response.data.rdata.draftId);
                    dispatch({type: FormActionType.SUBMIT_SUCCESS});
                    setIsSubmitDone(true);
                    setIsFormSubmitted(true);
                }
            }
            // Call the onSubmit callback if provided
            if (onSubmit) {
                await onSubmit(state.formData, schema);
            }
        } catch (error) {
            dispatch({
                type: FormActionType.SUBMIT_FAILURE,
                errors: {
                    ...state.errors,
                    submit: STRINGS.FORM_SUBMISSION_FAILED,
                },
            });
        }
    };
    const saveDraftAllField = async (): Promise<void> => {
        dispatch({type: FormActionType.SUBMIT_START});
        try {
            // Get the appropriate endpoint for final submission
            const endpoint = getSubmissionEndpoint(entityType, false);
            // Submit the form data with attachments
            const response = await submitFormData(
                state.formData,
                schema,
                endpoint,
                false,
                state.currentStep,
                draftId,
                approvedId,
                ApiStatusPassOnSubmitDraft.DRAFT
            );
            if (response?.data?.rcode === 200) {
                if (response.data.rdata.draftId) {
                    localStorage.setItem("draftId", response.data.rdata.draftId);
                    setIsSubmitDone(true);
                    setIsFormSubmitted(true);
                }
                dispatch({type: FormActionType.SUBMIT_SUCCESS});
            }
            // Call the onSubmit callback if provided
            if (onSubmit) {
                await onSubmit(state.formData, schema);
            }
        } catch (error) {
            dispatch({
                type: FormActionType.SUBMIT_FAILURE,
                errors: {
                    ...state.errors,
                    submit: STRINGS.FORM_SUBMISSION_FAILED,
                },
            });
        }
    };
    const syncParamsToUrl = (
        updates: Record<string, string>
    ) => {
        setSearchParams((prev) => {
            const newParams = new URLSearchParams(prev);
            Object.entries(updates).forEach(([key, value]) => {
                newParams.set(key, value);
            });
            return newParams;
        });
    };

    // Navigate to next step
    const nextStep = async () => {
        const {currentIndex, steps} = getCurrentStepInfo();
        if (currentIndex < steps.length - 1) {
            try {
                // Get the appropriate endpoint for draft submission
                const endpoint = getSubmissionEndpoint(entityType, true);

                // Submit the form data with attachments
                const response = await submitFormData(
                    state.formData,
                    schema,
                    endpoint,
                    true,
                    state.currentStep,
                    draftId,
                    approvedId,
                    ApiStatusPassOnSubmitDraft.DRAFT
                );
                if (response?.data?.rcode === 200) {
                    if (response.data.rdata.draftId) {
                        localStorage.setItem("draftId", response.data.rdata.draftId);
                        syncParamsToUrl({ draftId: response.data.rdata.draftId });
                        const endpoint = getDraftApiEndPoint(entityType);
                        await getDraftApiFun(endpoint);
                        const nextStepId = steps[currentIndex + 1].id;
                        dispatch({
                            type: FormActionType.SET_STEP,
                            stepId: steps[currentIndex + 1].id,
                        });
                        dispatch({
                            type: FormActionType.SET_STEP_INDEX,
                            stepIndex: currentIndex + 1,
                        });
                        updateHistory(nextStepId);
                    }
                }
                // Call the onSubmit callback if provided
                if (onSubmit) {
                    await onSubmit(state.formData, schema);
                }
            } catch (error) {
                dispatch({
                    type: FormActionType.SUBMIT_FAILURE,
                    errors: {
                        ...state.errors,
                        submit: STRINGS.FAILED_TO_SAVE_DRAFT,
                    },
                });
            }
        }
    };

    // Reset the form
    const resetForm = () => {
        dispatch({type: FormActionType.RESET_FORM});
    };

    const updateFormData = (newValues: Record<string, any>) => {
        // Process repeating section fields separately
        const regularFields: Record<string, any> = {};
        const repeatingFields: Record<string, any> = {};

        // Separate regular fields from repeating section fields
        Object.entries(newValues).forEach(([fieldId, value]) => {
            const prefixMatch = fieldId.match(/^(.+)_(\d+)_(.+)$/);

            if (prefixMatch) {
                // For repeating section fields
                const [, sectionId, indexStr, baseFieldId] = prefixMatch;
                const index = parseInt(indexStr, 10);

                if (!repeatingFields[sectionId]) {
                    repeatingFields[sectionId] = [...(state.formData[sectionId] || [])];
                }

                // Ensure the item at this index exists
                if (!repeatingFields[sectionId][index]) {
                    repeatingFields[sectionId][index] = {};
                }

                // Update the specific field in the specific item
                repeatingFields[sectionId][index] = {
                    ...repeatingFields[sectionId][index],
                    [baseFieldId]: value,
                };
            } else {
                // For regular fields
                regularFields[fieldId] = value;
            }
        });

        // Update regular fields in bulk
        if (Object.keys(regularFields).length > 0) {
            dispatch({
                type: FormActionType.UPDATE_MULTIPLE_FIELDS,
                values: regularFields,
            });
        }

        // Update repeating section fields
        Object.entries(repeatingFields).forEach(([sectionId, items]) => {
            dispatch({
                type: FormActionType.UPDATE_FIELD,
                fieldId: sectionId,
                value: items,
            });
        });

        // Validate each field after the bulk update
        Object.entries(newValues).forEach(([fieldId, value]) => {
            validateField(fieldId);
            dispatch({type: FormActionType.CLEAR_ERROR, fieldId});
        });

        setTimeout(() => {
            setInitiationInProgress(false);
        }, 6000);
    };

    // Initialize form data with default values from schema
    const initializeFormDataWithDefaults = () => {
        const defaultValues: Record<string, any> = {};

        // Process all sections and fields in the schema
        schema.sections.forEach((section) => {
            section.fields.forEach((field) => {
                // Set default value for regular fields
                if (field.defaultValue !== undefined && !state.formData[field.id]) {
                    defaultValues[field.id] = field.defaultValue;
                }

                // Handle repeating sections
                if (field.type === FieldTypes.REPEATING_SECTION && field.fields) {
                    // If there's no data for this repeating section yet, initialize with an empty array
                    if (!state.formData[field.id]) {
                        // Check if any nested fields have default values
                        const hasDefaultValues = field.fields.some(
                            (nestedField) => nestedField.defaultValue !== undefined
                        );

                        if (hasDefaultValues) {
                            // Create an initial item with default values
                            const initialItem: Record<string, any> = {};
                            field.fields.forEach((nestedField) => {
                                if (nestedField.defaultValue !== undefined) {
                                    initialItem[nestedField.id] = nestedField.defaultValue;
                                }
                            });

                            // Add the initial item to the repeating section
                            defaultValues[field.id] = [initialItem];
                        } else {
                            // Initialize with an empty array if no default values
                            defaultValues[field.id] = [];
                        }
                    } else if (
                        Array.isArray(state.formData[field.id]) &&
                        state.formData[field.id].length > 0
                    ) {
                        // For existing repeating sections, ensure default values are set for each item
                        const items = [...state.formData[field.id]];
                        let updated = false;

                        items.forEach((item, index) => {
                            field.fields.forEach((nestedField) => {
                                if (
                                    nestedField.defaultValue !== undefined &&
                                    (item[nestedField.id] === undefined ||
                                        item[nestedField.id] === null)
                                ) {
                                    // Set default value for this nested field
                                    if (!updated) {
                                        updated = true;
                                        defaultValues[field.id] = [...items];
                                    }
                                    defaultValues[field.id][index][nestedField.id] =
                                        nestedField.defaultValue;
                                }
                            });
                        });
                    }
                }
            });
        });

        // Only update if there are default values to set
        if (Object.keys(defaultValues).length > 0) {
            updateFormData(defaultValues);
        }
    };


    // Update form data when initialData changes
    useEffect(() => {
        // Log repeating section data in initialData for debugging
        if (initialData) {
            setInitiationInProgress(true);
            Object.entries(initialData).forEach(([key, value]) => {
            });

            updateFormData(initialData);

            // Log form data after update for debugging
            setTimeout(() => {
                Object.entries(state.formData).forEach(([key, value]) => {
                });
            }, 0);
        } else {
            // If no initialData is provided, initialize with default values
            initializeFormDataWithDefaults();
        }
    }, [initialData]);

    // Initialize form with default values on mount
    useEffect(() => {
        initializeFormDataWithDefaults();
    }, [schema]);

    // Clear fields in the current step only
    const clearFields = () => {
        dispatch({type: FormActionType.CLEAR_CURRENT_STEP_FIELDS, schema});
    };

    return (
        <FormContext.Provider
            value={{
                schema,
                state,
                updateField,
                clearField,
                validateField,
                validateCurrentStep,
                validateAllSteps,
                clearFields,
                nextStep,
                prevStep,
                goToStep,
                submitForm,
                saveDraft,
                proceedToNextDraft,
                saveDraftAllField,
                resetForm,
                evaluateVisibility,
                evaluateEditability,
                getCurrentStepFields,
                updateFormData,
                entityType,
                dispatch,
                inlineProcessState,
                dispatchInlineProcess,
                evaluateJavaScriptExpression,
                setInitiationInProgress,
                initiationInProgress,
                isFormSubmitted,

                
            }}
        >
            {children}
        </FormContext.Provider>
    );
};
// Hook for using the form context
export const useForm = () => {
    const context = FormContext && useContext(FormContext);
    if (context === undefined) {
        throw new Error("useForm must be used within a FormProvider");
    }
    return context;
};
