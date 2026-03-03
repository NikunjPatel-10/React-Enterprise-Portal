
import React, {useEffect, useRef, useState, useMemo} from 'react';
import {FormField} from '../../../utilities/model/form.model';
import {FieldWrapper} from '../../FieldWrapper/FieldWrapper';
import SearchableSelectInput from '../../Inputs/SearchableSelectInput/SearchableSelectInput';
import {IsLoading} from "../../../utilities/model/loading.model.ts";
import axiosInstance from '../../../../utils/axios.ts';
import {useForm} from "../../../../store/FormContext.tsx";
import styles from './../../../../pages/ResourceEnrichmentDetails/components/ProfileDetails/ProfileDetails.module.css'
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";

interface Option {
    label: string;
    value: string;
    description?: string;
}

// Cache for API responses to prevent duplicate calls
const apiResponseCache = new Map<string, Option[]>();

interface SearchableSelectFieldProps {
    field: FormField;
    value: string;
    onChange: (value: string) => void;
    onBlur: () => void;
    error?: string;
    touched?: boolean;
    formView?: boolean;
    formValues: Record<string, any>;
}

export const SearchableSelectField: React.FC<SearchableSelectFieldProps> = ({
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
    const [loading, setLoading] = useState<IsLoading>({fieldId: '', state: false});
    const [oldValue, setOldValue] = useState('');
    const optionsLoadedRef = useRef<boolean>(false);
    const valueSetRef = useRef<boolean>(false);
    const {evaluateEditability} = useForm();

    console.log("value",value)

    const disable = !evaluateEditability(field);
    const getNestedValue = (obj: any, path?: string): any => {
        if (!path || typeof path !== 'string' || path.trim() === '') return obj;
        return path.split('.').reduce((acc, part) => acc?.[part], obj);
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

    useEffect(() => {
        if (field.dependsOn) optionsLoadedRef.current = false;
    }, [
        field.dependsOn
            ? typeof field.dependsOn === 'string'
                ? getDependentFieldValue(field.dependsOn)
                : field.dependsOn.map(dep => getDependentFieldValue(dep)).join(',')
            : null
    ]);

    useEffect(() => {
        if (field.dataSource?.type === "KEY_VALUE") return;

        const fetchDynamicOptions = async () => {
            // STATIC options
            if (
                field.dataSource?.type === "STATIC" &&
                field.dataSource?.data?.length > 0
            ) {
                setOptions(field.dataSource.data);
                optionsLoadedRef.current = true;
                return;
            }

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

            if (!field.dependsOn && !field.dataSource.dependsOn && options.length > 0) return;

            let url = field.dataSource.endpoint;
            const responseMap = field.dataSource.responseMapping || {};

            const method = (field.dataSource.method || "GET").toUpperCase();
            const bodyParams = {...(field.dataSource.bodyParams || {})};

            // Process bodyParams to replace template variables with actual values
            Object.keys(bodyParams).forEach(key => {
                const paramValue = bodyParams[key];
                if (typeof paramValue === "string" && paramValue.startsWith("${") && paramValue.endsWith("}")) {
                    const fieldId = paramValue.substring(2, paramValue.length - 1);
                    bodyParams[key] = getDependentFieldValue(fieldId) || "";
                }
            });

            // URL template replacement
            const matches = url.match(/{{(.*?)}}/g);
            if (matches) {
                for (const match of matches) {
                    const key = match.replace(/{{|}}/g, "");
                    const val = getDependentFieldValue(key);
                    if (val) {
                        url = url.replace(match, val);
                    } else {
                        return;
                    }
                }
            }

            let finalUrl = url;
            if (method === "GET" && Object.keys(bodyParams).length > 0) {
                const queryParams = Object.entries(bodyParams)
                    .map(([key, value]) => {
                        return `${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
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
                    : [])
            ].join(',');

            const cacheKey = `${method}_${finalUrl}_${dependencyValues}`;

            // Check if we have cached data
            if (apiResponseCache.has(cacheKey)) {
                setOptions(apiResponseCache.get(cacheKey) || []);
                optionsLoadedRef.current = true;
                return;
            }

            setLoading({fieldId: field.id, state: true});

            try {
                let response;
                if (method === "GET") {
                    response = await axiosInstance.get(finalUrl);
                } else if (method === "POST") {
                    response = await axiosInstance.post(url, bodyParams);
                } else {
                    throw new Error(`Unsupported method: ${method}`);
                }

                // Handle items convention
                let itemsToProcess: any[] = [];

                if (Array.isArray(responseMap.items)) {
                    // Our agreed convention: array = example -> fallback to rdata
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
            } catch (error) {
                console.error("API fetch failed:", error);
                setOptions([]);
            } finally {
                setLoading({fieldId: field.id, state: false});
            }
        };

        fetchDynamicOptions();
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

    // This effect runs when options are loaded and we have a value to pre-select
    useEffect(() => {
        // If we already processed the value or there's no value to set, skip
        if (oldValue === value && (valueSetRef.current || !value || options.length === 0)) return;
        // Find the matching option by value (allowing for string/number type differences)
        const matchingOption = options.find(opt =>
            opt.value.toString() === value.toString()
        );

        if (matchingOption) {
            // We've found a match, update the value with the proper option value
            onChange(matchingOption.value);
            valueSetRef.current = true;
            setOldValue(matchingOption.value);
        }
    }, [options, value, onChange]);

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
            <SearchableSelectInput
                options={options}
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                disabled={disable}
                placeholder={field.placeholder || STRINGS.SELECT_AN_OPTION}
                errorMessage={error}
                required={field.required}
                isDynamicFormField={true}
            />
            {loading.state && loading.fieldId === field.id && (
                <div className="text-sm text-gray-500 mt-1">Loading options...</div>
            )}
        </FieldWrapper>
    );
};
