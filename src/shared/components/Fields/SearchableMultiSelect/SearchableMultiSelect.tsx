import React, { useEffect, useRef, useState, useMemo } from "react";
import axiosInstance, { API_BASE_URL } from "../../../../utils/axios.ts";
import { FormField } from "../../../utilities/model/form.model";
import { FieldWrapper } from "../../FieldWrapper/FieldWrapper";
import SearchableMultiSelectInput from "../../Inputs/SearchableMultiSelectInput/SearchableMultiSelectInput";
import { IsLoading } from "../../../utilities/model/loading.model.ts";
import {useForm} from "../../../../store/FormContext.tsx";
import styles from './../../../../pages/ResourceEnrichmentDetails/components/ProfileDetails/ProfileDetails.module.css'
// import styles from "../../../../pages/CustomerDetails/components/ProfileDetails/ProfileDetails.module.css";

interface Option {
  label: string;
  value: string;
  description?: string;
}

// Cache for API responses to prevent duplicate calls
const apiResponseCache = new Map<string, Option[]>();

interface SearchableMutliSelectFieldProps {
  field: FormField;
  value: string | string[];
  onChange: (value: string | string[]) => void;
  onBlur: () => void;
  error?: string;
  touched?: boolean;
  formView?: boolean;
  formValues: Record<string, any>;
}

