import React, {useState, useEffect} from "react";
import Input from "../Inputs/Input/Input.tsx";
import ReactDOM from "react-dom";
import SearchableSelectInput from "../Inputs/SearchableSelectInput/SearchableSelectInput.tsx";
import SelectInput from "../Inputs/SelectInput/SelectInput.tsx";
import {
    FileField,
    AttachmentField,
    SelectField,
    TextField,
    UrlField,
    TextareaField,
    TelField,
    EmailField,
    NumberField,
    RadioField,
    MultiselectField,
    SearchableSelectField,
    SearchableMultiselectField,
    CheckboxField,
    CheckboxGroupField,
    RadioGroupField,
    CurrencyField,
    DateField,
    PasswordField,
    TimeField,
    TimeRangeField,
    RangeField,
    HiddenField,
    DateRangeField,
    Validation,
} from "../../utilities/model/field.model.ts";
import Button from "../Buttons/Button.tsx";
import {Delete} from "../../utilities/assets/shared.assets.ts";
import {
    FIELD_TYPE_PROPERTIES,
    OPTION_BASED_TYPES,
    RADIO_CHECKBOX_ALLOWED_PROPERTIES, setYesNoOption
} from "../../../core/utilities/constants/core.constant.ts";
import {
    DataSourceType,
    FieldTypes,
    LayoutType,
    TriggerEvent,
    ValidationRule
} from "../../../core/utilities/enums/core.enum.ts";
import {STRINGS} from "../../../core/utilities/constants/strings.tsx";
import Overlay from "../Overlay/Overlay.tsx";

// FormField union type
type FormField =
    | FileField
    | AttachmentField
    | SelectField
    | TextField
    | UrlField
    | TextareaField
    | TelField
    | EmailField
    | NumberField
    | RadioField
    | MultiselectField
    | SearchableSelectField
    | SearchableMultiselectField
    | CheckboxField
    | CheckboxGroupField
    | RadioGroupField
    | CurrencyField
    | DateField
    | PasswordField
    | TimeField
    | TimeRangeField
    | RangeField
    | HiddenField
    | DateRangeField;

// Props interface
interface EditFormFieldProps {
    open: boolean;
    onClose: () => void;
    field?: FormField | null;
    onSave: (field: FormField, sectionId: string) => void;
    sectionId: string;
}


// Helper function to get allowed properties
const getAllowedProperties = (type: string): string[] => {
    if (type.toUpperCase() === FieldTypes.RADIO || type.toUpperCase() === FieldTypes.CHECKBOX) {
        return RADIO_CHECKBOX_ALLOWED_PROPERTIES;
    }
    return [
        ...FIELD_TYPE_PROPERTIES.BASE,
        ...(FIELD_TYPE_PROPERTIES[type.toUpperCase()] || []),
    ];
};

// Utility function to normalize values to empty strings
const normalizeString = (value: any, defaultValue: any = ""): string => {
    if (value === undefined || value === null) return defaultValue;
    return String(value);
};

// Utility function to normalize nested objects
const normalizeObject = (obj: any, defaultObj: any): any => {
    const result = {...defaultObj};
    for (const key in defaultObj) {
        const valueFromObj = obj?.[key];

        if (
            typeof defaultObj[key] === "object" &&
            defaultObj[key] !== null &&
            !Array.isArray(defaultObj[key])
        ) {
            result[key] = normalizeObject(valueFromObj || {}, defaultObj[key]);

        } else if (Array.isArray(defaultObj[key])) {
            result[key] = Array.isArray(valueFromObj) ? valueFromObj : defaultObj[key];

        } else if (typeof defaultObj[key] === "string") {
            if (typeof valueFromObj === "object") {
                // Special handling: string in default, but object in value
                result[key] = JSON.stringify(valueFromObj, null, 2);
            } else {
                result[key] = normalizeString(valueFromObj, defaultObj[key]);
            }

        } else {
            result[key] = normalizeString(valueFromObj, defaultObj[key]);
        }
    }
    return result;
};


