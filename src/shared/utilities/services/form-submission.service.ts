import axiosInstance, {endpoints} from "../../../utils/axios";
import {FormField} from "../model/form.model";
import {EntityType, FieldTypes, FileStatus, SubmitFormAction} from "../../../core/utilities/enums/core.enum.ts";

/**
 * Prepares and submits form data with attachments
 *
 * @param formData - The form data to submit
 * @param schema - The form schema
 * @param endpoint - The API endpoint to submit to
 * @param isDraft - Whether this is a draft submission or final submission
 * @param currentStepId - The ID of the current step
 * @returns Promise with the API response
 */

export const submitFormData = async (
    formData: Record<string, any>,
    schema: any,
    endpoint: string,
    isDraft: boolean = false,
    currentStepId?: string,
    draftId: any,
    approvedId: any,
    status: any
): Promise<any> => {
    try {
        // Create FormData object for multipart/form-data submission
        const formDataToSubmit = new FormData();

        // Extract sections from the schema
        let sections = schema.sections || [];

        // If we have a current step ID, filter the sections to only include those in the current step

        if (currentStepId && isDraft) {
            // Find the current step
            const currentStep = schema.layout.layoutOptions?.[0]?.steps?.find(
                (step: any) => step.id === currentStepId
            );

            // If we have a current step with sectionIds, filter the sections
            if (currentStep?.sectionId) {
                sections = sections.filter((section: any) =>
                    currentStep.sectionId.includes(section.id)
                );
            }
        }

        // Organize form data by section
        const sectionWiseData: Record<string, any> = {};
        const attachmentMetadata: Record<string, any> = {};
        const fileFields: Record<string, File> = {};

        // Process each section
        sections.forEach((section: any) => {
            const sectionId = section.id;
            sectionWiseData[sectionId] = {};
            attachmentMetadata[sectionId] = {};
            // Process each field in the section
            section.fields.forEach((field: FormField) => {

                const fieldValue = formData[field.id];

                // If field is empty, set it to empty string
                const valueToSubmit = (fieldValue === undefined || fieldValue === null) ? "" : fieldValue;
console.log("valueToSubmit",valueToSubmit)
                // Handle file fields
                if (field.type === FieldTypes.FILE_UPLOAD || field.type === FieldTypes.IMAGE_UPLOAD || field.type === FieldTypes.FILE) {

                    if (valueToSubmit && (valueToSubmit instanceof File || (valueToSubmit.file && valueToSubmit.file instanceof File))) {
                        // Store file for direct form data attachment

                        const file = valueToSubmit instanceof File ? valueToSubmit : valueToSubmit.file;
                        fileFields[field.id] = file;

                        // Add metadata for this file
                        if (!attachmentMetadata[sectionId][field.id]) {
                            attachmentMetadata[sectionId][field.id] = [];
                        }

                        attachmentMetadata[sectionId][field.id].push({
                            status: FileStatus.UPLOADED,
                            id: field.id
                        });
                        formDataToSubmit.append(sectionId + '.' + field.id, file);
                    } else {
                        formDataToSubmit.append(sectionId + '.' + field.id, fieldValue);
                    }
                }
                // Handle repeating sections
                else if (field.type === FieldTypes.REPEATING_SECTION) {
                    if (Array.isArray(valueToSubmit) && valueToSubmit.length > 0) {
                        // Process each item in the repeating section
                        const processedItems = valueToSubmit
                            .map((item, index) => {
                                // Check if the item has any non-empty field
                                const hasValue = field.fields?.some((nestedField) => {
                                    const nestedFieldValue = item[nestedField.id];
                                    return (
                                        nestedFieldValue !== undefined &&
                                        nestedFieldValue !== null &&
                                        nestedFieldValue !== "" &&
                                        !(Array.isArray(nestedFieldValue) && nestedFieldValue.length === 0)
                                    );
                                });

                                if (!hasValue) {
                                    // Skip this repeating item
                                    return null;
                                }

                                // Create a processed copy of the item without file fields
                                const processedItem = { ...item };

                                // Process each nested field in the repeating section
                                if (field.fields) {
                                    field.fields.forEach((nestedField) => {
                                        if (
                                            nestedField.type === FieldTypes.FILE_UPLOAD ||
                                            nestedField.type === FieldTypes.IMAGE_UPLOAD ||
                                            nestedField.type === FieldTypes.FILE
                                        ) {
                                            const nestedFieldValue = item[nestedField.id];
                                            const nestedValueToSubmit =
                                                nestedFieldValue === undefined || nestedFieldValue === null
                                                    ? ""
                                                    : nestedFieldValue;

                                            delete processedItem[nestedField.id];

                                            if (
                                                nestedValueToSubmit &&
                                                (nestedValueToSubmit instanceof File ||
                                                    (nestedValueToSubmit.file &&
                                                        nestedValueToSubmit.file instanceof File))
                                            ) {
                                                const fileFieldId = `${field.id}_${index}_${nestedField.id}`;
                                                const file =
                                                    nestedValueToSubmit instanceof File
                                                        ? nestedValueToSubmit
                                                        : nestedValueToSubmit.file;

                                                fileFields[fileFieldId] = file;

                                                if (!attachmentMetadata[sectionId][nestedField.id]) {
                                                    attachmentMetadata[sectionId][nestedField.id] = [];
                                                }

                                                attachmentMetadata[sectionId][nestedField.id].push({
                                                    status: FileStatus.UPLOADED,
                                                    id: nestedField.id,
                                                });

                                                formDataToSubmit.append(
                                                    `${sectionId}.${field.id}[${index}].${nestedField.id}`,
                                                    file
                                                );
                                            }
                                        } else {
                                            const nestedFieldValue = item[nestedField.id];
                                            const nestedValueToSubmit =
                                                nestedFieldValue === undefined || nestedFieldValue === null
                                                    ? ""
                                                    : nestedFieldValue;

                                            formDataToSubmit.append(
                                                `${sectionId}.${field.id}[${index}].${nestedField.id}`,
                                                nestedValueToSubmit
                                            );
                                        }
                                    });
                                }

                                return processedItem;
                            })
                            .filter((item) => item !== null); // remove skipped empty items

                        if (processedItems.length > 0) {
                            // sectionWiseData[sectionId][field.id] = processedItems;
                        }
                    }
                }

                // Handle all other field types
                else {
                    // Special handling for branch field with multiple selections
                    if ((field.type === FieldTypes.MULTI_SELECT_SEARCH || field.type === FieldTypes.MULTISELECT || field.type === FieldTypes.BRANCH)) {

                        // Check if it's an array
                        if (Array.isArray(valueToSubmit)) {
                            // It's already an array, append each value separately
                            valueToSubmit.forEach(value => {
                                formDataToSubmit.append(sectionId + '.' + field.id, value);
                            });
                        }
                        // Check if it's a comma-separated list of values
                        else if (typeof valueToSubmit === 'string' && valueToSubmit.includes(',')) {
                            // Split the comma-separated values and append each one separately
                            const values = valueToSubmit.split(',');
                            values.forEach(value => {
                                formDataToSubmit.append(sectionId + '.' + field.id, value);
                            });
                        } else {
                            // Single value, append as normal
                            formDataToSubmit.append(sectionId + '.' + field.id, valueToSubmit);
                        }
                    } else {
                        // Handle all other fields normally
                        formDataToSubmit.append(sectionId + '.' + field.id, valueToSubmit);
                    }
                }
            });
        });
        // Submit the form data

        // Add draftId to form data if it exists in sessionStorage
        const data = localStorage.getItem(SubmitFormAction.DRAFT_ID);
        if (draftId) {
            formDataToSubmit.append(SubmitFormAction.DRAFT_ID, draftId);
        } else if (data) {
            formDataToSubmit.append(SubmitFormAction.DRAFT_ID, data);
        }
        if (approvedId) {
            formDataToSubmit.append(SubmitFormAction.APPROVED_ID, approvedId);
        }
        formDataToSubmit.append(SubmitFormAction.ACTION, status);
        const response = await axiosInstance.post(endpoint, formDataToSubmit);
        return response;
    } catch (error) {
        throw error;
    }
};