export const SearchableMultiSelectField: React.FC<SearchableMutliSelectFieldProps> = ({
  field,
  value,
  onChange,
  onBlur,
  error,
  touched,
  formValues,
                                                                                        formView,
}) => {
  const [options, setOptions] = useState<Option[]>([]);
  const [loading, setLoading] = useState<IsLoading>({ fieldId: "", state: false });
  const [keyInput, setKeyInput] = useState("");
  const optionsLoadedRef = useRef<boolean>(false);

  const getArrayValue = (val: string | string[]): string[] => {
    if (Array.isArray(val)) return val;
    if (typeof val === "string" && val.trim() !== "") return val.split(",");
    return [];
  };

  const getNestedValue = (obj: any, path: string | string[]): any => {
    if (Array.isArray(path)) return path.reduce((acc, part) => acc?.[part], obj);
    return path.split(".").reduce((acc, part) => acc?.[part], obj);
  };

  // Helper function to get the value of a dependent field, handling repeating sections
  const getDependentFieldValue = (dependentFieldId: string): any => {
    // Check if this field is in a repeating section
    const fieldIdMatch = field.id.match(/^(.+)_(\d+)_(.+)$/);

    if (fieldIdMatch) {
      // This field is in a repeating section
      const [, sectionId, indexStr, baseFieldId] = fieldIdMatch;
      const index = parseInt(indexStr, 10);

      // Check if the dependent field is also in this repeating section
      // First try to get the value from the same repeating section instance
      const repeatingDependentFieldId = `${sectionId}_${index}_${dependentFieldId}`;
      if (formValues[repeatingDependentFieldId] !== undefined) {
        return formValues[repeatingDependentFieldId];
      }

      // Check if the formValues contains the repeating section data structure
      // This is the case in the renderer view
      if (formValues[sectionId] && Array.isArray(formValues[sectionId]) && formValues[sectionId][index]) {
        const repeatingItemValue = formValues[sectionId][index][dependentFieldId];
        if (repeatingItemValue !== undefined) {
          return repeatingItemValue;
        }
      }
    }

    // Fall back to regular field lookup
    return formValues[dependentFieldId];
  };

  // Reset options if dependencies change
  useEffect(() => {
    if (field.dependsOn) {
      optionsLoadedRef.current = false;
    }
  }, [
    field.dependsOn
      ? typeof field.dependsOn === "string"
        ? getDependentFieldValue(field.dependsOn)
        : field.dependsOn.map(dep => getDependentFieldValue(dep)).join(",")
      : null
  ]);

  const fetchKeyValueOptions = async () => {
    if (field.dataSource?.type !== "KEY_VALUE") return;

    const { endpoint, responseMapping = {}, fixedParams = {}, key } = field.dataSource;

    // Create a cache key based on the key name
    const cacheKey = `KEY_VALUE_${key}`;

    // Check if we have cached data
    if (apiResponseCache.has(cacheKey)) {
      setOptions(apiResponseCache.get(cacheKey) || []);
      optionsLoadedRef.current = true;
      return;
    }

    setLoading({ fieldId: field.id, state: true });

    try {
      const response = await axiosInstance.get(
        `${API_BASE_URL}/enterprise/get-key-value?moduleId=0&keyName=${key}&searchable=&searchParam=&page=1&size=10`
      );

      let itemsToProcess: any[] = [];
      if (responseMapping.items) {
        itemsToProcess = getNestedValue(response?.data, responseMapping.items) || [];
      } else {
        itemsToProcess = response?.data?.rdata || [];
      }

      const newOptions = itemsToProcess.map((item: any) => ({
        value: getNestedValue(item, responseMapping.valueKey || "id"),
        label: getNestedValue(item, responseMapping.labelKey || "value"),
        description: "",
      }));

      // Cache the results
      apiResponseCache.set(cacheKey, newOptions);

      setOptions(newOptions);
      optionsLoadedRef.current = true;
    } catch (err) {
      console.error("KEY_VALUE fetch failed:", err);
      setOptions([]);
    } finally {
      setLoading({ fieldId: field.id, state: false });
    }
  };

  useEffect(() => {
    if (field.dataSource?.type === "KEY_VALUE") {
      fetchKeyValueOptions();
    }
  }, [keyInput]);

  useEffect(() => {
    if (field.dataSource?.type === "KEY_VALUE") return;

    const fetchOptions = async () => {
      // STATIC
      if (field.dataSource?.type === "STATIC" && field.dataSource.data) {
        setOptions(field.dataSource.data);
        optionsLoadedRef.current = true;
        return;
      }

      // Not API? Skip.
      if (field.dataSource?.type !== "API") return;

      // Handle dependsOn for the field itself
      if (field.dependsOn) {
        if (typeof field.dependsOn === "string") {
          const dependentValue = getDependentFieldValue(field.dependsOn);
          if (!dependentValue) {
            setOptions([]);
            return;
          }
        } else if (Array.isArray(field.dependsOn)) {
          const allDependenciesSatisfied = field.dependsOn.every(dep => {
            const dependentValue = getDependentFieldValue(dep);
            return !!dependentValue;
          });

          if (!allDependenciesSatisfied) {
            setOptions([]);
            return;
          }
        }
      }

      // Handle dependsOn for the dataSource
      if (field.dataSource.dependsOn) {
        if (typeof field.dataSource.dependsOn === "string") {
          const dependentValue = getDependentFieldValue(field.dataSource.dependsOn);
          if (!dependentValue) {
            setOptions([]);
            return;
          }
        } else if (Array.isArray(field.dataSource.dependsOn)) {
          const allDependenciesSatisfied = field.dataSource.dependsOn.every(dep => {
            const dependentValue = getDependentFieldValue(dep);
            return !!dependentValue;
          });

          if (!allDependenciesSatisfied) {
            setOptions([]);
            return;
          }
        }
      }

      // If no dependsOn and options are already loaded
      if (!field.dependsOn && !field.dataSource.dependsOn && optionsLoadedRef.current && options.length > 0) return;

      let url = field.dataSource.endpoint;
      const responseMap = field.dataSource.responseMapping || {};
      const method = (field.dataSource.method || "GET").toUpperCase();
      const bodyParams = { ...(field.dataSource.bodyParams || {}) };

      // Process bodyParams to replace template variables with actual values
      Object.keys(bodyParams).forEach(key => {
        const paramValue = bodyParams[key];
        if (typeof paramValue === "string" && paramValue.startsWith("${") && paramValue.endsWith("}")) {
          const fieldId = paramValue.substring(2, paramValue.length - 1);
          bodyParams[key] = getDependentFieldValue(fieldId) || "";
        }
      });

      // Replace {{variables}}
      const matches = url.match(/{{(.*?)}}/g);
      if (matches) {
        for (const match of matches) {
          const key = match.replace(/{{|}}/g, "");
          const val = getDependentFieldValue(key);
          if (!val) return;
          url = url.replace(match, val);
        }
      }

      let finalUrl = url;
      if (method === "GET" && Object.keys(bodyParams).length > 0) {
        const queryParams = Object.entries(bodyParams)
          .map(([k, v]) => {
            return `${encodeURIComponent(k)}=${encodeURIComponent(v)}`;
          })
          .join("&");
        finalUrl = `${url}${url.includes("?") ? "&" : "?"}${queryParams}`;
      }

      // Create a cache key based on the URL, method, and dependencies
      const dependencyValues = [
        ...(field.dependsOn 
          ? (Array.isArray(field.dependsOn) 
              ? field.dependsOn.map(dep => getDependentFieldValue(dep)) 
              : [getDependentFieldValue(field.dependsOn as string)])
          : []),
        ...(field.dataSource?.dependsOn 
          ? (Array.isArray(field.dataSource.dependsOn) 
              ? field.dataSource.dependsOn.map(dep => getDependentFieldValue(dep)) 
              : [getDependentFieldValue(field.dataSource.dependsOn as string)])
          : []),
      ].join(',');

      const cacheKey = `${method}_${finalUrl}_${dependencyValues}`;

      // Check if we have cached data
      if (apiResponseCache.has(cacheKey)) {
        setOptions(apiResponseCache.get(cacheKey) || []);
        optionsLoadedRef.current = true;
        return;
      }

      setLoading({ fieldId: field.id, state: true });

      try {
        let response;
        switch (method) {
          case "GET":
            response = await axiosInstance.get(finalUrl);
            break;
          case "POST":
            response = await axiosInstance.post(url, bodyParams);
            break;
          default:
            throw new Error(`Unsupported method: ${method}`);
        }

        let itemsToProcess: any[] = [];
        if (Array.isArray(responseMap.items)) {
          itemsToProcess = response?.data?.rdata || [];
        } else if (responseMap.items) {
          itemsToProcess =
            getNestedValue(response?.data?.rdata, responseMap.items) || [];
        } else {
          itemsToProcess = response?.data?.rdata || [];
        }
        const dynamicOpts: Option[] = itemsToProcess.map((item: any) => ({
          value: getNestedValue(item, responseMap.value || "id"),
          label: getNestedValue(item, responseMap.label || "value"),
          description: responseMap.description
            ? getNestedValue(item, responseMap.description) || ""
            : "",
        }));

        // Cache the results
        apiResponseCache.set(cacheKey, dynamicOpts);

        setOptions(dynamicOpts);
        optionsLoadedRef.current = true;
      } catch (err) {
        console.error(`Error fetching options for ${field.id}:`, err);
        setOptions([]);
      } finally {
        setLoading({ fieldId: field.id, state: false });
      }
    };

    fetchOptions();
  }, [
    field.id,
    field.dataSource,
    // Include dependencies in the dependency array
    ...(field.dependsOn 
      ? (Array.isArray(field.dependsOn) 
          ? field.dependsOn.map(dep => getDependentFieldValue(dep)) 
          : [getDependentFieldValue(field.dependsOn as string)])
      : []),
    // Include dataSource dependencies in the dependency array
    ...(field.dataSource?.dependsOn 
      ? (Array.isArray(field.dataSource.dependsOn) 
          ? field.dataSource.dependsOn.map(dep => getDependentFieldValue(dep)) 
          : [getDependentFieldValue(field.dataSource.dependsOn as string)])
      : []),
  ]);
  const {evaluateEditability} = useForm();

  const disable = !evaluateEditability(field);
  console.log("disable", disable);
  if (formView === true) {
    const selectedLabels = options
        .filter(opt => value.includes(opt.value))
        .map(opt => opt.label);

    // When in form view mode, only show the label and value
    return (
        <FieldWrapper field={field} error={error} touched={touched}  formView={formView}>
          <div className={styles.profileDetailsField}>
            {selectedLabels.join(", ") ?? "-"}
          </div>
        </FieldWrapper>
    );
  }
  return (
    <FieldWrapper field={field} error={error} touched={touched}  formView={formView}>
      <SearchableMultiSelectInput
          value={getArrayValue(value)}
        options={options}
        disabled={disable}
        onChange={onChange}
          errorMessage={error}
        placeholder={field.placeholder || "Select an option..."}
        required={field.required}
        isDynamicFormField={true}
      />
      {loading.state && loading.fieldId === field.id && (
        <div className="text-sm text-gray-500 mt-1">Loading options...</div>
      )}
    </FieldWrapper>
  );
};
