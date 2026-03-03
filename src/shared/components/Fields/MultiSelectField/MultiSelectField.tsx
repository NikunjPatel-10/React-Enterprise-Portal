import React, {useEffect, useRef, useState, useMemo} from 'react';
import axiosInstance, {API_BASE_URL} from '../../../../utils/axios.ts';
import {FormField} from '../../../utilities/model/form.model';
import {FieldWrapper} from '../../FieldWrapper/FieldWrapper';
import {IsLoading} from '../../../utilities/model/loading.model.ts';
import MultiSelectInput from '../../Inputs/MultiSelectInput/MultiSelectInput.tsx';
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

interface MultiSelectFieldProps {
    field: FormField;
    value: string;
    onChange: (value: string) => void;
    onBlur: () => void;
    error?: string;
    touched?: boolean;
    formView?: boolean;
    formValues: Record<string, any>;
}

export const MultiSelectField: React.FC<MultiSelectFieldProps> = ({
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
    const optionsLoadedRef = useRef<boolean>(false);
    const [keyInput, setKeyInput] = useState('');

    const getNestedValue = (obj: any, path: string | string[]): any => {
        if (Array.isArray(path)) return path.reduce((acc, key) => acc?.[key], obj);
        return path.split('.').reduce((acc, part) => acc?.[part], obj);
    };

    // Reset loaded ref when dependsOn changes
    useEffect(() => {
        if (field.dependsOn) {
            optionsLoadedRef.current = false;
        }
    }, [
        field.dependsOn
            ? typeof field.dependsOn === 'string'
                ? formValues?.[field.dependsOn]
                : field.dependsOn.map(dep => formValues?.[dep]).join(',')
            : null
    ]);

    // Fetch options for KEY_VALUE dataSource
    const fetchKeyValueOptions = async () => {
        const {endpoint, responseMapping = {}, fixedParams = {}, key} = field.dataSource || {};

        // Create a cache key based on the key name
        const cacheKey = `KEY_VALUE_${key}`;

        // Check if we have cached data
        if (apiResponseCache.has(cacheKey)) {
            setOptions(apiResponseCache.get(cacheKey) || []);
            optionsLoadedRef.current = true;
            return;
        }

        setLoading({fieldId: field.id, state: true});
        try {
            const response = await axiosInstance.get(
                `${API_BASE_URL}/enterprise/get-key-value?moduleId=0&keyName=${key}&searchable=&searchParam=&page=1&size=10`
            );

            let itemsToProcess: any[] = [];
            if (Array.isArray(responseMapping.items) && responseMapping.items.length === 0) {
                itemsToProcess = response?.data?.rdata || [];
            } else if (responseMapping.items) {
                itemsToProcess = getNestedValue(response?.data, responseMapping.items) || [];
            } else {
                itemsToProcess = response?.data?.rdata || [];
            }

            const newOptions = itemsToProcess.map((item: any) => ({
                value: getNestedValue(item, responseMapping.valueKey || 'id'),
                label: getNestedValue(item, responseMapping.labelKey || 'value'),
                description: ''
            }));

            // Cache the results
            apiResponseCache.set(cacheKey, newOptions);

            setOptions(newOptions);
            optionsLoadedRef.current = true;
        } catch (err) {
            console.error('KEY_VALUE fetch failed:', err);
            setOptions([]);
        } finally {
            setLoading({fieldId: field.id, state: false});
        }
    };

    useEffect(() => {
        if (field.dataSource?.type === 'KEY_VALUE') {
            fetchKeyValueOptions();
        }
    }, [keyInput]);

    // Fetch options for STATIC and API dataSources
    useEffect(() => {
        const fetchDynamicOptions = async () => {
            if (field.dataSource?.type === 'STATIC' && field.dataSource.data) {
                setOptions(field.dataSource.data);
                optionsLoadedRef.current = true;
                return;
            }

            if (field.dataSource?.type !== 'API') {
                return;
            }

            // Handle dependsOn
            if (field.dependsOn) {
                if (typeof field.dependsOn === 'string' && !formValues?.[field.dependsOn]) {
                    setOptions([]);
                    return;
                }
                if (Array.isArray(field.dependsOn) && !field.dependsOn.every(dep => formValues?.[dep])) {
                    setOptions([]);
                    return;
                }
            }

            if (!field.dependsOn && optionsLoadedRef.current && options.length > 0) {
                return;
            }

            let url = field.dataSource?.endpoint || '';
            const responseMap = field.dataSource?.responseMapping || {};
            const method = (field.dataSource?.method || 'GET').toUpperCase();
            const bodyParams = field.dataSource?.bodyParams || {};

            // URL interpolation
            const matches = url.match(/{{(.*?)}}/g);
            if (matches) {
                for (const match of matches) {
                    const key = match.replace(/{{|}}/g, '');
                    const val = formValues[key];
                    if (!val) return; // skip if any value missing
                    url = url.replace(match, val);
                }
            }

            let finalUrl = url;
            if (method === 'GET' && Object.keys(bodyParams).length > 0) {
                const queryParams = Object.entries(bodyParams)
                    .map(([k, v]) => {
                        const val =
                            typeof v === 'string' && v.startsWith('${')
                                ? formValues[v.replace(/[${}]/g, '')] || ''
                                : v;
                        return `${encodeURIComponent(k)}=${encodeURIComponent(val)}`;
                    })
                    .join('&');
                finalUrl = `${url}${url.includes('?') ? '&' : '?'}${queryParams}`;
            }

            // Create a cache key based on the URL, method, and dependencies
            const dependencyValues = field.dependsOn 
                ? typeof field.dependsOn === 'string'
                    ? formValues?.[field.dependsOn]
                    : field.dependsOn.map(dep => formValues?.[dep]).join(',')
                : '';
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
                switch (method) {
                    case 'GET':
                        response = await axiosInstance.get(finalUrl);
                        break;
                    case 'POST':
                        response = await axiosInstance.post(url, bodyParams);
                        break;
                    default:
                        throw new Error(`Unsupported method: ${method}`);
                }

                let itemsToProcess: any[] = [];
                if (Array.isArray(responseMap.items)) {
                    itemsToProcess = response?.data?.rdata || [];
                } else if (responseMap.items) {
                    itemsToProcess = getNestedValue(response?.data?.rdata, responseMap.items) || [];
                } else {
                    itemsToProcess = response?.data?.rdata || [];
                }

                const dynamicOpts = itemsToProcess.map((item: any) => ({
                    value: getNestedValue(item, responseMap.value || 'id'),
                    label: getNestedValue(item, responseMap.label || 'value'),
                    description: responseMap.description ? getNestedValue(item, responseMap.description) || '' : ''
                }));

                // Cache the results
                apiResponseCache.set(cacheKey, dynamicOpts);

                setOptions(dynamicOpts);
                optionsLoadedRef.current = true;
            } catch (error) {
                console.error(`API fetch failed for ${field.id}:`, error);
                setOptions([]);
            } finally {
                setLoading({fieldId: field.id, state: false});
            }
        };

        if (field.dataSource?.type !== 'KEY_VALUE') {
            fetchDynamicOptions();
        }
    }, [
        field.id,
        field.dataSource,
        field.dependsOn
            ? typeof field.dependsOn === 'string'
                ? formValues?.[field.dependsOn]
                : field.dependsOn.map(dep => formValues?.[dep]).join(',')
            : null
    ]);
    const {evaluateEditability} = useForm();

    const disable = !evaluateEditability(field);
    console.log("disable", disable);
    if (formView === true) {
        console.log("options", options)
        const selectedLabels = options
            .filter(opt => value.includes(opt.value))
            .map(opt => opt.label);
        // When in form view mode, only show the label and value
        return (
            <FieldWrapper field={field} error={error} touched={touched}>
                <div className={styles.profileDetailsField}>
                    {selectedLabels.join(", ") ?? "-"}
                </div>
            </FieldWrapper>
        );
    }
    return (
        <FieldWrapper field={field} error={error} touched={touched}  formView={formView}>
            <MultiSelectInput
                options={options}
                value={Array.isArray(value) ? value : value ? [value] : []}
                onChange={(selectedValues) => onChange(selectedValues)}
                label={field.label}
                placeholder={field.placeholder || 'Select options...'}
                errorMessage={error}
                required={field.required}
                disabled={field.disabled || disable}
            />
            {loading.state && loading.fieldId === field.id && (
                <div className="text-sm text-gray-500 mt-1">Loading options...</div>
            )}
        </FieldWrapper>
    );

};