/**
 * Determines the appropriate endpoint based on the entity type and submission type
 *
 * @param entityType - The type of entity (customer, vendor, etc.)
 * @param isDraft - Whether this is a draft submission
 * @returns The appropriate endpoint
 */
export const getSubmissionEndpoint = (
    entityType: EntityType.CUSTOMER_ENTITY_TYPE | EntityType.VENDOR_ENTITY_TYPE | EntityType.EMPLOYEE_ENTITY_TYPE | EntityType.BRANCH_ENTITY_TYPE,
    isDraft: boolean = false
): string => {
    const endpoint = {
        customer: {
            draft: endpoints.customer.saveDraft,
            final: endpoints.customer.saveDraft // Same endpoint for customer
        },
        employee: {
            draft: endpoints.employee.saveDraft,
            final: endpoints.employee.saveDraft // Same endpoint for customer
        },
        branch: {
            draft: endpoints.branch.saveDraft,
            final: endpoints.branch.saveDraft // Same endpoint for customer
        },
        vendor: {
            draft: endpoints.vendor.saveDraft,
            final: endpoints.vendor.saveDraft // Different endpoint for vendor
        }
    };

    return isDraft ? endpoint[entityType].draft : endpoint[entityType].final;
};


export const getDraftApiEndPoint = (
    entityType: EntityType.CUSTOMER_ENTITY_TYPE | EntityType.VENDOR_ENTITY_TYPE | EntityType.EMPLOYEE_ENTITY_TYPE | EntityType.BRANCH_ENTITY_TYPE,
): string => {
    const draftIdValue = localStorage.getItem("draftId");
    const endpoint = {
        customer: {
            draft: endpoints.customer.getDraft,
            passId: {
                draftId: draftIdValue ?? "", customerId: ""
            },
        },
        employee: {
            draft: endpoints.employee.getDraft,
            passId: {
                draftId: draftIdValue ?? "", employeeId: ""
            },
        },
        branch: {
            draft: endpoints.branch.getDraft,
            passId: {
                draftId: draftIdValue ?? "", branchId: ""
            },
        },
        vendor: {
            draft: endpoints.vendor.getDraft,
            passId: {
                draftId: draftIdValue ?? "", vendorId: ""
            },
        }
    };

    return endpoint[entityType];
};