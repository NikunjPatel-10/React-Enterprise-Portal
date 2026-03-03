import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom";
import Input from "../Inputs/Input/Input.tsx";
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
  CurrencyField,
  DateField,
  PasswordField,
  TimeField,
  TimeRangeField,
  RangeField,
  HiddenField,
  DateRangeField,
} from "../../utilities/model/field.model.ts";
import Button from "../Buttons/Button.tsx";
import { Delete } from "../../utilities/assets/shared.assets.ts";
import Overlay from "../Overlay/Overlay.tsx";
import {
  DataSourceType,
  FieldTypes,
  LayoutType,
  TriggerEvent,
  ValidationRule, WindowsEventType
} from "../../../core/utilities/enums/core.enum.ts";
import {STRINGS} from "../../../core/utilities/constants/strings.tsx";
import {
  FIELD_TYPE_PROPERTIES,
  FIELD_TYPES,
  OPTION_BASED_TYPES,
  PREDEFINED_DATA_SOURCES, RADIO_CHECKBOX_ALLOWED_PROPERTIES, setYesNoOption
} from "../../../core/utilities/constants/core.constant.ts";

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
    | CurrencyField
    | DateField
    | PasswordField
    | TimeField
    | TimeRangeField
    | RangeField
    | HiddenField
    | DateRangeField;

// Field validation interface
interface FieldValidation {
  type: string;
  value: string;
  message: string;
}

// Props interface
interface AddDynamicFieldProps {
  open: boolean;
  onClose: () => void;
  field?: FormField | null;
  onSave: (field: FormField, sectionId: string) => void;
  sectionId: string;
  schema: any;
}


// Helper function to get allowed properties
const getAllowedProperties = (type: string): string[] => {
  if (type === FieldTypes.RADIO || type === FieldTypes.CHECKBOX) {
    return RADIO_CHECKBOX_ALLOWED_PROPERTIES;
  }
  return [
    ...FIELD_TYPE_PROPERTIES.BASE,
    ...(FIELD_TYPE_PROPERTIES[type] || []),
  ];
};

// Utility function to normalize values to empty strings
const normalizeString = (value: any): string => {
  if (value === undefined || value === null) return "";
  return String(value);
};

// Utility function to normalize nested objects
const normalizeObject = (obj: any, defaultObj: any): any => {
  const result = { ...defaultObj };
  for (const key in defaultObj) {
    if (
        typeof defaultObj[key] === "object" &&
        defaultObj[key] !== null &&
        !Array.isArray(defaultObj[key])
    ) {
      result[key] = normalizeObject(obj[key] || {}, defaultObj[key]);
    } else if (Array.isArray(defaultObj[key])) {
      result[key] = Array.isArray(obj[key]) ? obj[key] : defaultObj[key];
    } else {
      result[key] = normalizeString(
          obj[key] !== undefined ? obj[key] : defaultObj[key]
      );
    }
  }
  return result;
};