const EditFormEdit: React.FC<EditFormFieldProps> = ({
                                                        open,
                                                        onClose,
                                                        field,
                                                        onSave,
                                                        sectionId,
                                                    }) => {
    // Helper function to check if a field is modifiable
    const isFieldModifiable = (fieldName: string): boolean => {
        // If modifiableAttributes is empty or not defined, all fields are modifiable
        if (!field?.modifiableAttributes || field.modifiableAttributes.length === 0) {
            return true;
        }
        // If modifiableAttributes is defined, only fields in the list are modifiable
        return field.modifiableAttributes.includes(fieldName);
    };
    const defaultField: FormField = {
        id: "",
        type: "",
        name: "",
        label: "",
        title: "",
        defaultValue: "",
        inLineProcessId: "",
        inLineProcessText: "",
        isSystemField: false,
        modifiableAttributes: [],
        description: "",
        hidden: "false",
        placeholder: "",
        helperText: [],
        dependsOn: [],
        cssClass: "",
        layout: {
            columnCount: "1",
            labelPosition: "top",
            alignment: "vertical",
        },
        validations: [],
        visibility: "",
        editability: "",
        conditionalDisplay: "",
        validateOnlyIf: "",
        inlineProcessTrigger: "",
        formula: "",
        fields: [],
        min: "",
        max: "",
        step: "",
        disabled: "",
        readOnlyDisplay: "",
        formatter: "",
        selectAll: "false",
        allowCreate: "false",
        createLabel: "",
        displayFields: [],
        maxSelections: "",
        accept: "",
        multiple: false,
        currencyCode: "",
        minDate: "",
        maxDate: "",
        format: "",
        minLength: "",
        maxLength: "",
        showStrengthIndicator: "false",
        minTime: "",
        maxTime: "",
        defaultStartTime: "",
        defaultEndTime: "",
        defaultMinValue: "",
        defaultMaxValue: "",
        defaultStartDate: "",
        defaultEndDate: "",
        checkedValue: "",
        uncheckedValue: "",
        options: [],
        dataSource: {
            type: DataSourceType.STATIC,
            dependsOn: [],
            data: [],
            endpoint: "",
            method: DataSourceType.GET,
            searchParam: "",
            minChars: 0,
            debounceMs: 0,
            bodyParams: "",
            responseMapping: {
                items: [],
                value: "",
                label: "",
                description: "",
            },
        },
    };

    const [editedField, setEditedField] = useState<any>(defaultField);
    const [showOptionsEditor, setShowOptionsEditor] = useState(false);
    const [validationErrors, setValidationErrors] = useState<
        Record<string, string>
    >({});

    const [searchableSelectField, setSearchableSelectField] =
        useState<string>("false");
    const [multiSelectField, setMultiSelectField] =
        useState<string>("false");
    const [paginationEnable, setPaginationEnable] =
        useState<string>("false");
    const [pageSize, setPageSize] =
        useState<string>("100");
    const [debugOptions, setDebugOptions] = useState<string>("");

    useEffect(() => {

        if (field) {
            console.log("Editing field:", field);
            const normalizedField = normalizeObject(field, defaultField);
            const fieldWithOptions = {...defaultField, ...normalizedField};
            console.log("fieldWithOptions", fieldWithOptions)

            if (OPTION_BASED_TYPES.includes(field.type.toUpperCase())) {
                if (
                    field.type.toUpperCase() === FieldTypes.RADIO ||
                    field.type.toUpperCase() === FieldTypes.CHECKBOX ||
                    field.type.toUpperCase() === FieldTypes.CHECKBOXGROUP ||
                    field.type.toUpperCase() === FieldTypes.RADIOGROUP
                ) {
                    fieldWithOptions.options = fieldWithOptions.options || [
                        {value: "yes", label: "Yes", description: "", icon: ""},
                        {value: "no", label: "No", description: "", icon: ""},
                    ];
                    delete fieldWithOptions.dataSource;
                } else {
                    if (!fieldWithOptions.dataSource) {
                        fieldWithOptions.dataSource = {
                            type: DataSourceType.STATIC,
                            dependsOn: [],
                            data: [],
                            endpoint: "",
                            method: "GET",
                            searchParam: "",
                            minChars: 0,
                            debounceMs: 0,
                            bodyParams: "",
                            responseMapping: {
                                items: [],
                                value: "",
                                label: "",
                                description: "",
                            },
                        };
                    }
                    if (!fieldWithOptions.dataSource.data) {
                        fieldWithOptions.dataSource.data = [];
                    }
                    if (!Array.isArray(fieldWithOptions.dataSource.dependsOn)) {
                        fieldWithOptions.dataSource.dependsOn = [];
                    }
                    if (!fieldWithOptions.dataSource.type) {
                        fieldWithOptions.dataSource.type = DataSourceType.STATIC;
                    }
                    if (fieldWithOptions.key) {
                        if (fieldWithOptions.dataSource.type === DataSourceType.KEY_VALUE) {
                            fieldWithOptions.dataSource.key = fieldWithOptions.key;
                        }
                        delete fieldWithOptions.key;
                    }
                    // Convert bodyParams to string if it's an object
                    console.log(
                        "fieldWithOptions.dataSource.bodyParams", fieldWithOptions.dataSource.bodyParams
                    )
                    fieldWithOptions.dataSource.bodyParams =
                        typeof fieldWithOptions.dataSource.bodyParams === "object" &&
                        fieldWithOptions.dataSource.bodyParams !== null
                            ? JSON.stringify(fieldWithOptions.dataSource.bodyParams, null, 2)
                            : fieldWithOptions.dataSource.bodyParams || "";
                }
                setEditedField(fieldWithOptions);
                setShowOptionsEditor(
                    OPTION_BASED_TYPES.includes(field.type.toUpperCase())
                );

                if (fieldWithOptions.dataSource?.data?.length > 0) {
                    setDebugOptions(
                        JSON.stringify(fieldWithOptions.dataSource.data, null, 2)
                    );
                } else if (fieldWithOptions.options?.length > 0) {
                    setDebugOptions(JSON.stringify(fieldWithOptions.options, null, 2));
                }
            } else {
                console.log("else fieldWithOptions", fieldWithOptions)
                setEditedField(fieldWithOptions);
                setShowOptionsEditor(false);
                setDebugOptions("");
            }

            console.log("Normalized field:", fieldWithOptions);
        } else {
            resetForm();
        }
    }, [field, open]);

    const resetForm = () => {
        setEditedField(defaultField);
        setShowOptionsEditor(false);
        setValidationErrors({});
        setDebugOptions("");
    };

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >
    ) => {
        const {name, value} = e.target;
        if (name.includes(".")) {
            const [parent, ...rest] = name.split(".");
            const lastKey = rest.pop()!;
            setEditedField((prev) => {
                const updated = {...prev};
                let current = updated[parent] || (updated[parent] = {});
                for (const key of rest) {
                    current = current[key] || (current[key] = {});
                }
                if (parent === "dataSource" && lastKey === "dependsOn") {
                    current[lastKey] = value
                        ? value.split(",").map((id) => id.trim())
                        : [];
                } else {
                    current[lastKey] = value || "";
                }
                if (parent === "dataSource" && lastKey === "type") {
                    if (value === DataSourceType.KEY_VALUE) {
                        if (!current.key) {
                            current.key = "";
                        }
                    } else {
                        delete current.key;
                    }
                }
                return updated;
            });
        } else if (name === "dependsOn") {
            const dependsOn = value ? value.split(",").map((id) => id.trim()) : [];
            setEditedField((prev) => ({...prev, dependsOn}));
        } else if (name === "displayFields") {
            const displayFields = value
                ? value.split(",").map((id) => id.trim())
                : [];
            setEditedField((prev) => ({...prev, displayFields}));
        } else {
            setEditedField((prev) => {
                const updated = {...prev, [name]: value || ""};

                if (name === "id" && !prev.name) {
                    updated.name = value;
                }

                return updated;
            });
        }
    };

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {name, checked} = e.target;
        if (name.includes(".")) {
            const [parent, ...rest] = name.split(".");
            const lastKey = rest.pop()!;
            setEditedField((prev) => {
                const updated = {...prev};
                let current = updated[parent] || (updated[parent] = {});
                for (const key of rest) {
                    current = current[key] || (current[key] = {});
                }
                current[lastKey] = checked;
                return updated;
            });
        } else {
            setEditedField((prev) => ({...prev, [name]: checked.toString()}));
        }
    };

    const addOption = () => {
        setEditedField((prev) => {
            const newOptions = [
                ...(prev.dataSource?.data || prev.options || []),
                {value: "", label: "", description: "", icon: ""},
            ];
            setDebugOptions(JSON.stringify(newOptions, null, 2));
            return {
                ...prev,
                ...(prev.dataSource
                    ? {
                        dataSource: {
                            ...prev.dataSource,
                            data: newOptions,
                        },
                    }
                    : {options: newOptions}),
            };
        });
    };

    const updateOption = (
        index: number,
        key: any,
        value: string
    ) => {
        if (editedField.dataSource?.data) {
            const updatedOptions = [...editedField.dataSource.data];
            updatedOptions[index] = {...updatedOptions[index], [key]: value || ""};
            setEditedField((prev) => {
                setDebugOptions(JSON.stringify(updatedOptions, null, 2));
                return {
                    ...prev,
                    dataSource: {
                        ...prev.dataSource,
                        data: updatedOptions,
                    },
                };
            });
        } else if (editedField.options) {
            const updatedOptions = [...editedField.options];
            updatedOptions[index] = {...updatedOptions[index], [key]: value || ""};
            setEditedField((prev) => {
                setDebugOptions(JSON.stringify(updatedOptions, null, 2));
                return {
                    ...prev,
                    options: updatedOptions,
                };
            });
        }
    };

    const removeOption = (index: number) => {
        if (editedField.dataSource?.data) {
            const newOptions = editedField.dataSource.data.filter(
                (_, i) => i !== index
            );
            setDebugOptions(JSON.stringify(newOptions, null, 2));
            setEditedField((prev) => ({
                ...prev,
                dataSource: {
                    ...prev.dataSource,
                    data: newOptions,
                },
            }));
        } else if (editedField.options) {
            const newOptions = editedField.options.filter((_, i) => i !== index);
            setDebugOptions(JSON.stringify(newOptions, null, 2));
            setEditedField((prev) => ({
                ...prev,
                options: newOptions,
            }));
        }
    };

    const addValidation = () => {
        const newValidation: Validation = {
            type: ValidationRule.REQUIRED,
            value: "",
            message: STRINGS.THIS_FIELD_IS_REQUIRED,
        };
        setEditedField((prev) => ({
            ...prev,
            validations: [...(prev.validations || []), newValidation],
        }));
    };

    const updateValidation = (
        index: number,
        key: keyof Validation,
        value: string
    ) => {
        const updated = [...(editedField.validations || [])];
        updated[index] = {...updated[index], [key]: value || ""};
        setEditedField((prev) => ({...prev, validations: updated}));
    };

    const removeValidation = (index: number) => {
        setEditedField((prev) => ({
            ...prev,
            validations: prev.validations?.filter((_, i) => i !== index),
        }));
    };

    const addHelperText = () => {
        setEditedField((prev) => ({
            ...prev,
            helperText: Array.isArray(prev.helperText) 
                ? [...prev.helperText, ""] 
                : prev.helperText ? [prev.helperText, ""] : [""],
        }));
    };

    const updateHelperText = (index: number, value: string) => {
        setEditedField((prev) => {
            const helperTextArray = Array.isArray(prev.helperText) 
                ? [...prev.helperText] 
                : prev.helperText ? [prev.helperText] : [];

            helperTextArray[index] = value;

            return {
                ...prev,
                helperText: helperTextArray,
            };
        });
    };

    const removeHelperText = (index: number) => {
        setEditedField((prev) => {
            const helperTextArray = Array.isArray(prev.helperText) 
                ? [...prev.helperText] 
                : prev.helperText ? [prev.helperText] : [];

            return {
                ...prev,
                helperText: helperTextArray.filter((_, i) => i !== index),
            };
        });
    };

    const validateForm = (): boolean => {
        const errors: Record<string, string> = {};
        const {
            id,
            label,
            type,
            dataSource,
            options,
            inLineProcessId,
            inlineProcessTrigger,
            inLineProcessText
        } = editedField;

        if (!id?.trim()) errors.id = STRINGS.ID_IS_REQUIRED;
        if (!label?.trim()) errors.label = STRINGS.LABEL_IS_REQUIRED;
        if (!type?.trim()) errors.type = STRINGS.TYPE_IS_REQUIRED;

        // Validate inline process fields
        if (inLineProcessId?.trim()) {
            if (!inlineProcessTrigger) {
                errors.inlineProcessTrigger = STRINGS.INLINE_PROCESS_TRIGGER_IS_REQUIRED;
            }

            if (inlineProcessTrigger === TriggerEvent.ON_CLICK  && !inLineProcessText?.trim()) {
                errors.inLineProcessText = STRINGS.THIS_PROCESS_BUTTON_IS_REQUIRED;
            }
        }

        const fieldType = type?.toUpperCase();
        if (OPTION_BASED_TYPES.includes(fieldType)) {
            if (
                fieldType === FieldTypes.RADIO ||
                fieldType === FieldTypes.CHECKBOX ||
                fieldType === FieldTypes.CHECKBOXGROUP ||
                fieldType === FieldTypes.RADIOGROUP
            ) {
                if (options?.some((opt) => !opt.value?.trim() || !opt.label?.trim())) {
                    errors.options = STRINGS.ALL_OPTIONS_MUST_HAVE_BOTH_VALUE;
                }
            } else if (dataSource?.type === DataSourceType.STATIC) {
                if (
                    dataSource.data?.some(
                        (opt) => !opt.value?.trim() || !opt.label?.trim()
                    )
                ) {
                    errors.options = STRINGS.ALL_OPTIONS_MUST_HAVE_BOTH_VALUE;
                }
            }
        }

        if (editedField.validations?.length) {
            editedField.validations.forEach((validation, index) => {
                if (!validation.type?.trim()) {
                    errors[`validation-${index}-type`] = STRINGS.VALIDATION_TYPE_IS_REQUIRED;
                }
                if (!validation.message?.trim()) {
                    errors[`validation-${index}-message`] = STRINGS.ERROR_MSG_IS_REQUIRED;
                }
            });
        }

        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSave = () => {
        if (!validateForm()) {
            return;
        }

        const fieldToSave = JSON.parse(JSON.stringify(editedField));
        const allowedProperties = getAllowedProperties(fieldToSave.type);

        if (OPTION_BASED_TYPES.includes(fieldToSave.type.toUpperCase())) {
            if (
                fieldToSave.type.toUpperCase() === FieldTypes.RADIO ||
                fieldToSave.type.toUpperCase() === FieldTypes.CHECKBOX ||
                fieldToSave.type.toUpperCase() === FieldTypes.CHECKBOXGROUP ||
                fieldToSave.type.toUpperCase() === FieldTypes.RADIOGROUP
            ) {
                fieldToSave.options = fieldToSave.options || [
                    {value: "yes", label: "Yes", description: "", icon: ""},
                    {value: "no", label: "No", description: "", icon: ""},
                ];
                fieldToSave.options = fieldToSave.options
                    .filter((opt: any) => opt.value?.trim() || opt.label?.trim())
                    .map((opt: any) => ({
                        value: normalizeString(opt.value?.trim()),
                        label: normalizeString(opt.label?.trim()),
                        description: normalizeString(opt.description?.trim()),
                        icon: normalizeString(opt.icon?.trim()),
                    }));
                delete fieldToSave.dataSource;
                delete fieldToSave.key;
            } else {
                fieldToSave.dataSource = fieldToSave.dataSource || {
                    type: DataSourceType.STATIC,
                    dependsOn: [],
                    data: [],
                    endpoint: "",
                    method: DataSourceType.GET,
                    searchParam: "",
                    minChars: 0,
                    debounceMs: 0,
                    bodyParams: {},
                    responseMapping: {
                        items: [],
                        value: "",
                        label: "",
                        description: "",
                    },
                };
                fieldToSave.dataSource.data = fieldToSave.dataSource.data || [];
                fieldToSave.dataSource.dependsOn = Array.isArray(
                    fieldToSave.dataSource.dependsOn
                )
                    ? fieldToSave.dataSource.dependsOn
                    : [];
                fieldToSave.dataSource.data = fieldToSave.dataSource.data
                    .filter((opt: any) => opt.value?.trim() || opt.label?.trim())
                    .map((opt: any) => ({
                        value: normalizeString(opt.value?.trim()),
                        label: normalizeString(opt.label?.trim()),
                        description: normalizeString(opt.description?.trim()),
                    }));
                fieldToSave.dataSource.type = normalizeString(
                    fieldToSave.dataSource.type
                );

                // Convert minChars and debounceMs to numbers
                fieldToSave.dataSource.minChars = fieldToSave.dataSource.minChars
                    ? Number(fieldToSave.dataSource.minChars)
                    : 0;
                fieldToSave.dataSource.debounceMs = fieldToSave.dataSource.debounceMs
                    ? Number(fieldToSave.dataSource.debounceMs)
                    : 0;

                // Parse bodyParams to JSON object if it's a valid JSON string
                if (fieldToSave.dataSource.bodyParams) {
                    try {
                        fieldToSave.dataSource.bodyParams = JSON.parse(
                            fieldToSave.dataSource.bodyParams
                        );
                    } catch (e) {
                        fieldToSave.dataSource.bodyParams = {};
                    }
                } else {
                    fieldToSave.dataSource.bodyParams = {};
                }

                // Ensure responseMapping.items is an array
                if (fieldToSave.dataSource.responseMapping) {
                    fieldToSave.dataSource.responseMapping.items =
                        fieldToSave.dataSource.responseMapping.items || [];
                }

                if (fieldToSave.dataSource.type === DataSourceType.KEY_VALUE) {
                    if (fieldToSave.key) {
                        fieldToSave.dataSource.key = normalizeString(fieldToSave.key);
                        delete fieldToSave.key;
                    }
                    if (!fieldToSave.dataSource.key) {
                        fieldToSave.dataSource.key = "";
                    }
                } else {
                    delete fieldToSave.dataSource.key;
                    delete fieldToSave.key;
                }
                if (fieldToSave.dataSource.type !== DataSourceType.API) {
                    delete fieldToSave.dataSource.bodyParams;
                }
                delete fieldToSave.options;
            }
        } else {
            delete fieldToSave.dataSource;
            delete fieldToSave.options;
            delete fieldToSave.key;
        }

        const filteredFieldToSave: FormField = {
            id: normalizeString(fieldToSave.id),
            type: normalizeString(fieldToSave.type),
            name: normalizeString(fieldToSave.name),
            label: normalizeString(fieldToSave.label),
        };

        // Handle inLineProcessId and inLineProcessText properties
        if (fieldToSave.inLineProcessId) {
            fieldToSave.inLineProcessId = fieldToSave.inLineProcessId;
        }
        if (fieldToSave.inLineProcessText) {
            fieldToSave.inLineProcessText = fieldToSave.inLineProcessText;
        }
        if (fieldToSave.validateOnlyIf) {
            fieldToSave.validateOnlyIf = fieldToSave.validateOnlyIf;
        }
        for (const key of allowedProperties) {
            if (key === "dependsOn" && allowedProperties.includes("dependsOn")) {
                filteredFieldToSave.dependsOn = Array.isArray(fieldToSave.dependsOn)
                    ? fieldToSave.dependsOn
                    : [];
            } else if (
                key === "displayFields" &&
                allowedProperties.includes("displayFields")
            ) {
                filteredFieldToSave.displayFields = Array.isArray(
                    fieldToSave.displayFields
                )
                    ? fieldToSave.displayFields
                    : [];
            } else if (key === "layout" && allowedProperties.includes("layout")) {
                const defaultLayout = {
                    columnCount: "1",
                    labelPosition: "top",
                    ...(fieldToSave.type.toUpperCase() === FieldTypes.RADIO ||
                    fieldToSave.type.toUpperCase() === FieldTypes.CHECKBOX
                        ? {alignment: "vertical"}
                        : {}),
                };
                filteredFieldToSave.layout = normalizeObject(
                    fieldToSave.layout || {},
                    defaultLayout
                );
            } else if (
                key === "validations" &&
                allowedProperties.includes("validations")
            ) {
                filteredFieldToSave.validations = Array.isArray(fieldToSave.validations)
                    ? fieldToSave.validations.map((val: any) => ({
                        type: normalizeString(val.type),
                        value: val.value !== undefined ? val.value : "",
                        message: normalizeString(val.message),
                    }))
                    : [];
            } else if (
                key === "helperText" &&
                allowedProperties.includes("helperText")
            ) {
                filteredFieldToSave.helperText = Array.isArray(fieldToSave.helperText)
                    ? fieldToSave.helperText.filter(text => text.trim() !== "")
                    : fieldToSave.helperText && fieldToSave.helperText.trim() !== ""
                        ? [fieldToSave.helperText]
                        : [];
            } else if (
                key === "dataSource" &&
                fieldToSave.type.toUpperCase() !== FieldTypes.RADIO &&
                fieldToSave.type.toUpperCase() !== FieldTypes.CHECKBOX &&
                fieldToSave.type.toUpperCase() !== FieldTypes.CHECKBOXGROUP &&
                fieldToSave.type.toUpperCase() !== FieldTypes.RADIOGROUP &&
                allowedProperties.includes("dataSource")
            ) {
                filteredFieldToSave.dataSource = fieldToSave.dataSource;
            } else if (
                key === "options" &&
                (fieldToSave.type.toUpperCase() === FieldTypes.RADIO ||
                    fieldToSave.type.toUpperCase() === FieldTypes.CHECKBOX ||
                    fieldToSave.type.toUpperCase() === FieldTypes.CHECKBOXGROUP ||
                    fieldToSave.type.toUpperCase() === FieldTypes.RADIOGROUP) &&
                allowedProperties.includes("options")
            ) {
                filteredFieldToSave.options = fieldToSave.options;
            } else if (fieldToSave.type.toUpperCase() === FieldTypes.REPEATING_SECTION && key === "fields") {
                filteredFieldToSave[key] = fieldToSave[key];

            } else if (fieldToSave.type.toUpperCase() === FieldTypes.REPEATING_SECTION && key === "label") {
                filteredFieldToSave['title'] = fieldToSave[key];

            } else if (allowedProperties.includes(key)) {
                // Fix: convert string 'true'/'false' to boolean for boolean keys
                const BOOLEAN_KEYS = [
                    "isSystemField",
                ];
                let value = fieldToSave[key];
                if (BOOLEAN_KEYS.includes(key)) {
                    if (typeof value === "string") {
                        value = value === "true";
                    }
                }
                filteredFieldToSave[key] = value;
            }
        }

        Object.keys(filteredFieldToSave).forEach((key) => {
            if (!allowedProperties.includes(key)) {
                delete filteredFieldToSave[key];
            }
        });
        console.log("Edited field:", editedField);
        console.log("Field to save:", filteredFieldToSave);
        onSave(filteredFieldToSave, sectionId);
        onClose();
    };
    // Dynamically build validation options based on field type
    const getValidationOptions = () => {
        const options = [
            { label: STRINGS.REQUIRED, value: ValidationRule.REQUIRED },
            { label: STRINGS.MIN_LENGTH, value: ValidationRule.MIN_LENGTH },
            { label: STRINGS.MAX_LENGTH, value: ValidationRule.MAX_LENGTH },
            { label: STRINGS.PATTERN, value: ValidationRule.PATTERN },
            { label: STRINGS.MIN_VALUE, value: ValidationRule.MIN_VALUE },
            { label: STRINGS.MAX_VALUE, value: ValidationRule.MAX_VALUE },
        ];
        if (editedField.type === FieldTypes.SELECT || editedField.type === FieldTypes.SELECT_SEARCH) {
            options.push({
                label: ValidationRule.UNIQUE_IN_REPEATING_SECTION,
                value: ValidationRule.UNIQUE_IN_REPEATING_SECTION,
            });
        }
        return options;
    };
    const renderFieldTypeSpecificSettings = () => {
        const type = editedField.type.toUpperCase();

        switch (type) {
            case FieldTypes.SELECT:
            case FieldTypes.MULTISELECT:
            case FieldTypes.SELECT_SEARCH:
            case FieldTypes.MULTI_SELECT_SEARCH:
                return (
                    <div className="field-section">
                        <h3>{type} {STRINGS.FIELD_SETTINGS}</h3>
                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-selectAll" className="field-label">
                                    {STRINGS.SELECT_ALL}
                                </label>
                                <Input
                                    type="text"
                                    name="selectAll"
                                    value={editedField.selectAll}
                                    onChange={handleChange}
                                    disabled={!isFieldModifiable("dataSource")}
                                />
                            </div>
                            <div className="field-container">
                                <label htmlFor="field-allowCreate" className="field-label">
                                    {STRINGS.ALLOW_CREATE}
                                </label>
                                <Input
                                    type="text"
                                    name="allowCreate"
                                    value={editedField.allowCreate}
                                    onChange={handleChange}
                                    disabled={!isFieldModifiable("dataSource")}
                                />
                            </div>
                        </div>
                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-createLabel" className="field-label">
                                    {STRINGS.CREATE_LABEL}
                                </label>
                                <Input
                                    type="text"
                                    name="createLabel"
                                    value={editedField.createLabel}
                                    onChange={handleChange}
                                    disabled={!isFieldModifiable("dataSource")}
                                />
                            </div>
                            <div className="field-container">
                                <label htmlFor="field-maxSelections" className="field-label">
                                    {STRINGS.MAX_SELECTION}
                                </label>
                                <Input
                                    type="text"
                                    name="maxSelections"
                                    value={editedField.maxSelections}
                                    onChange={handleChange}
                                    disabled={!isFieldModifiable("dataSource")}
                                />
                            </div>
                        </div>
                        <div className="field-container">
                            <label htmlFor="field-displayFields" className="field-label">
                                {STRINGS.DISPLAY_FIELDS}
                            </label>
                            <Input
                                type="text"
                                name="displayFields"
                                value={editedField.displayFields.join(",")}
                                onChange={handleChange}
                                placeholder="Comma-separated field names"
                                disabled={!isFieldModifiable("dataSource")}
                            />
                        </div>
                    </div>
                );
            case FieldTypes.TEXT:
                return (
                    <div className="field-section">
                        <h3>{STRINGS.TEXT_FIELD_SETTING}</h3>
                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-min" className="field-label">
                                    {STRINGS.MIN}
                                </label>
                                <Input
                                    type="text"
                                    name="min"
                                    value={editedField.min}
                                    onChange={handleChange}
                                    disabled={!isFieldModifiable("dataSource")}
                                />
                            </div>
                            <div className="field-container">
                                <label htmlFor="field-max" className="field-label">
                                    {STRINGS.MAX}
                                </label>
                                <Input
                                    type="text"
                                    name="max"
                                    value={editedField.max}
                                    onChange={handleChange}
                                    disabled={!isFieldModifiable("dataSource")}
                                />
                            </div>
                        </div>
                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-step" className="field-label">
                                    {STRINGS.STEP}
                                </label>
                                <Input
                                    type="text"
                                    name="step"
                                    value={editedField.step}
                                    onChange={handleChange}
                                    disabled={!isFieldModifiable("dataSource")}
                                />
                            </div>
                            <div className="field-container">
                                <label htmlFor="field-disabled" className="field-label">
                                    {STRINGS.DISABLE}
                                </label>
                                <Input
                                    type="text"
                                    name="disabled"
                                    value={editedField.disabled}
                                    onChange={handleChange}
                                    disabled={!isFieldModifiable("dataSource")}
                                />
                            </div>
                        </div>
                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-readOnlyDisplay" className="field-label">
                                    {STRINGS.READ_ONLY_DISPLAY}
                                </label>
                                <Input
                                    type="text"
                                    name="readOnlyDisplay"
                                    value={editedField.readOnlyDisplay}
                                    onChange={handleChange}
                                    disabled={!isFieldModifiable("dataSource")}
                                />
                            </div>
                            <div className="field-container">
                                <label htmlFor="field-formatter" className="field-label">
                                    {STRINGS.FORMATTER}
                                </label>
                                <Input
                                    type="text"
                                    name="formatter"
                                    value={editedField.formatter}
                                    onChange={handleChange}
                                    disabled={!isFieldModifiable("dataSource")}
                                />
                            </div>
                        </div>
                    </div>
                );
            case FieldTypes.NUMBER:
            case FieldTypes.RANGE:
            case FieldTypes.CURRENCY:
                return (
                    <div className="field-section">
                        <h3>{type} Field Settings</h3>
                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-min" className="field-label">
                                    {STRINGS.MIN}
                                </label>
                                <Input
                                    type="text"
                                    name="min"
                                    value={editedField.min}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="field-container">
                                <label htmlFor="field-max" className="field-label">
                                    {STRINGS.MAX}
                                </label>
                                <Input
                                    type="text"
                                    name="max"
                                    value={editedField.max}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-step" className="field-label">
                                    {STRINGS.STEP}
                                </label>
                                <Input
                                    type="text"
                                    name="step"
                                    value={editedField.step}
                                    onChange={handleChange}
                                />
                            </div>
                            {type === FieldTypes.CURRENCY && (
                                <div className="field-container">
                                    <label htmlFor="field-currencyCode" className="field-label">
                                        {STRINGS.CURRENCY_CODE}
                                    </label>
                                    <Input
                                        type="text"
                                        name="currencyCode"
                                        value={editedField.currencyCode}
                                        onChange={handleChange}
                                    />
                                </div>
                            )}
                        </div>
                        {type === FieldTypes.CURRENCY  && (
                            <div className="field-group field-row">
                                <div className="field-container">
                                    <label htmlFor="field-formatter" className="field-label">
                                        {STRINGS.FORMATTER}
                                    </label>
                                    <Input
                                        type="text"
                                        name="formatter"
                                        value={editedField.formatter}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                        )}
                        {type === FieldTypes.RANGE  && (
                            <div className="field-group field-row">
                                <div className="field-container">
                                    <label
                                        htmlFor="field-defaultMinValue"
                                        className="field-label"
                                    >
                                        {STRINGS.DEFAULT_MIN_VALUE}
                                    </label>
                                    <Input
                                        type="text"
                                        name="defaultMinValue"
                                        value={editedField.defaultMinValue}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div className="field-container">
                                    <label
                                        htmlFor="field-defaultMaxValue"
                                        className="field-label"
                                    >
                                        {STRINGS.DEFAULT_MAX_VALUE}
                                    </label>
                                    <Input
                                        type="text"
                                        name="defaultMaxValue"
                                        value={editedField.defaultMaxValue}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                );
            case FieldTypes.CHECKBOX :
                return (
                    <div className="field-section">
                        <h3>Checkbox Settings</h3>
                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-checkedValue" className="field-label">
                                    {STRINGS.CHECKED_VALUE}
                                </label>
                                <Input
                                    type="text"
                                    name="checkedValue"
                                    value={editedField.checkedValue || ""}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="field-container">
                                <label htmlFor="field-uncheckedValue" className="field-label">
                                    {STRINGS.UNCHECKED_VALUE}
                                </label>
                                <Input
                                    type="text"
                                    name="uncheckedValue"
                                    value={editedField.uncheckedValue || ""}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </div>
                );
            case FieldTypes.CHECKBOXGROUP :
                return (
                    <div className="field-section">
                        <h3>{STRINGS.CHECKBOX_GROUP_SETTINGS}</h3>
                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-maxSelections" className="field-label">
                                    {STRINGS.MAX_SELECTION}
                                </label>
                                <Input
                                    type="text"
                                    name="maxSelections"
                                    value={editedField.maxSelections || ""}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </div>
                );
            case FieldTypes.FILE || FieldTypes.ATTACHMENT:
                return (
                    <div className="field-section">
                        <h3>{STRINGS.FILE_UPLOAD_SETTINGS}</h3>
                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-accept" className="field-label">
                                    {STRINGS.ACCEPTED_FILE_TYPES}
                                </label>
                                <Input
                                    type="text"
                                    name="accept"
                                    placeholder={STRINGS.ACCEPTED_FILE_TYPES_PLACEHOLDER}
                                    value={editedField.accept || ""}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="field-container">
                                <label htmlFor="field-maxNumberOfFiles" className="field-label">
                                    {STRINGS.MAX_NUMBER_OF_FILES}
                                </label>
                                <Input
                                    type="text"
                                    name="maxNumberOfFiles"
                                    value={editedField.maxNumberOfFiles || ""}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                        <div className="field-container checkbox-container">
                            <input
                                type="checkbox"
                                name="multiple"
                                className="field-checkbox"
                                checked={!!editedField.multiple}
                                onChange={handleCheckboxChange}
                            />
                            <label htmlFor="field-multiple" className="checkbox-label">
                                {STRINGS.ALLOW_MULTI_FILES}
                            </label>
                        </div>
                    </div>
                );
            case FieldTypes.DATE:
            case FieldTypes.DATE_RANGE_PICKER:
                return (
                    <div className="field-section">
                        <h3>{type === FieldTypes.DATE ? "Date" : "Date Range"} {STRINGS.SETTINGS}</h3>
                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-minDate" className="field-label">
                                    {STRINGS.MIN_DATE}
                                </label>
                                <Input
                                    type="text"
                                    name="minDate"
                                    value={editedField.minDate}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="field-container">
                                <label htmlFor="field-maxDate" className="field-label">
                                    {STRINGS.MAX_DATE}
                                </label>
                                <Input
                                    type="text"
                                    name="maxDate"
                                    value={editedField.maxDate}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-format" className="field-label">
                                    {STRINGS.FORMAT}
                                </label>
                                <Input
                                    type="text"
                                    name="format"
                                    value={editedField.format}
                                    onChange={handleChange}
                                />
                            </div>
                            {type === FieldTypes.DATE_RANGE_PICKER && (
                                <>
                                    <div className="field-container">
                                        <label
                                            htmlFor="field-defaultStartDate"
                                            className="field-label"
                                        >
                                            {STRINGS.DEFAULT_START_DATE}
                                        </label>
                                        <Input
                                            type="text"
                                            name="defaultStartDate"
                                            value={editedField.defaultStartDate}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="field-container">
                                        <label
                                            htmlFor="field-defaultEndDate"
                                            className="field-label"
                                        >
                                            {STRINGS.DEFAULT_END_DATE}
                                        </label>
                                        <Input
                                            type="text"
                                            name="defaultEndDate"
                                            value={editedField.defaultEndDate}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                );
            case FieldTypes.PASSWORD:
                return (
                    <div className="field-section">
                        <h3>Password Settings</h3>
                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-minLength" className="field-label">
                                    {STRINGS.MIN_LENGTH}
                                </label>
                                <Input
                                    type="text"
                                    name="minLength"
                                    value={editedField.minLength}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="field-container">
                                <label htmlFor="field-maxLength" className="field-label">
                                    {STRINGS.MAX_LENGTH}
                                </label>
                                <Input
                                    type="text"
                                    name="maxLength"
                                    value={editedField.maxLength}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                        <div className="field-container checkbox-container">
                            <input
                                type="checkbox"
                                name="showStrengthIndicator"
                                className="field-checkbox"
                                checked={!!editedField.showStrengthIndicator}
                                onChange={handleCheckboxChange}
                            />
                            <label
                                htmlFor="field-showStrengthIndicator"
                                className="checkbox-label"
                            >
                                {STRINGS.SHOW_STRENGTH_INDICATOR}
                            </label>
                        </div>
                    </div>
                );
            case FieldTypes.TIME:
            case FieldTypes.TIMERANGE:
                return (
                    <div className="field-section">
                        <h3>{type === "TIME" ? "Time" : "Time Range"} {STRINGS.SETTINGS}</h3>
                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-minTime" className="field-label">
                                    {STRINGS.MIN_TIME}
                                </label>
                                <Input
                                    type="text"
                                    name="minTime"
                                    value={editedField.minTime}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="field-container">
                                <label htmlFor="field-maxTime" className="field-label">
                                    {STRINGS.MAX_TIME}
                                </label>
                                <Input
                                    type="text"
                                    name="maxTime"
                                    value={editedField.maxTime}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-step" className="field-label">
                                    {STRINGS.STEP}
                                </label>
                                <Input
                                    type="text"
                                    name="step"
                                    value={editedField.step}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="field-container">
                                <label htmlFor="field-format" className="field-label">
                                    {STRINGS.FORMAT}
                                </label>
                                <Input
                                    type="text"
                                    name="format"
                                    value={editedField.format}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                        {type === FieldTypes.TIMERANGE && (
                            <div className="field-group field-row">
                                <div className="field-container">
                                    <label
                                        htmlFor="field-defaultStartTime"
                                        className="field-label"
                                    >
                                        {STRINGS.DEFAULT_START_TIME}
                                    </label>
                                    <Input
                                        type="text"
                                        name="defaultStartTime"
                                        value={editedField.defaultStartTime}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div className="field-container">
                                    <label htmlFor="field-defaultEndTime" className="field-label">

                                        {STRINGS.DEFAULT_END_TIME}
                                    </label>
                                    <Input
                                        type="text"
                                        name="defaultEndTime"
                                        value={editedField.defaultEndTime}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                );

            case FieldTypes.REPEATING_SECTION:
                return (
                    <div className="field-section">
                        <h3>{STRINGS.repeating_section_setting}</h3>
                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-minItems" className="field-label">
                                    {STRINGS.MIN_ITEMS}
                                </label>
                                <Input
                                    type="number"
                                    name="minItems"
                                    value={editedField.minItems || 1}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="field-container">
                                <label htmlFor="field-maxItems" className="field-label">
                                    {STRINGS.MAX_ITEMS}
                                </label>
                                <Input
                                    type="number"
                                    name="maxItems"
                                    value={editedField.maxItems || 10}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-defaultItems" className="field-label">
                                    {STRINGS.DEFAULT_ITEMS}
                                </label>
                                <Input
                                    type="number"
                                    name="defaultItems"
                                    value={editedField.defaultItems || 1}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="field-container">
                                <label htmlFor="field-itemLabelTemplate" className="field-label">
                                    {STRINGS.ITEM_LABEL_TEMPLETE}
                                </label>
                                <Input
                                    type="text"
                                    name="itemLabelTemplate"
                                    value={editedField.itemLabelTemplate || `${editedField.label} #{index}`}
                                    onChange={handleChange}
                                    placeholder="e.g. Item #{index}"
                                />
                            </div>
                        </div>
                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-layout.columnCount" className="field-label">
                                    {STRINGS.COLUMN_COUNT}
                                </label>
                                <Input
                                    type="number"
                                    name="layout.columnCount"
                                    value={editedField.layout?.columnCount || 4}
                                    onChange={handleChange}
                                    min="1"
                                    max="12"
                                />
                            </div>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return ReactDOM.createPortal(
        <Overlay isActive={open} dismisable={onClose}>
            <div className="field-editor-overlay" >
                <div className="field-editor-dialog" onClick={(e) => e.stopPropagation()}>
                    <div className="field-editor-header">
                        <h2>{STRINGS.EDIT_FIELD}</h2>
                        <button className="close-button" onClick={onClose} aria-label="Close">
                            ×
                        </button>
                    </div>

                    <div className="field-editor-content">
                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-id" className="field-label">
                                    {STRINGS.FIELD_ID} <span className="required">*</span>
                                </label>
                                <Input
                                    type="text"
                                    name="id"
                                    value={editedField.id}
                                    onChange={handleChange}
                                    placeholder={STRINGS.ENTER_UNIQUE_FIELD_ID}
                                    required
                                    disabled
                                />
                                {validationErrors.id && (
                                    <div className="error-message">{validationErrors.id}</div>
                                )}
                            </div>
                            <div className="field-container">
                                <label htmlFor="field-type" className="field-label">
                                    {STRINGS.FIELD_TYPE}<span className="required">*</span>
                                </label>
                                <Input
                                    type="text"
                                    name="type"
                                    placeholder="Enter field type"
                                    value={editedField.type}
                                    onChange={handleChange}
                                    disabled={true}
                                />
                                {validationErrors.type && (
                                    <div className="error-message">{validationErrors.type}</div>
                                )}
                            </div>
                        </div>
                        {(
                            editedField.type === FieldTypes.BRANCH ||
                            editedField.type === FieldTypes.CUSTOMER ||
                            editedField.type === FieldTypes.VENDOR ||
                            editedField.type === FieldTypes.EMPLOYEE ||
                            editedField.type === FieldTypes.DEPARTMENT ||
                            editedField.type === FieldTypes.DESIGNATION ||
                            editedField.type === FieldTypes.USER
                        ) && (
                            <div>
                                <div className="field-row-new">
                                    <div className="field-column">
                                        <label
                                            htmlFor="field-predefined-data-source"
                                            className="field-label"
                                        >
                                            {STRINGS.SEARCHABLE_SELECT}
                                        </label>
                                        <SelectInput
                                            options={[
                                                ...setYesNoOption.map((source) => ({
                                                    label: source.label,
                                                    value: source.value,
                                                })),
                                            ]}
                                            value={searchableSelectField}
                                            onChange={setSearchableSelectField}
                                            placeholder={STRINGS.SEARCHABLE_SELECT}
                                            multiSelect={false}
                                        />
                                    </div>
                                    <div style={{width: '47%'}}>
                                        <label
                                            htmlFor="field-predefined-data-source"
                                            className="field-label"
                                        >
                                            {STRINGS.MULTI_SELECT}
                                        </label>
                                        <SelectInput
                                            options={[
                                                ...setYesNoOption.map((source) => ({
                                                    label: source.label,
                                                    value: source.value,
                                                })),
                                            ]}
                                            value={multiSelectField}
                                            onChange={setMultiSelectField}
                                            placeholder={STRINGS.MULTI_SELECT}
                                            multiSelect={false}
                                        />
                                    </div>
                                </div>
                                <div className="field-row-new">
                                    <div className="field-column">
                                        <label
                                            htmlFor="field-predefined-data-source"
                                            className="field-label"
                                        >
                                            {STRINGS.PAGINATION}
                                        </label>
                                        <SelectInput
                                            options={[
                                                ...setYesNoOption.map((source) => ({
                                                    label: source.label,
                                                    value: source.value,
                                                })),
                                            ]}
                                            value={paginationEnable}
                                            onChange={setPaginationEnable}
                                            placeholder={STRINGS.PAGINATION}
                                            multiSelect={false}
                                        />
                                    </div>
                                    <div style={{width: '47%'}}>
                                        <label
                                            htmlFor="field-predefined-data-source"
                                            className="field-label"
                                        >
                                            {STRINGS.PAGE_SIZE}
                                        </label>
                                        <Input
                                            value={pageSize}
                                            onChange={setPageSize}
                                            placeholder={STRINGS.PAGE_SIZE}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-name" className="field-label">
                                    {STRINGS.FIELD_NAME}
                                </label>
                                <Input
                                    type="text"
                                    name="name"
                                    placeholder={STRINGS.ENTER_FIELD_NAME}
                                    value={editedField.name}
                                    onChange={handleChange}
                                    disabled={!isFieldModifiable("name")}
                                />
                            </div>
                            <div className="field-container">
                                <label htmlFor="field-label" className="field-label">
                                    {STRINGS.FIELD_LABEL} <span className="required">*</span>
                                </label>
                                <Input
                                    type="text"
                                    name="label"
                                    placeholder={STRINGS.ENTER_FIELD_LABEL}
                                    value={editedField.label}
                                    onChange={handleChange}
                                    required
                                    disabled={!isFieldModifiable("label")}
                                />
                                {validationErrors.label && (
                                    <div className="error-message">{validationErrors.label}</div>
                                )}
                            </div>
                        </div>

                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-placeholder" className="field-label">
                                    {STRINGS.PLACEHOLDER}
                                </label>
                                <Input
                                    type="text"
                                    name="placeholder"
                                    placeholder={STRINGS.ENTER_PLACEHOLDER_TEXT}
                                    value={editedField.placeholder}
                                    onChange={handleChange}
                                    disabled={!isFieldModifiable("placeholder")}
                                />
                            </div>
                        </div>
                        <div className="field-container">
                            <div className="section-header-button">
                                <label htmlFor="field-helper-text" className="field-label">
                                    {STRINGS.HELPER_TEXT}
                                </label>
                                <Button
                                    onClick={addHelperText}
                                    disabled={!isFieldModifiable("helperText")}
                                >
                                    {STRINGS.ADD_HELPER_TEXT || "Add Helper Text"}
                                </Button>
                            </div>

                            {Array.isArray(editedField.helperText) && editedField.helperText.length > 0 ? (
                                <div className="helper-text-container">
                                    {editedField.helperText.map((text, index) => (
                                        <div
                                            key={index}
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                padding: "0.5rem 0",
                                                justifyContent: "space-between",
                                                gap: "8px", // optional: adds a bit of space between the input and icon
                                            }}
                                        >
                                            <Input
                                                type="text"
                                                placeholder={STRINGS.ENTER_HELPER_TEXT}
                                                value={text}
                                                onChange={(e) => updateHelperText(index, e.target.value)}
                                                disabled={!isFieldModifiable("helperText")}
                                                style={{ flex: 1 }} // make input take available space
                                            />
                                            <button
                                                onClick={() => removeHelperText(index)}
                                                aria-label="Remove helper text"
                                                className="remove-helper-text"
                                                disabled={!isFieldModifiable("helperText")}
                                                style={{
                                                    background: "none",
                                                    border: "none",
                                                    cursor: "pointer",
                                                    padding: 0,
                                                }}
                                            >
                                                <img src={Delete} alt="delete" style={{ width: "20px", height: "20px" }} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="help-text">
                                    {STRINGS.NO_HELPER_TEXT || "No helper text added yet. Click 'Add Helper Text' to add one."}
                                </p>
                            )}
                        </div>

                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-description" className="field-label">
                                    {STRINGS.DESCRIPTION}
                                </label>
                                <Input
                                    type="text"
                                    name="description"
                                    placeholder={STRINGS.ENTER_FIELD_DESCRIPTION}
                                    value={editedField.description}
                                    onChange={handleChange}
                                    disabled={!isFieldModifiable("description")}
                                />
                            </div>
                            <div className="field-container">
                                <label htmlFor="field-default-value" className="field-label">
                                    {STRINGS.DEFAULT_VALUE}
                                </label>
                                <Input
                                    type="text"
                                    name="defaultValue"
                                    placeholder={STRINGS.ENTER_DEFAULT_VALUE}
                                    value={editedField.defaultValue}
                                    onChange={handleChange}
                                    disabled={!isFieldModifiable("defaultValue")}
                                />
                            </div>
                        </div>

                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-hidden" className="field-label">
                                    {STRINGS.HIDDEN}
                                </label>
                                <Input
                                    type="text"
                                    name="hidden"
                                    value={editedField.hidden}
                                    onChange={handleChange}
                                    disabled={!isFieldModifiable("hidden")}
                                />
                            </div>
                            <div className="field-container">
                                <label htmlFor="field-css-class" className="field-label">
                                    {STRINGS.CSS_CLASS}
                                </label>
                                <SearchableSelectInput
                                    options={[
                                        {label: "field-css-class1", value: "field-css-class1"},
                                        {label: "field-css-class2", value: "field-css-class2"},
                                        {label: "field-css-class3", value: "field-css-class3"},
                                        {label: "field-css-class4", value: "field-css-class4"},
                                        {label: "field-css-class5", value: "field-css-class5"},
                                        {label: "field-css-class7", value: "field-css-class7"},
                                    ]}
                                    value={editedField.cssClass}
                                    onChange={(value) =>
                                        handleChange({
                                            target: {name: "cssClass", value},
                                        } as React.ChangeEvent<HTMLInputElement>)
                                    }
                                    placeholder={STRINGS.SELECT_CSS_CLASS}
                                    disabled={!isFieldModifiable("cssClass")}
                                />
                            </div>
                        </div>

                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-depends-on" className="field-label">
                                    {STRINGS.DEPENDS_ON}
                                </label>
                                <Input
                                    type="text"
                                    name="dependsOn"
                                    value={editedField.dependsOn.join(",")}
                                    onChange={handleChange}
                                    placeholder="Comma-separated field IDs"
                                    disabled={!isFieldModifiable("dependsOn")}
                                />
                            </div>
                            <div className="field-container">
                                <label htmlFor="field-visibility" className="field-label">
                                    {STRINGS.VISIBILITY}
                                </label>
                                <Input
                                    type="text"
                                    name="visibility"
                                    value={editedField.visibility}
                                    onChange={handleChange}
                                    disabled={!isFieldModifiable("visibility")}
                                />
                            </div>
                        </div>

                        <div className="field-group field-row">
                            <div className="field-container">
                                <label htmlFor="field-editability" className="field-label">
                                    {STRINGS.EDITABILITY}
                                </label>
                                <Input
                                    type="text"
                                    name="editability"
                                    value={editedField.editability}
                                    onChange={handleChange}
                                    disabled={!isFieldModifiable("editability")}
                                />
                            </div>
                            <div className="field-container">
                                <label
                                    htmlFor="field-conditional-display"
                                    className="field-label"
                                >
                                    {STRINGS.CONDITIONAL_DISPLAY}
                                </label>
                                <Input
                                    type="text"
                                    name="conditionalDisplay"
                                    value={editedField.conditionalDisplay}
                                    onChange={handleChange}
                                    disabled={!isFieldModifiable("conditionalDisplay")}
                                />
                            </div>
                        </div>
                        {(editedField.type === FieldTypes.TEXT ||
                            editedField.type === FieldTypes.NUMBER ||
                            editedField.type === FieldTypes.EMAIL ||
                            editedField.type === FieldTypes.CURRENCY ||
                            editedField.type === FieldTypes.TEL ||
                            editedField.type === FieldTypes.URL) && (
                            <div className="field-group field-row">
                                <div className="field-container">
                                    <label htmlFor="field-inLineProcessId" className="field-label">
                                        {STRINGS.INLINE_PROCESS_ID}
                                    </label>
                                    <Input
                                        type="text"
                                        name="inLineProcessId"
                                        value={editedField.inLineProcessId}
                                        onChange={handleChange}
                                        disabled={true}
                                    />
                                </div>
                                <div className="field-container">
                                    <label htmlFor="field-inLineProcessText" className="field-label">
                                        {STRINGS.INLINE_PROCESS_BUTTON_TEXT}
                                    </label>
                                    <Input
                                        type="text"
                                        name="inLineProcessText"
                                        value={editedField.inLineProcessText}
                                        onChange={handleChange}
                                        disabled={!isFieldModifiable("inLineProcessText")}
                                    />
                                    {validationErrors.inLineProcessText && (
                                        <p className="error-text" style={{color: 'red', marginTop: '5px'}}>
                                            {validationErrors.inLineProcessText}
                                        </p>
                                    )}
                                </div>
                            </div>)}
                        <div className="field-group field-row">
                            <div className="field-container">
                                <label
                                    htmlFor="field-conditional-display"
                                    className="field-label"
                                >
                                    {STRINGS.VALIDATE_ONLY_IF}
                                </label>
                                <Input
                                    type="text"
                                    name="validateOnlyIf"
                                    value={editedField.validateOnlyIf}
                                    onChange={handleChange}
                                    disabled={!isFieldModifiable("validateOnlyIf")}
                                />
                            </div>
                            {(editedField.type === FieldTypes.TEXT ||
                                editedField.type === FieldTypes.NUMBER ||
                                editedField.type === FieldTypes.EMAIL ||
                                editedField.type === FieldTypes.CURRENCY ||
                                editedField.type === FieldTypes.TEL ||
                                editedField.type === FieldTypes.URL) && (
                                <div className="field-container">
                                    <label htmlFor="field-inlineProcessTrigger" className="field-label">
                                        Inline Process Trigger
                                    </label>
                                    <SelectInput
                                        name="inlineProcessTrigger"
                                        options={[
                                            { label: TriggerEvent.ON_BLUR, value: TriggerEvent.ON_BLUR },
                                            { label: TriggerEvent.ON_CLICK, value: TriggerEvent.ON_CLICK },
                                            { label: TriggerEvent.ON_CHANGE, value: TriggerEvent.ON_CHANGE },
                                        ]}
                                        value={editedField.inlineProcessTrigger}
                                        onChange={(value) =>
                                            handleChange({
                                                target: {name: "inlineProcessTrigger", value},
                                            } as React.ChangeEvent<HTMLInputElement>)
                                        }
                                        placeholder={STRINGS.SELECT_INLINE_PROCESS_TRIGGER}
                                        multiSelect={false}
                                        disabled={!isFieldModifiable("inlineProcessTrigger")}
                                    />
                                    {validationErrors.inlineProcessTrigger && (
                                        <p className="error-text" style={{color: 'red', marginTop: '5px'}}>
                                            {validationErrors.inlineProcessTrigger}
                                        </p>
                                    )}
                                </div>)}
                        </div>


                        <div className="field-container">
                            <label htmlFor="field-formula" className="field-label">
                                {STRINGS.FORMULA}
                            </label>
                            <Input
                                type="text"
                                name="formula"
                                value={editedField.formula}
                                onChange={handleChange}
                                disabled={!isFieldModifiable("formula")}
                            />
                        </div>

                        {renderFieldTypeSpecificSettings()}

                        <div className="field-section">
                            <div className="section-header-button">
                                <h3>{STRINGS.ADDITIONAL_VALIDATION}</h3>
                                <Button className="" onClick={addValidation}
                                        disabled={!isFieldModifiable("validations")}>
                                    {STRINGS.ADD_VALIDATION}
                                </Button>
                            </div>

                            {editedField.validations?.length > 0 && (
                                <div className="validations-container">
                                    {editedField.validations.map((validation, index) => (
                                        <div key={index} className="validation-card">
                                            <div className="validation-card-content">
                                                <div className="validation-card-header">
                                                    <button
                                                        onClick={() => removeValidation(index)}
                                                        disabled={!isFieldModifiable("validations")}
                                                        aria-label="Remove validation"
                                                    >
                                                        <img src={Delete} alt="Delete"/>
                                                    </button>
                                                </div>
                                                <div className="field-container">
                                                    <SearchableSelectInput
                                                        options={getValidationOptions()}
                                                        value={validation.type}
                                                        onChange={(value) => updateValidation(index, "type", value)}
                                                        placeholder={STRINGS.SELECT_TYPE}
                                                        disabled={!isFieldModifiable("validations")}
                                                    />
                                                </div>

                                                <div className="field-container">
                                                    <Input
                                                        id={`validation-value-${index}`}
                                                        type="text"
                                                        value={validation.value || ""}
                                                        onChange={(e) =>
                                                            updateValidation(index, "value", e.target.value)
                                                        }
                                                        placeholder={STRINGS.VALIDATION_VALUE}
                                                        disabled={!isFieldModifiable("validations")}
                                                    />
                                                </div>

                                                <div className="field-container">
                                                    <Input
                                                        id={`validation-message-${index}`}
                                                        type="text"
                                                        value={validation.message}

                                                        onChange={(e) =>
                                                            updateValidation(index, "message", e.target.value)
                                                        }
                                                        placeholder={STRINGS.ERROR_MSG}
                                                        disabled={!isFieldModifiable("validations")}
                                                    />
                                                </div>

                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {(!editedField.validations ||
                                editedField.validations.length === 0) && (
                                <p className="help-text">
                                    {STRINGS.NO_ADDITIONAL_VALIDATION}
                                </p>
                            )}
                        </div>

                        {showOptionsEditor && (
                            <div className="field-section">
                                <div className="section-header">
                                    <h3>Options</h3>
                                </div>
                                {editedField.type.toUpperCase() !== FieldTypes.RADIO &&
                                    editedField.type.toUpperCase() !== FieldTypes.CHECKBOX &&
                                    editedField.type.toUpperCase() !== FieldTypes.CHECKBOXGROUP &&
                                    editedField.type.toUpperCase() !== FieldTypes.RADIOGROUP && (
                                        <>
                                            <div className="field-container">
                                                <label
                                                    htmlFor="field-options-type"
                                                    className="field-label"
                                                >
                                                    {STRINGS.OPTION_TYPE}
                                                </label>
                                                <SelectInput
                                                    options={[
                                                        { label: DataSourceType.STATIC, value: DataSourceType.STATIC },
                                                        { label: DataSourceType.API, value: DataSourceType.API },
                                                        { label: DataSourceType.KEY_VALUE, value: DataSourceType.KEY_VALUE },
                                                    ]}
                                                    value={editedField?.dataSource?.type}
                                                    onChange={(value) =>
                                                        handleChange({
                                                            target: {name: "dataSource.type", value},
                                                        } as React.ChangeEvent<HTMLInputElement>)
                                                    }
                                                    placeholder={STRINGS.SELECT_OPTION_TYPE}
                                                    multiSelect={false}
                                                    disabled={!isFieldModifiable("dataSource")}
                                                />
                                            </div>
                                            <div className="field-container">
                                                <label
                                                    htmlFor="field-data-source-depends-on"
                                                    className="field-label"
                                                >
                                                    {STRINGS.DATA_SOURCE_DEPENDS_ON}
                                                </label>
                                                <Input
                                                    type="text"
                                                    name="dataSource.dependsOn"
                                                    value={
                                                        Array.isArray(editedField.dataSource?.dependsOn)
                                                            ? editedField.dataSource.dependsOn.join(",")
                                                            : ""
                                                    }
                                                    onChange={handleChange}
                                                    placeholder={STRINGS.COMMA_SEPARATED_FIELD_IDS}
                                                    disabled={!isFieldModifiable("dataSource")}
                                                />
                                            </div>
                                            {(editedField.dataSource?.type ===  DataSourceType.API ||
                                                editedField.dataSource?.type === DataSourceType.KEY_VALUE) && (
                                                <div className="field-container">
                                                    <label
                                                        htmlFor="field-debounce-ms"
                                                        className="field-label"
                                                    >
                                                        {STRINGS.DEBOUNCE_TIME_PLACEHOLDER}
                                                    </label>
                                                    <Input
                                                        type="number"
                                                        name="dataSource.debounceMs"
                                                        value={editedField.dataSource?.debounceMs || 0}
                                                        onChange={handleChange}
                                                        placeholder={STRINGS.ENTER_THE_DEBOUNCE_TIME}
                                                        disabled={!isFieldModifiable("dataSource")}
                                                    />
                                                    <p className="help-text">
                                                        {STRINGS.SPECIFY_THE_DEBOUNCE_TIME}
                                                    </p>
                                                </div>
                                            )}
                                            {(editedField.dataSource?.type === DataSourceType.API ||
                                                editedField.dataSource?.type === DataSourceType.KEY_VALUE) && (
                                                <div className="field-container">
                                                    <label
                                                        htmlFor="field-debounce-ms"
                                                        className="field-label"
                                                    >
                                                        {STRINGS.MIN_CHARS}
                                                    </label>
                                                    <Input
                                                        type="number"
                                                        name="dataSource.minChars"
                                                        value={editedField.dataSource?.minChars || 0}
                                                        onChange={handleChange}
                                                        placeholder={STRINGS.ENTER_MINIMUM_CHAR}
                                                        disabled={!isFieldModifiable("dataSource")}
                                                    />
                                                    <p className="help-text">
                                                        {STRINGS.SPECIFY_THE_MINIMUM_CHAR}
                                                    </p>
                                                </div>
                                            )}
                                        </>
                                    )}
                                {editedField.dataSource?.type === DataSourceType.API && (
                                    <>
                                        <div className="field-container">
                                            <label
                                                htmlFor="field-dynamic-options-source"
                                                className="field-label"
                                            >
                                                {STRINGS.DYNAMIC_DATA_SOURCE}
                                            </label>
                                            <Input
                                                type="text"
                                                name="dataSource.endpoint"
                                                value={editedField.dataSource?.endpoint || ""}
                                                placeholder="e.g., https://api.example.com/data"
                                                onChange={handleChange}
                                                disabled={!isFieldModifiable("dataSource")}
                                            />
                                            <p className="help-text">
                                                {STRINGS.SPECIFY_API_ENDPOINT}
                                            </p>
                                        </div>
                                        <div className="field-container">
                                            <label htmlFor="field-method-type" className="field-label">
                                                {STRINGS.METHOD_TYPE}
                                            </label>
                                            <SelectInput
                                                options={[
                                                    { label: DataSourceType.GET, value: DataSourceType.GET },
                                                    { label: DataSourceType.POST, value: DataSourceType.POST },
                                                ]}
                                                value={editedField.dataSource?.method || "GET"}
                                                onChange={(value) =>
                                                    handleChange({
                                                        target: {name: "dataSource.method", value},
                                                    } as React.ChangeEvent<HTMLInputElement>)
                                                }
                                                placeholder={STRINGS.SELECT_METHOD_TYPE}
                                                multiSelect={false}
                                                disabled={!isFieldModifiable("dataSource")}
                                            />
                                        </div>
                                        <div className="field-container">
                                            <label
                                                htmlFor="field-api-body-params"
                                                className="field-label"
                                            >
                                                {STRINGS.BODY_PARAMS}
                                            </label>
                                            <textarea
                                                name="dataSource.bodyParams"
                                                value={
                                                    typeof editedField.dataSource?.bodyParams === "string"
                                                        ? editedField.dataSource.bodyParams
                                                        : JSON.stringify(
                                                            editedField.dataSource?.bodyParams || {},
                                                            null,
                                                            2
                                                        )
                                                }
                                                onChange={handleChange}
                                                placeholder={STRINGS.ENTER_API_PAYLOAD}
                                                className="field-textarea"
                                                disabled={!isFieldModifiable("dataSource")}
                                            />
                                        </div>
                                        <div className="field-section">
                                            <h4>{STRINGS.API_RESPONSE_MAPPING}</h4>
                                            <div className="field-container">
                                                <label htmlFor="field-value-key" className="field-label">
                                                    {STRINGS.VALUE_KEY}
                                                </label>
                                                <Input
                                                    type="text"
                                                    name="dataSource.responseMapping.value"
                                                    value={
                                                        editedField.dataSource?.responseMapping?.value || ""
                                                    }
                                                    placeholder={STRINGS.ID_CODE_PLACEHOLDER}
                                                    onChange={handleChange}
                                                    disabled={!isFieldModifiable("dataSource")}
                                                />
                                                <p className="help-text">
                                                    {STRINGS.ADD_OPTION_DESC}
                                                </p>
                                            </div>
                                            <div className="field-container">
                                                <label htmlFor="field-label-key" className="field-label">
                                                    {STRINGS.LABEL_KEY}
                                                </label>
                                                <Input
                                                    type="text"
                                                    name="dataSource.responseMapping.label"
                                                    value={
                                                        editedField.dataSource?.responseMapping?.label || ""
                                                    }
                                                    placeholder={STRINGS.NAME_TITLE_PLACEHOLDER}
                                                    onChange={handleChange}
                                                    disabled={!isFieldModifiable("dataSource")}
                                                />
                                                <p className="help-text">
                                                    {STRINGS.ADD_OPTION_DESC}
                                                </p>
                                            </div>
                                            <div className="field-container">
                                                <label
                                                    htmlFor="field-description-key"
                                                    className="field-label"
                                                >
                                                    {STRINGS.DESCRIPTION_KEY}
                                                </label>
                                                <Input
                                                    type="text"
                                                    name="dataSource.responseMapping.description"
                                                    value={
                                                        editedField.dataSource?.responseMapping
                                                            ?.description || ""
                                                    }
                                                    placeholder={STRINGS.DESCRIPTION_PLACEHOLDER}
                                                    onChange={handleChange}
                                                    disabled={!isFieldModifiable("dataSource")}
                                                />
                                                <p className="help-text">
                                                    {STRINGS.ADD_OPTION_DESC}
                                                </p>
                                            </div>
                                        </div>
                                    </>
                                )}
                                {(editedField.type.toUpperCase() === FieldTypes.RADIO ||
                                    editedField.type.toUpperCase() === FieldTypes.CHECKBOX ||
                                    editedField.type.toUpperCase() === FieldTypes.CHECKBOXGROUP ||
                                    editedField.type.toUpperCase() === FieldTypes.RADIOGROUP ||
                                    editedField.dataSource?.type === DataSourceType.STATIC) && (
                                    <>
                                        <div className="section-header-button">
                                            <Button

                                                onClick={addOption}
                                                disabled={!isFieldModifiable("options")}
                                            >
                                                {STRINGS.ADD_OPTION}
                                            </Button>
                                        </div>

                                        <div className="options-container">
                                            {(
                                                editedField.dataSource?.data ||
                                                editedField.options ||
                                                []
                                            ).map((option: any, index: number) => (
                                                <div key={index} className="option-card">
                                                    <div className="option-card-content">
                                                        <div className="validation-card-header">
                                                            <button

                                                                onClick={() => removeOption(index)}
                                                                aria-label="Remove option"
                                                                disabled={!isFieldModifiable("options")}
                                                            >
                                                                <img src={Delete}/>
                                                            </button>
                                                        </div>
                                                        <div className="field-container">
                                                            <Input
                                                                type="text"
                                                                value={option.value || ""}
                                                                onChange={(e) => updateOption(index, "value", e.target.value)}
                                                                placeholder={STRINGS.OPTION_VALUE}
                                                                disabled={!isFieldModifiable("options")}
                                                            />
                                                        </div>

                                                        <div className="field-container">
                                                            <Input
                                                                type="text"
                                                                value={option.label || ""}
                                                                onChange={(e) => updateOption(index, "label", e.target.value)}
                                                                placeholder={STRINGS.OPTION_LABEL}
                                                                disabled={!isFieldModifiable("options")}
                                                            />
                                                        </div>

                                                        <div className="field-container">
                                                            <Input
                                                                type="text"
                                                                value={option.description || ""}
                                                                onChange={(e) => updateOption(index, "description", e.target.value)}
                                                                placeholder={STRINGS.OPTION_DESC}
                                                                disabled={!isFieldModifiable("options")}
                                                            />
                                                        </div>

                                                        {(editedField.type === FieldTypes.RADIO ||
                                                            editedField.type === FieldTypes.CHECKBOX) && (
                                                            <div className="field-container">
                                                                <Input
                                                                    type="text"
                                                                    value={option.icon || ""}
                                                                    onChange={(e) => updateOption(index, "icon", e.target.value)}
                                                                    placeholder={STRINGS.OPTION_ICON}
                                                                    disabled={!isFieldModifiable("options")}
                                                                />
                                                            </div>
                                                        )}

                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        {((editedField.dataSource?.data?.length === 0 &&
                                                editedField.type.toUpperCase() !== FieldTypes.RADIO &&
                                                editedField.type.toUpperCase() !== FieldTypes.CHECKBOX &&
                                                editedField.type.toUpperCase() !== FieldTypes.CHECKBOXGROUP &&
                                                editedField.type.toUpperCase() !== FieldTypes.RADIOGROUP) ||
                                            (editedField.options?.length === 0 &&
                                                (editedField.type.toUpperCase() === FieldTypes.RADIO ||
                                                    editedField.type.toUpperCase() === FieldTypes.CHECKBOX ||
                                                    editedField.type.toUpperCase() === FieldTypes.CHECKBOXGROUP ||
                                                    editedField.type.toUpperCase() === FieldTypes.RADIOGROUP))) && (
                                            <p className="help-text">
                                                {STRINGS.NO_OPTION_DEFINE}
                                            </p>
                                        )}
                                        {((editedField.dataSource?.data?.length > 0 &&
                                                editedField.type.toUpperCase() !== FieldTypes.RADIO &&
                                                editedField.type.toUpperCase() !== FieldTypes.CHECKBOX &&
                                                editedField.type.toUpperCase() !== FieldTypes.CHECKBOXGROUP &&
                                                editedField.type.toUpperCase() !== FieldTypes.RADIOGROUP) ||
                                            (editedField.options?.length > 0 &&
                                                (editedField.type.toUpperCase() === FieldTypes.RADIO ||
                                                    editedField.type.toUpperCase() === FieldTypes.CHECKBOX ||
                                                    editedField.type.toUpperCase() === FieldTypes.CHECKBOXGROUP ||
                                                    editedField.type.toUpperCase() === FieldTypes.RADIOGROUP))) && (
                                            <div className="options-debug">
                                                <p className="help-text">{STRINGS.CURRENT_OPTIONS}</p>
                                                <pre>{debugOptions}</pre>
                                            </div>
                                        )}
                                    </>
                                )}
                                {editedField.type.toUpperCase() !== FieldTypes.RADIO &&
                                    editedField.type.toUpperCase() !== FieldTypes.CHECKBOX &&
                                    editedField.type.toUpperCase() !== FieldTypes.CHECKBOXGROUP &&
                                    editedField.type.toUpperCase() !== FieldTypes.RADIOGROUP &&
                                    editedField.dataSource?.type === DataSourceType.KEY_VALUE && (
                                        <div className="field-container">
                                            <label htmlFor="field-key-value" className="field-label">
                                                {STRINGS.KEY_VALUE}
                                            </label>
                                            <Input
                                                type="text"
                                                name="dataSource.key"
                                                value={editedField.dataSource?.key || ""}
                                                placeholder={STRINGS.ENTER_KEY_VALUE}
                                                onChange={handleChange}
                                            />
                                            <p className="help-text">
                                                {STRINGS.SPECIFY_THE_KEY_FOR_KEY_VALUE}
                                            </p>
                                        </div>
                                    )}
                            </div>
                        )}

                        <div className="field-section">
                            <h3>{STRINGS.LAYOUT_SETTING}</h3>
                            <div className="field-group field-row">
                                <div className="field-container">
                                    <label htmlFor="field-column-count" className="field-label">
                                        {STRINGS.COLUMN_COUNT}
                                    </label>
                                    <SelectInput
                                        options={[
                                            {label: "1", value: "1"},
                                            {label: "2", value: "2"},
                                            {label: "3", value: "3"},
                                            {label: "4", value: "4"},
                                        ]}
                                        value={editedField?.layout?.columnCount || "1"}
                                        onChange={(value) =>
                                            handleChange({
                                                target: {name: "layout.columnCount", value},
                                            } as React.ChangeEvent<HTMLInputElement>)
                                        }
                                        placeholder={STRINGS.SELECT_COLUMN_COUNT}
                                        multiSelect={false}
                                        name="columnCount"
                                        disabled={!isFieldModifiable("columnCount")}
                                    />
                                </div>
                                <div className="field-container">
                                    <label htmlFor="field-label-position" className="field-label">
                                        {STRINGS.LABEL_POSITION}
                                    </label>
                                    <SelectInput
                                        name="labelPosition"
                                        disabled={!isFieldModifiable("labelPosition")}
                                        options={[
                                            {label: "Top", value: "top"},
                                            {label: "Left", value: "left"},
                                            {label: "Right", value: "right"},
                                        ]}
                                        value={editedField?.layout?.labelPosition || "top"}
                                        onChange={(value) =>
                                            handleChange({
                                                target: {name: "layout.labelPosition", value},
                                            } as React.ChangeEvent<HTMLInputElement>)
                                        }
                                        placeholder={STRINGS.SELECT_LABEL_POSITION}
                                        multiSelect={false}
                                    />
                                </div>
                            </div>
                            {(editedField.type.toUpperCase() === FieldTypes.RADIO ||
                                editedField.type.toUpperCase() === FieldTypes.CHECKBOX) && (
                                <div className="field-container">
                                    <label htmlFor="field-alignment" className="field-label">
                                        Alignment
                                    </label>
                                    <SelectInput
                                        name="alignment"
                                        disabled={!isFieldModifiable("alignment")}
                                        options={[
                                            { label: LayoutType.VERTICAL_LABEL, value: LayoutType.VERTICAL },
                                            { label: LayoutType.HORIZONTAL_LABEL, value: LayoutType.HORIZONTAL },
                                        ]}
                                        value={editedField?.layout?.alignment || LayoutType.VERTICAL}
                                        onChange={(value) =>
                                            handleChange({
                                                target: {name: "layout.alignment", value},
                                            } as React.ChangeEvent<HTMLInputElement>)
                                        }
                                        placeholder={STRINGS.SELECT_ALIGNMENT}
                                        multiSelect={false}
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="field-editor-footer">
                        <Button variant="secondary" onClick={onClose}>
                            {STRINGS.CANCEL}
                        </Button>
                        <Button

                            onClick={handleSave}
                            disabled={
                                !editedField.id || !editedField.type || !editedField.label
                            }
                        >
                            {STRINGS.SAVE}
                        </Button>
                    </div>
                </div>
            </div>
        </Overlay>,
        document.body
    );
};

export default EditFormEdit;
