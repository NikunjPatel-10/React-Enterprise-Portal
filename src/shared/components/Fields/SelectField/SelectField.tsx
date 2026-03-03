import React, { useEffect, useRef, useState, useMemo } from "react";
import axiosInstance, { API_BASE_URL } from "../../../../utils/axios.ts";
import { FormField } from "../../../utilities/model/form.model";
import { FieldWrapper } from "../../FieldWrapper/FieldWrapper";
import SelectInput from "../../Inputs/SelectInput/SelectInput";
import SearchableSelectInput from "../../Inputs/SearchableSelectInput/SearchableSelectInput.tsx";
import { IsLoading } from "../../../utilities/model/loading.model.ts";
import {useForm} from "../../../../store/FormContext.tsx";
import styles from './../../../../pages/ResourceEnrichmentDetails/components/ProfileDetails/ProfileDetails.module.css'
import {DataSourceType} from "../../../../core/utilities/enums/core.enum.ts";
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";

interface Option {
  label: string;
  value: string;
  description?: string;
}

interface SelectFieldProps {
  field: FormField;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  touched?: boolean;
  formView?: boolean;
  formValues: Record<string, any>;
}

// Cache for API responses to prevent duplicate calls
const apiResponseCache = new Map<string, Option[]>();

export const SelectField: React.FC<SelectFieldProps> = ({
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
  const [loading, setLoading] = useState<IsLoading>({
    fieldId: "",
    state: false,
  });
  const [keyInput, setKeyInput] = useState("");
  const optionsLoadedRef = useRef<boolean>(false);

  const getNestedValue = (obj: any, path: string | string[]): any => {
    if (Array.isArray(path)) return path.reduce((acc, key) => acc?.[key], obj);
    return path.split(".").reduce((acc, key) => acc?.[key], obj);
  };

  useEffect(() => {
    if (field.dependsOn) optionsLoadedRef.current = false;
  }, [
    field.dependsOn
        ? typeof field.dependsOn === "string"
            ? formValues?.[field.dependsOn]
            : field.dependsOn.map((dep) => formValues?.[dep]).join(",")
        : null,
  ]);

  const fetchKeyValueOptions = async () => {
    if (field.dataSource?.type !== DataSourceType.KEY_VALUE) return;

    const {
      endpoint,
      responseMapping = {},
      fixedParams = {},
      key,
    } = field.dataSource;

    // Create a cache key based on the key name
    const cacheKey = `KEY_VALUE_${key}`;

    // Check if we have cached data
    if (apiResponseCache.has(cacheKey)) {
      setOptions(apiResponseCache.get(cacheKey) || []);
      return;
    }

    setLoading({ fieldId: field.id, state: true });

    try {
      const response = await axiosInstance.get(
          `${API_BASE_URL}/enterprise/get-key-value?moduleId=0&keyName=${key}&searchable=&searchParam=&page=1&size=10`
      );

      let itemsToProcess: any[] = [];
      if (
          Array.isArray(responseMapping.items) &&
          responseMapping.items.length === 0
      ) {
        itemsToProcess = response?.data?.rdata || [];
      } else if (responseMapping.items) {
        itemsToProcess =
            getNestedValue(response?.data, responseMapping.items) || [];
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
    } catch (err) {
      console.error("KEY_VALUE fetch failed:", err);
      setOptions([]);
    } finally {
      setLoading({ fieldId: field.id, state: false });
    }
  };

  useEffect(() => {
    if (field.dataSource?.type === DataSourceType.KEY_VALUE) {
      fetchKeyValueOptions();
    }
  }, [keyInput]);

  useEffect(() => {
    if (field.dataSource?.type === DataSourceType.KEY_VALUE) return;

    const fetchDynamicOptions = async () => {
      if (
          field.dataSource?.type === DataSourceType.STATIC &&
          field.dataSource?.data?.length > 0
      ) {
        setOptions(field.dataSource.data);
        optionsLoadedRef.current = true;
        return;
      }

      if (field.dataSource?.type !== DataSourceType.API) return;

      if (field.dependsOn) {
        if (
            typeof field.dependsOn === "string" &&
            !formValues?.[field.dependsOn]
        ) {
          setOptions([]);
          return;
        } else if (
            Array.isArray(field.dependsOn) &&
            !field.dependsOn.every((dep) => formValues?.[dep])
        ) {
          setOptions([]);
          return;
        }
      }

      // For fields without dependencies, use cached options if available
      if (!field.dependsOn && options.length > 0) return;

      let url = field.dataSource.endpoint;
      const responseMap = field.dataSource.responseMapping || {};

      const method = (field.dataSource.method || DataSourceType.GET).toUpperCase();
      const bodyParams = field.dataSource.bodyParams || {};

      // URL parameter replacement
      const matches = url.match(/{{(.*?)}}/g);
      if (matches) {
        for (const match of matches) {
          const key = match.replace(/{{|}}/g, "");
          const val = formValues[key];
          if (val) {
            url = url.replace(match, val);
          } else {
            return;
          }
        }
      }

      let finalUrl = url;
      if (method === DataSourceType.GET && Object.keys(bodyParams).length > 0) {
        const queryParams = Object.entries(bodyParams)
            .map(([key, value]) => {
              const val =
                  typeof value === "string" && value.startsWith("${")
                      ? formValues[value.replace(/[${}]/g, "")] || ""
                      : value;
              return `${encodeURIComponent(key)}=${encodeURIComponent(val)}`;
            })
            .join("&");
        finalUrl = `${url}${url.includes("?") ? "&" : "?"}${queryParams}`;
      }

      // Create a cache key based on the URL and method
      const dependencyValues = field.dependsOn 
        ? typeof field.dependsOn === "string"
          ? formValues?.[field.dependsOn]
          : field.dependsOn.map((dep) => formValues?.[dep]).join(",")
        : "";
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
          case DataSourceType.GET:
            response = await axiosInstance.get(finalUrl);
            break;
          case DataSourceType.POST:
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

        console.log("itemsToProcess",itemsToProcess)
        console.log("responseMap before mapping", responseMap);
        const dynamicOpts: Option[] = itemsToProcess.map((item: any) => ({
          value: getNestedValue(item, responseMap.value || "id"),
          label: getNestedValue(item, responseMap.label || "value"),
          description: "",
        }));

        // Cache the results
        apiResponseCache.set(cacheKey, dynamicOpts);

        setOptions(dynamicOpts);
        optionsLoadedRef.current = true;
      } catch (error) {
        console.error("API fetch failed:", error);
        setOptions([]);
      } finally {
        setLoading({ fieldId: field.id, state: false });
      }
    };

    fetchDynamicOptions();
  }, [
    field.id,
    field.dataSource,
    field.dependsOn
        ? typeof field.dependsOn === "string"
            ? formValues?.[field.dependsOn]
            : field.dependsOn.map((dep) => formValues?.[dep]).join(",")
        : null,
  ]);

  const isMultiSelect = field.isMultiSelect || field.type.includes("MULTI");
  const isSearchable = field?.type === 'SELECT';
  const {evaluateEditability} = useForm();
  const disable = !evaluateEditability(field);
  if (formView === true) {
    // When in form view mode, only show the label and value
    return (
        <FieldWrapper field={field} error={error} touched={touched}  formView={formView}>
          <div className={styles.profileDetailsField}>
            {options.find(option => option.value === value)?.label || value || '-'}
          </div>
        </FieldWrapper>
    );
  }

  return (
    <FieldWrapper field={field} error={error} touched={touched}  formView={formView}>
      {!isSearchable ? (
        <SearchableSelectInput
          options={options}
          value={value}
          disabled={disable}
          onChange={onChange}
          placeholder={field.placeholder || STRINGS.SELECT_AN_OPTION}
          errorMessage={error}
          required={field.required}
          isDynamicFormField={true}
          // multiSelect={isMultiSelect}
        />
      )
       : (
        <SelectInput
          options={options}
          value={value}
          onChange={onChange}
          disabled={disable}
          placeholder={field.placeholder || STRINGS.SELECT_AN_OPTION}
          errorMessage={error}
          required={field.required}
          multiSelect={isMultiSelect}
          isDynamicFormField={true}
        />
      )}
      {loading.state && loading.fieldId === field.id && (
        <div className="text-sm text-gray-500 mt-1">Loading options...</div>
      )}
    </FieldWrapper>
  );
};