const AddDynamicField: React.FC<AddDynamicFieldProps> = ({
                                                           open,
                                                           onClose,
                                                           field,
                                                           onSave,
                                                           sectionId,
                                                           schema,
                                                         }) => {
  const defaultField: FormField = {
    id: "",
    type: "",
    searchable: "false",
    multiSelect: "false",
    pagination: "false",
    pageSize: "100",
    name: "",
    label: "",
    defaultValue: "",
    description: "",
    inLineProcessText: "",
    inLineProcessId: "",
    validateOnlyIf: "",
    inlineProcessTrigger: "",
    isSystemField: false,
    modifiableAttributes: [],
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
    formula: "",
    min: "",
    max: "",
    step: "",
    disabled: "",
    readOnlyDisplay: "",
    formatter: "",
    selectAll: "",
    allowCreate: "",
    createLabel: "",
    displayFields: [],
    maxSelections: "",
  };

  const [editedField, setEditedField] = useState<FormField>(defaultField);
  const [showOptionsEditor, setShowOptionsEditor] = useState(false);
  const [debugOptions, setDebugOptions] = useState<string>("");
  const [InvalidBodyParamsError, setInvalidBodyParamsError] = useState<any>("");
  const [inlineProcessTriggerError, setInlineProcessTriggerError] =
      useState<string>("");
  const [inLineProcessTextError, setInLineProcessTextError] =
      useState<string>("");
  const [selectedPredefinedDataSource, setSelectedPredefinedDataSource] =
      useState<string>("");

  const [searchableSelectField, setSearchableSelectField] =
      useState<string>("false");
  const [multiSelectField, setMultiSelectField] =
      useState<string>("false");
  const [paginationEnable, setPaginationEnable] =
      useState<string>("false");
  const [pageSize, setPageSize] =
      useState<string>("100");

  useEffect(() => {
    setInlineProcessTriggerError("");
    setInLineProcessTextError("");

    if (field) {
      console.log("Editing field:", field);
      const normalizedField = normalizeObject(field, defaultField);
      const fieldWithOptions = { ...defaultField, ...normalizedField };
      console.log("fieldWithOptions", fieldWithOptions);

      if (OPTION_BASED_TYPES.includes(field.type)) {
        if (field.type === FieldTypes.RADIO || field.type === FieldTypes.CHECKBOX) {
          fieldWithOptions.options = fieldWithOptions.options || [];
        } else {
          if (!fieldWithOptions.dataSource) {
            fieldWithOptions.dataSource = {
              type: DataSourceType.STATIC,
              dependsOn: [],
              data: [],
              endpoint: "",
              method: "",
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
          if (fieldWithOptions.dataSource.payload) {
            fieldWithOptions.dataSource.bodyParams =
                fieldWithOptions.dataSource.payload;
            delete fieldWithOptions.dataSource.payload;
          }
          if (fieldWithOptions.dataSource.type !== DataSourceType.KEY_VALUE) {
            delete fieldWithOptions.dataSource.key;
          }
        }

        setEditedField(fieldWithOptions);
        setShowOptionsEditor(OPTION_BASED_TYPES.includes(field.type));

        if (fieldWithOptions.dataSource?.data?.length > 0) {
          setDebugOptions(
              JSON.stringify(fieldWithOptions.dataSource.data, null, 2)
          );
        } else if (fieldWithOptions.options?.length > 0) {
          setDebugOptions(JSON.stringify(fieldWithOptions.options, null, 2));
        }
      } else {
        setEditedField(fieldWithOptions);
        setShowOptionsEditor(false);
        setDebugOptions("");
      }
    } else {
      resetForm();
    }
  }, [field, open]);






  const resetForm = () => {
    setEditedField(defaultField);
    setShowOptionsEditor(false);
    setDebugOptions("");
    setInlineProcessTriggerError("");
    setInLineProcessTextError("");
    setSelectedPredefinedDataSource("");
  };

  const handleChange = (
      e: React.ChangeEvent<
          HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >
  ) => {
    const { name, value } = e.target;

    if (name === "inLineProcessId" || name === "inlineProcessTrigger") {
      setInlineProcessTriggerError("");
    }

    if (name === "inLineProcessText" || name === "inlineProcessTrigger") {
      setInLineProcessTextError("");
    }
    if (name.includes(".")) {
      const [parent, ...rest] = name.split(".");
      const lastKey = rest.pop()!;
      setEditedField((prev) => {
        const updated = { ...prev };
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

        if (parent === "dataSource" && lastKey === "bodyParams") {
          const invalidPlaceholders = validatePlaceholders(value, schema);
          if (invalidPlaceholders.length > 0) {
            setInvalidBodyParamsError(` ${invalidPlaceholders.join(", ")}`);
          } else {
            setInvalidBodyParamsError("");
          }
        }

        return updated;
      });
    } else if (name === "dependsOn") {
      const dependsOn = value ? value.split(",").map((id) => id.trim()) : [];
      setEditedField((prev) => ({ ...prev, dependsOn }));
    } else {
      setEditedField((prev) => {
        const updated = { ...prev, [name]: value || "" };

        if (name === "type") {
          const isOptionBased = OPTION_BASED_TYPES.includes(value);
          setShowOptionsEditor(isOptionBased);

          if (isOptionBased) {
            if (value === FieldTypes.RADIO || value === FieldTypes.CHECKBOX) {
              updated.options = updated.options || [];
              delete updated.dataSource;
            } else if (!updated.dataSource) {
              updated.dataSource = {
                type: DataSourceType.STATIC,
                dependsOn: [],
                data: [],
                endpoint: "",
                method: "",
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
          } else {
            delete updated.options;
            delete updated.dataSource;
          }
        }

        return updated;
      });
    }
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    console.log("checked", checked);

    if (name.includes(".")) {
      const [parent, ...rest] = name.split(".");
      const lastKey = rest.pop()!;
      setEditedField((prev) => {
        const updated = { ...prev };
        let current = updated[parent] || (updated[parent] = {});
        for (const key of rest) {
          current = current[key] || (current[key] = {});
        }
        current[lastKey] = checked;
        return updated;
      });
    } else {
      setEditedField((prev) => ({ ...prev, [name]: checked.toString() }));
    }
  };

  const handlePredefinedDataSourceChange = (value: string) => {
    setSelectedPredefinedDataSource(value);
    if (value) {
      const selectedSource = PREDEFINED_DATA_SOURCES.find(
          (source) => source.name === value
      );
      if (selectedSource) {
        setEditedField((prev) => ({
          ...prev,
          dataSource: { ...selectedSource.dataSource },
        }));
        setDebugOptions(
            JSON.stringify(selectedSource.dataSource.data, null, 2)
        );
      }
    } else {
      setEditedField((prev) => ({
        ...prev,
        dataSource: {
          type: DataSourceType.STATIC,
          dependsOn: [],
          data: [],
          endpoint: "",
          method: "",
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
      }));
      setDebugOptions("");
    }
  };

  const addOption = () => {
    setEditedField((prev) => {
      const newOptions = [
        ...(prev.dataSource?.data || prev.options || []),
        { value: "", label: "", description: "", icon: "" },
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
            : { options: newOptions }),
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
      updatedOptions[index] = { ...updatedOptions[index], [key]: value || "" };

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
      updatedOptions[index] = { ...updatedOptions[index], [key]: value || "" };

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
    const newValidation: FieldValidation = {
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
      key: keyof FieldValidation,
      value: string
  ) => {
    const updated = [...(editedField.validations || [])];
    updated[index] = { ...updated[index], [key]: value || "" };
    setEditedField((prev) => ({ ...prev, validations: updated }));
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

  const extractPlaceholders = (bodyParamsStr: string) => {
    const regex = /\$\{([^}]+)\}/g;
    const matches = [];
    let match;
    while ((match = regex.exec(bodyParamsStr)) !== null) {
      matches.push(match[1]);
    }
    return matches;
  };

  const getAllFieldIds = (schema: any) => {
    const ids: string[] = [];

    const collect = (fields: any[]) => {
      fields.forEach((field) => {
        if (field.id) {
          ids.push(field.id);
        }
        if (field.fields && Array.isArray(field.fields)) {
          collect(field.fields);
        }
      });
    };

    if (schema && Array.isArray(schema.sections)) {
      schema.sections.forEach((section) => {
        if (section.fields && Array.isArray(section.fields)) {
          collect(section.fields);
        }
      });
    }

    return ids;
  };

  const validatePlaceholders = (bodyParamsStr: string, schema: any) => {
    const placeholders = extractPlaceholders(bodyParamsStr);
    const fieldIds = getAllFieldIds(schema);
    const invalid = placeholders.filter((p) => !fieldIds.includes(p));
    return invalid;
  };

  const handleSave = () => {
    setInlineProcessTriggerError("");
    setInLineProcessTextError("");

    if (!editedField.id || !editedField.type || !editedField.label) return;

    if (editedField.inLineProcessId && !editedField.inlineProcessTrigger) {
      setInlineProcessTriggerError(
          STRINGS.INLINE_PROCESS_TRIGGER_IS_REQUIRED
      );
      return;
    }

    if (
        editedField.inlineProcessTrigger === TriggerEvent.ON_CLICK &&
        !editedField.inLineProcessText
    ) {
      setInLineProcessTextError(
          STRINGS.THIS_PROCESS_BUTTON_IS_REQUIRED
      );
      return;
    }

    if (editedField.type === FieldTypes.REPEATING_SECTION) {
      const section = schema.sections.find(
          (section) => section.id === sectionId
      );
      if (section) {
        const existingRepeatableField = section.fields.find(
            (field) => field.type === FieldTypes.REPEATING_SECTION
        );
        if (existingRepeatableField) {
          return;
        }
      }
    }

    const fieldToSave = JSON.parse(JSON.stringify(editedField));

    const allowedProperties = getAllowedProperties(fieldToSave.type);

    const filteredFieldToSave: FormField = {
      id: normalizeString(fieldToSave.id),
      type: normalizeString(fieldToSave.type),
      name: normalizeString(fieldToSave.name),
      label: normalizeString(fieldToSave.label),
    };

        fieldToSave.multiSelect = multiSelectField;
        fieldToSave.searchable = searchableSelectField;
        fieldToSave.pagination = paginationEnable;
        fieldToSave.pageSize = pageSize;

    if (fieldToSave.inLineProcessId) {
      fieldToSave.inLineProcessId = fieldToSave.inLineProcessId;
    }
    if (fieldToSave.inLineProcessText) {
      fieldToSave.inLineProcessText = fieldToSave.inLineProcessText;
    }
    if (fieldToSave.type === FieldTypes.REPEATING_SECTION) {
      const sectionTitle =
          schema.sections.find((section) => section.id === sectionId)?.title ||
          "";
      filteredFieldToSave.id = `repeatable${sectionTitle.replace(
          /\s+/g,
          ""
      )}Section`;
      filteredFieldToSave.description = normalizeString(
          fieldToSave.description ||
          `Repeatable ${fieldToSave.label.toLowerCase()} information`
      );
      filteredFieldToSave.required = false;
      filteredFieldToSave.disabled = false;
      filteredFieldToSave.hidden = false;
      filteredFieldToSave.isSystemField = false;
      filteredFieldToSave.modifiableAttributes = [];
      filteredFieldToSave.value = "";
      filteredFieldToSave.minItems = 1;
      filteredFieldToSave.maxItems = 10;
      filteredFieldToSave.defaultItems = 1;
      filteredFieldToSave.itemLabelTemplate = `${fieldToSave.label} #{index}`;
      filteredFieldToSave.fields = [];
      filteredFieldToSave.layout = { columnCount: 4 };
    }
    else if (OPTION_BASED_TYPES.includes(fieldToSave.type)) {
      if (fieldToSave.type === FieldTypes.RADIO || fieldToSave.type === FieldTypes.CHECKBOX) {
        fieldToSave.options = fieldToSave.options || [
          { value: "yes", label: "Yes", description: "", icon: "" },
          { value: "no", label: "No", description: "", icon: "" },
        ];
        fieldToSave.options = fieldToSave.options.filter(
            (opt: any) => opt.value?.trim() || opt.label?.trim()
        );
        fieldToSave.options = fieldToSave.options.map((opt: any) => ({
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
          method: "",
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
        fieldToSave.dataSource.data = fieldToSave.dataSource.data || [];
        fieldToSave.dataSource.dependsOn = Array.isArray(
            fieldToSave.dataSource.dependsOn
        )
            ? fieldToSave.dataSource.dependsOn
            : [];
        fieldToSave.dataSource.data = JSON.parse(
            JSON.stringify(fieldToSave.dataSource.data)
        ).filter((opt: any) => opt.value?.trim() || opt.label?.trim());
        fieldToSave.dataSource.data = fieldToSave.dataSource.data.map(
            (opt: any) => ({
              value: normalizeString(opt.value?.trim()),
              label: normalizeString(opt.label?.trim()),
              description: normalizeString(opt.description?.trim()),
            })
        );
        fieldToSave.dataSource.type = normalizeString(
            fieldToSave.dataSource.type || DataSourceType.STATIC
        );
        if (fieldToSave.dataSource.type === DataSourceType.API) {
          fieldToSave.dataSource.method = normalizeString(
              fieldToSave.dataSource.method || DataSourceType.GET
          );
          fieldToSave.dataSource.minChars =
              Number(fieldToSave.dataSource.minChars) || 0;
          fieldToSave.dataSource.debounceMs =
              Number(fieldToSave.dataSource.debounceMs) || 0;
          if (fieldToSave.dataSource.bodyParams) {
            try {
              const cleanedBodyParams = fieldToSave.dataSource.bodyParams
                  .replace(/\n/g, "")
                  .trim();
              fieldToSave.dataSource.bodyParams = JSON.parse(cleanedBodyParams);
            } catch (e) {
              console.error("Invalid bodyParams JSON:", e);
              fieldToSave.dataSource.bodyParams = {};
            }
          } else {
            fieldToSave.dataSource.bodyParams = {};
          }
        } else {
          delete fieldToSave.dataSource.bodyParams;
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
      }
    }
    else {
      delete fieldToSave.dataSource;
      delete fieldToSave.options;
      delete fieldToSave.key;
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
          ...(fieldToSave.type === FieldTypes.RADIO || fieldToSave.type === FieldTypes.CHECKBOX
              ? { alignment: "vertical" }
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
          fieldToSave.type !== FieldTypes.RADIO &&
          fieldToSave.type !== FieldTypes.CHECKBOX &&
          allowedProperties.includes("dataSource")
      ) {
        filteredFieldToSave.dataSource = fieldToSave.dataSource;
      } else if (
          key === "options" &&
          (fieldToSave.type === FieldTypes.RADIO || fieldToSave.type === FieldTypes.CHECKBOX) &&
          allowedProperties.includes("options")
      ) {
        filteredFieldToSave.options = fieldToSave.options;
      } else if (allowedProperties.includes(key)) {
        filteredFieldToSave[key] = fieldToSave[key];
      }
    }

    Object.keys(filteredFieldToSave).forEach((key) => {
      if (!allowedProperties.includes(key)) {
        delete filteredFieldToSave[key];
      }
    });

    console.log("Edited field:", editedField);
    console.log("Field to save:", fieldToSave);
    console.log("Filtered field to save:", filteredFieldToSave);

    onSave(filteredFieldToSave, sectionId);
    onClose();
  };

  const handleFieldIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^a-zA-Z0-9]/g, "");
    setEditedField((prev) => ({ ...prev, id: value }));
  };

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
  return ReactDOM.createPortal(
      <Overlay isActive={open} dismisable={onClose}>
        <div className="field-editor-overlay" onClick={(e) => e.stopPropagation()}>
          <div className="field-editor-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="field-editor-header">
              <h2>{STRINGS.CREATE_NEW_FIELD}</h2>
              <button
                  className="close-button"
                  style={{ position: "static" }}
                  onClick={onClose}
                  aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="field-editor-content">
              <div className="field-group field-row">
                <div className="field-container">
                  <label htmlFor="field-id" className="field-label">
                    {STRINGS.FIELD_ID}<span className="required">*</span>
                  </label>
                  <Input
                      type="text"
                      name="id"
                      placeholder={STRINGS.ENTER_UNIQUE_FIELD_ID}
                      value={editedField.id}
                      onChange={handleFieldIdChange}
                      required={true}
                  />
                  <p className="help-text">
                    {STRINGS.ONLY_LETTERS_AND_NUMBER_ALLOWS}
                  </p>
                </div>

                <div className="field-container">
                  <label htmlFor="field-type" className="field-label">
                    {STRINGS.FIELD_TYPE}<span className="required">*</span>
                  </label>
                  <SearchableSelectInput
                      id="field-type"
                      name="type"
                      value={editedField.type}
                      options={FIELD_TYPES.map((type) => ({
                        label:
                            type.charAt(0).toUpperCase() +
                            type.slice(1).toLowerCase(),
                        value: type,
                      }))}
                      onChange={(value) =>
                          handleChange({
                            target: { name: "type", value },
                          } as React.ChangeEvent<HTMLInputElement>)
                      }
                      placeholder={STRINGS.SELECT_FIELD_TYPE}
                  />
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
                        <label htmlFor="field-predefined-data-source" className="field-label">
                          {STRINGS.SEARCHABLE_SELECT}
                        </label>
                        <SelectInput
                            options={setYesNoOption.map((source) => ({
                              label: source.label,
                              value: source.value,
                            }))}
                            value={searchableSelectField}
                            onChange={setSearchableSelectField}
                            placeholder={STRINGS.SEARCHABLE_SELECT}
                            multiSelect={false}
                        />
                      </div>

                      <div className="field-column">
                        <label htmlFor="field-predefined-data-source" className="field-label">
                          {STRINGS.MULTI_SELECT}
                        </label>
                        <SelectInput
                            options={setYesNoOption.map((source) => ({
                              label: source.label,
                              value: source.value,
                            }))}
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

              <div>
                {(editedField.type === FieldTypes.SELECT ||
                    editedField.type === FieldTypes.MULTISELECT ||
                    editedField.type === FieldTypes.SELECT_SEARCH ||
                    editedField.type === FieldTypes.MULTI_SELECT_SEARCH) && (
                    <div className="field-container">
                      <label
                          htmlFor="field-predefined-data-source"
                          className="field-label"
                      >
                        {STRINGS.PREDEFINED_DATA_SOURCE}
                      </label>
                      <SelectInput
                          options={[
                            ...PREDEFINED_DATA_SOURCES.map((source) => ({
                              label: source.name,
                              value: source.name,
                            })),
                          ]}
                          value={selectedPredefinedDataSource}
                          onChange={handlePredefinedDataSourceChange}
                          placeholder={STRINGS.SELECT_PREDEFINE_DATA_SOURCE}
                          multiSelect={false}
                      />
                    </div>
                )}
              </div>

              <div>

              </div>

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
                  />
                </div>
                <div className="field-container">
                  <label htmlFor="field-label" className="field-label">
                    {STRINGS.FIELD_LABEL}<span className="required">*</span>
                  </label>
                  <Input
                      type="text"
                      name="label"
                      placeholder={STRINGS.ENTER_FIELD_LABEL}
                      value={editedField.label}
                      onChange={handleChange}
                      required
                  />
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
                  />
                </div>

              </div>
              <div className="field-container">
                <div className="section-header-button">
                  <label htmlFor="field-helper-text" className="field-label">
                    {STRINGS.HELPER_TEXT}
                  </label>
                  <Button onClick={addHelperText}>{STRINGS.ADD_HELPER_TEXT || "Add Helper Text"}</Button>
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
                                style={{ flex: 1 }} // make input take available space
                            />
                            <button
                                onClick={() => removeHelperText(index)}
                                aria-label="Remove helper text"
                                className="remove-helper-text"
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
                      id="field-description"
                      type="text"
                      name="description"
                      placeholder={STRINGS.ENTER_FIELD_DESCRIPTION}
                      value={editedField.description}
                      onChange={handleChange}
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
                      placeholder={STRINGS.TRUE_OR_FALSE}
                      value={editedField.hidden}
                      onChange={handleChange}
                  />
                </div>
                <div className="field-container">
                  <label htmlFor="field-css-class" className="field-label">
                    {STRINGS.CSS_CLASS}
                  </label>
                  <SearchableSelectInput
                      options={[
                        { label: "field-css-class1", value: "field-css-class1" },
                        { label: "field-css-class2", value: "field-css-class2" },
                        { label: "field-css-class3", value: "field-css-class3" },
                        { label: "field-css-class4", value: "field-css-class4" },
                        { label: "field-css-class5", value: "field-css-class5" },
                        { label: "field-css-class7", value: "field-css-class7" },
                      ]}
                      value={editedField.cssClass}
                      onChange={(value) =>
                          handleChange({
                            target: { name: "cssClass", value },
                          } as React.ChangeEvent<HTMLInputElement>)
                      }
                      placeholder={STRINGS.SELECT_CSS_CLASS}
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
                      placeholder={STRINGS.COMMA_SEPARATED_FIELD_IDS}
                      value={editedField.dependsOn.join(",")}
                      onChange={handleChange}
                  />
                </div>
                <div className="field-container">
                  <label htmlFor="field-visibility" className="field-label">
                    {STRINGS.VISIBILITY}
                  </label>
                  <Input
                      type="text"
                      name="visibility"
                      placeholder={STRINGS.ENTER_VISIBILITY_CONDITION}
                      value={editedField.visibility}
                      onChange={handleChange}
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
                      placeholder={STRINGS.ENTER_EDITABILITY_CONDITION}
                      value={editedField.editability}
                      onChange={handleChange}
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
                      <label
                          htmlFor="field-inLineProcessId"
                          className="field-label"
                      >
                        {STRINGS.INLINE_PROCESS_ID}
                      </label>
                      <Input
                          type="text"
                          name="inLineProcessId"
                          value={editedField.inLineProcessId}
                          onChange={handleChange}
                      />
                    </div>
                    <div className="field-container">
                      <label
                          htmlFor="field-inLineProcessText"
                          className="field-label"
                      >
                        {STRINGS.INLINE_PROCESS_BUTTON_TEXT}
                      </label>
                      <Input
                          type="text"
                          name="inLineProcessText"
                          value={editedField.inLineProcessText}
                          onChange={handleChange}
                      />
                      {inLineProcessTextError && (
                          <p
                              className="error-text"
                              style={{ color: "red", marginTop: "5px" }}
                          >
                            {inLineProcessTextError}
                          </p>
                      )}
                    </div>
                  </div>
              )}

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
                  />
                </div>
                {(editedField.type === FieldTypes.TEXT ||
                    editedField.type === FieldTypes.NUMBER ||
                    editedField.type === FieldTypes.EMAIL ||
                    editedField.type === FieldTypes.CURRENCY ||
                    editedField.type === FieldTypes.TEL ||
                    editedField.type === FieldTypes.URL) && (
                    <div className="field-container">
                      <label
                          htmlFor="field-inlineProcessTrigger"
                          className="field-label"
                      >
                        {STRINGS.INLINE_PROCESS_TRIGGER}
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
                                target: { name: "inlineProcessTrigger", value },
                              } as React.ChangeEvent<HTMLInputElement>)
                          }
                          placeholder={STRINGS.SELECT_INLINE_PROCESS_TRIGGER}
                          multiSelect={false}
                      />
                      {inlineProcessTriggerError && (
                          <p
                              className="error-text"
                              style={{ color: "red", marginTop: "5px" }}
                          >
                            {inlineProcessTriggerError}
                          </p>
                      )}
                    </div>
                )}
              </div>

              <div className="field-container">
                <label htmlFor="field-formula" className="field-label">
                  Formula
                </label>
                <Input
                    type="text"
                    name="formula"
                    placeholder="Enter formula for dynamic value"
                    value={editedField.formula}
                    onChange={handleChange}
                />
              </div>

              {editedField.type === FieldTypes.TEXT && (
                  <div className="field-section">
                    <h3>Text Field Settings</h3>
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
                      <div className="field-container">
                        <label htmlFor="field-disabled" className="field-label">
                          {STRINGS.DISABLE}
                        </label>
                        <Input
                            type="text"
                            name="disabled"
                            value={editedField.disabled}
                            onChange={handleChange}
                        />
                      </div>
                    </div>
                    <div className="field-group field-row">
                      <div className="field-container">
                        <label
                            htmlFor="field-readOnlyDisplay"
                            className="field-label"
                        >
                          {STRINGS.READ_ONLY_DISPLAY}
                        </label>
                        <Input
                            type="text"
                            name="readOnlyDisplay"
                            value={editedField.readOnlyDisplay}
                            onChange={handleChange}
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
                        />
                      </div>
                    </div>
                  </div>
              )}

              {editedField.type === FieldTypes.CHECKBOX && (
                  <div className="field-section">
                    <h3>{STRINGS.CHECKBOX_SETTINGS}</h3>
                    <div className="field-group field-row">
                      <div className="field-container">
                        <label
                            htmlFor="field-checked-value"
                            className="field-label"
                        >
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
                        <label
                            htmlFor="field-unchecked-value"
                            className="field-label"
                        >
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
              )}

              <div className="field-section">
                <div className="section-header-button">
                  <h3>{STRINGS.ADDITIONAL_VALIDATION}</h3>
                  <Button onClick={addValidation}>{STRINGS.ADD_VALIDATION}</Button>
                </div>

                {editedField.validations?.length > 0 && (
                    <div className="validations-container">
                      {editedField.validations.map((validation, index) => (
                          <div key={index} className="validation-card">
                            <div className="validation-card-content">
                              <div className="validation-card-header">
                                <button
                                    onClick={() => removeValidation(index)}
                                    aria-label="Remove validation"
                                >
                                  <img src={Delete} />
                                </button>
                              </div>
                              <div className="field-container">
                                <SearchableSelectInput
                                    options={getValidationOptions()}
                                    value={validation.type}
                                    onChange={(value) =>
                                        updateValidation(index, "type", value)
                                    }
                                    placeholder={STRINGS.SELECT_TYPE}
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
                                />
                              </div>
                            </div>
                          </div>
                      ))}
                    </div>
                )}

                {!editedField.validations?.length && (
                    <p className="help-text">
                      {STRINGS.NO_ADDITIONAL_VALIDATION}
                    </p>
                )}
              </div>

              {showOptionsEditor && (
                  <div className="field-section">
                    {editedField.type !== FieldTypes.RADIO &&
                        editedField.type !== FieldTypes.CHECKBOX && (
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
                                    value={editedField.dataSource?.type || DataSourceType.STATIC}
                                    onChange={(value) =>
                                        handleChange({
                                          target: { name: "dataSource.type", value },
                                        } as React.ChangeEvent<HTMLInputElement>)
                                    }
                                    placeholder={STRINGS.SELECT_OPTION_TYPE}
                                    multiSelect={false}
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
                                />
                              </div>

                              {(editedField.dataSource?.type === DataSourceType.API ||
                                  editedField.dataSource?.type === DataSourceType.KEY_VALUE) && (
                                  <>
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
                                          value={editedField.dataSource?.debounceMs}
                                          onChange={handleChange}
                                          placeholder={STRINGS.ENTER_THE_DEBOUNCE_TIME}
                                      />
                                      <p className="help-text">
                                        {STRINGS.SPECIFY_THE_DEBOUNCE_TIME}
                                      </p>
                                    </div>
                                    <div className="field-container">
                                      <label
                                          htmlFor="field-min-chars"
                                          className="field-label"
                                      >
                                        {STRINGS.MIN_CHARS}
                                      </label>
                                      <Input
                                          type="number"
                                          name="dataSource.minChars"
                                          value={editedField.dataSource?.minChars}
                                          onChange={handleChange}
                                          placeholder={STRINGS.ENTER_MINIMUM_CHAR}
                                      />
                                      <p className="help-text">
                                        {STRINGS.SPECIFY_THE_MINIMUM_CHAR}
                                      </p>
                                    </div>
                                  </>
                              )}
                            </>
                        )}

                    {editedField.type !== FieldTypes.RADIO &&
                        editedField.type !== FieldTypes.CHECKBOX &&
                        editedField.dataSource?.type === DataSourceType.API && (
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
                                    value={editedField?.dataSource?.endpoint || ""}
                                    placeholder="e.g., https://api.example.com/data"
                                    onChange={handleChange}
                                />
                                <p className="help-text">
                                  {STRINGS.SPECIFY_API_ENDPOINT}
                                </p>
                              </div>
                              <div className="field-container">
                                <label
                                    htmlFor="field-method-type"
                                    className="field-label"
                                >
                                  {STRINGS.METHOD_TYPE}
                                </label>
                                <SelectInput
                                    options={[
                                      { label: DataSourceType.GET, value: DataSourceType.GET },
                                      { label: DataSourceType.POST, value: DataSourceType.POST },
                                    ]}
                                    value={editedField.dataSource?.method || DataSourceType.GET}
                                    onChange={(value) =>
                                        handleChange({
                                          target: { name: "dataSource.method", value },
                                        } as React.ChangeEvent<HTMLInputElement>)
                                    }
                                    placeholder={STRINGS.SELECT_METHOD_TYPE}
                                    multiSelect={false}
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
                                    id="field-api-body-params"
                                    name="dataSource.bodyParams"
                                    value={editedField.dataSource?.bodyParams || ""}
                                    onChange={handleChange}
                                    placeholder={STRINGS.ENTER_API_PAYLOAD}
                                    className="field-textarea"
                                />
                                {InvalidBodyParamsError && (
                                    <div className="error-text">
                                      {`Invalid body params ${InvalidBodyParamsError}`}
                                    </div>
                                )}
                              </div>

                              <div className="field-section">
                                <h4>{STRINGS.API_RESPONSE_MAPPING}</h4>
                                <div className="field-container">
                                  <label
                                      htmlFor="field-value-key"
                                      className="field-label"
                                  >
                                    {STRINGS.VALUE_KEY}
                                  </label>
                                  <Input
                                      type="text"
                                      name="dataSource.responseMapping.value"
                                      value={
                                          editedField.dataSource?.responseMapping?.value ||
                                          ""
                                      }
                                      placeholder={STRINGS.ID_CODE_PLACEHOLDER}
                                      onChange={handleChange}
                                  />
                                  <p className="help-text">
                                    {STRINGS.ADD_OPTION_DESC}
                                  </p>
                                </div>

                                <div className="field-container">
                                  <label
                                      htmlFor="field-label-key"
                                      className="field-label"
                                  >
                                    {STRINGS.LABEL_KEY}
                                  </label>
                                  <Input
                                      type="text"
                                      name="dataSource.responseMapping.label"
                                      value={
                                          editedField.dataSource?.responseMapping?.label ||
                                          ""
                                      }
                                      placeholder={STRINGS.NAME_TITLE_PLACEHOLDER}
                                      onChange={handleChange}
                                  />
                                  <p className="help-text">
                                    {STRINGS.ADD_OPTION_DESC}
                                  </p>
                                </div>
                              </div>
                            </>
                        )}

                    {(editedField.type === FieldTypes.RADIO ||
                        editedField.type === FieldTypes.CHECKBOX ||
                        editedField.dataSource?.type === DataSourceType.STATIC) && (
                        <>
                          <div className="section-header-button">
                            <Button type="button" onClick={addOption}>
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
                                      >
                                        <img src={Delete} />
                                      </button>
                                    </div>
                                    <div className="field-container">
                                      <Input
                                          type="text"
                                          value={option.value || ""}
                                          onChange={(e) =>
                                              updateOption(index, "value", e.target.value)
                                          }
                                          placeholder={STRINGS.OPTION_VALUE}
                                      />
                                    </div>

                                    <div className="field-container">
                                      <Input
                                          type="text"
                                          value={option.label || ""}
                                          onChange={(e) =>
                                              updateOption(index, "label", e.target.value)
                                          }
                                          placeholder={STRINGS.OPTION_LABEL}
                                      />
                                    </div>

                                    <div className="field-container">
                                      <Input
                                          type="text"
                                          value={option.description || ""}
                                          onChange={(e) =>
                                              updateOption(
                                                  index,
                                                  "description",
                                                  e.target.value
                                              )
                                          }
                                          placeholder={STRINGS.OPTION_DESC}
                                      />
                                    </div>

                                    {(editedField.type === FieldTypes.RADIO ||
                                        editedField.type === FieldTypes.CHECKBOX) && (
                                        <div className="field-container">
                                          <Input
                                              type="text"
                                              value={option.icon || ""}
                                              onChange={(e) =>
                                                  updateOption(index, "icon", e.target.value)
                                              }
                                              placeholder={STRINGS.OPTION_ICON}
                                          />
                                        </div>
                                    )}
                                  </div>
                                </div>
                            ))}
                          </div>

                          {((editedField.dataSource?.data?.length === 0 &&
                                  editedField.type !== FieldTypes.RADIO &&
                                  editedField.type !== FieldTypes.CHECKBOX) ||
                              (editedField.options?.length === 0 &&
                                  (editedField.type === FieldTypes.RADIO ||
                                      editedField.type === FieldTypes.CHECKBOX))) && (
                              <p className="help-text">
                                {STRINGS.NO_OPTION_DEFINE}
                              </p>
                          )}

                          {(editedField.dataSource?.data?.length > 0 ||
                              editedField.options?.length > 0) && (
                              <div className="options-debug">
                                <p className="help-text">{STRINGS.CURRENT_OPTIONS}</p>
                                <pre>{debugOptions}</pre>
                              </div>
                          )}
                        </>
                    )}

                    {editedField.type !== FieldTypes.RADIO &&
                        editedField.type !== FieldTypes.CHECKBOX &&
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

              {(editedField.type === FieldTypes.FILE ||
                  editedField.type === FieldTypes.ATTACHMENT) && (
                  <div className="field-section">
                    <h3>{STRINGS.FILE_UPLOAD_SETTINGS}</h3>
                    <div className="field-container">
                      <label htmlFor="field-accept" className="field-label">
                        {STRINGS.ACCEPT_FILE_TYPE}
                      </label>
                      <Input
                          id="field-accept"
                          name="accept"
                          type="text"
                          placeholder="e.g., .pdf,.jpg,.png"
                          value={editedField.accept || ""}
                          onChange={handleChange}
                      />
                    </div>
                    <div className="field-container checkbox-container">
                      <input
                          id="field-multiple"
                          name="multiple"
                          type="checkbox"
                          className="field-checkbox"
                          checked={!!editedField.multiple}
                          onChange={handleCheckboxChange}
                      />
                      <label htmlFor="field-multiple" className="checkbox-label">
                        {STRINGS.ALLOW_MULTI_FILES}
                      </label>
                    </div>
                  </div>
              )}

              <div className="field-section">
                <h3>Layout Settings</h3>
                <div className="field-container">
                  <label htmlFor="field-column-count" className="field-label">
                    {STRINGS.COLUMN_COUNT}
                  </label>
                  <SelectInput
                      options={[
                        { label: "1", value: "1" },
                        { label: "2", value: "2" },
                        { label: "3", value: "3" },
                        { label: "4", value: "4" },
                      ]}
                      value={editedField?.layout?.columnCount || "1"}
                      onChange={(value) =>
                          handleChange({
                            target: { name: "layout.columnCount", value },
                          } as React.ChangeEvent<HTMLInputElement>)
                      }
                      placeholder={STRINGS.SELECT_COLUMN_COUNT}
                      multiSelect={false}
                  />
                </div>
                {(editedField.type === FieldTypes.RADIO ||
                    editedField.type === FieldTypes.CHECKBOX) && (
                    <div className="field-container">
                      <label htmlFor="field-alignment" className="field-label">
                        {STRINGS.ALIGNMENT}
                      </label>
                      <SelectInput
                          options={[
                            { label: LayoutType.VERTICAL_LABEL, value: LayoutType.VERTICAL },
                            { label: LayoutType.HORIZONTAL_LABEL, value: LayoutType.HORIZONTAL },
                          ]}
                          value={editedField?.layout?.alignment || LayoutType.VERTICAL}
                          onChange={(value) =>
                              handleChange({
                                target: { name: "layout.alignment", value },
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
              <Button type="button" variant="secondary" onClick={onClose}>
                {STRINGS.CANCEL}
              </Button>
              <Button
                  type="submit"
                  variant="primary"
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

export default AddDynamicField;
