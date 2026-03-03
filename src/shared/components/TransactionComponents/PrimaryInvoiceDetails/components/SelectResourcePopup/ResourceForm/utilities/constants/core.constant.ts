
/**
 * Core Constants and Utilities for Customer Form
 * 
 * This file contains utilities for processing nested form data structures,
 * particularly for handling complex form submissions with repeating sections.
 */

/**
 * Global storage for processed form data
 * This object will hold all flattened key-value pairs from the nested structure
 */
export const formData: Record<string, any> = {};

/**
 * Processes a nested object structure and flattens it into the formData object
 * 
 * @param obj - The nested object to process
 * @param parentPath - The current path in the object hierarchy (used for tracking and logging)
 * @returns The populated formData object with all values from the nested structure
 * 
 * This function handles three main cases:
 * 1. Arrays: Treated as repeating sections and assigned directly to the field ID
 * 2. Nested objects: Recursively processed to extract their values
 * 3. Primitive values: Directly assigned to the formData object using their key
 */
export const processNestedObject = (obj: Record<string, any>, parentPath: string = '') => {
    // Iterate through each key-value pair in the object
    Object.entries(obj).forEach(([key, value]) => {
        // Build the current path for tracking the location in the nested structure
        const currentPath = parentPath ? `${parentPath}.${key}` : key;

        if (Array.isArray(value)) {
            // Case 1: For repeating section arrays, assign directly to the field ID
            // This preserves the array structure for form elements that need multiple values
            formData[key] = value;
            formData['formEvent'] = 'edit';
            formData['isDraftForApprovedRecord'] = !!formData['approvedId'];
            console.log(`Found repeating section at ${currentPath}, assigned to ${key}`);
        } else if (typeof value === 'object' && value !== null) {
            // Case 2: For nested objects, recursively process their contents
            // This allows handling deeply nested structures of any complexity
            processNestedObject(value as Record<string, any>, currentPath);
        } else {
            // Case 3: For regular primitive fields (strings, numbers, booleans, etc.)
            // Directly assign to formData using the original key
            formData[key] = value;
            formData['formEvent'] = 'edit';
            formData['isDraftForApprovedRecord'] = !!formData['approvedId'];
        }
    });
    console.log('formDataformData',formData)
    return formData;
};
