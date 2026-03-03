import  {useState} from 'react';
import {FormField} from '../shared/utilities/model/form.model';
import {getBankDetailFromIfscCode, getBusinessDetailFromGst} from '../shared/utilities/functions/VerifyField';
import {useOTP} from '../store/OTPVerificationContext';
import {GstVerificationResponse} from "../core/utilities/model/inlineProcessGst.ts";
import {TriggerEvent, WorkflowStatus} from "../core/utilities/enums/core.enum.ts";
import {STRINGS} from "../core/utilities/constants/strings.tsx";

export interface InlineProcessHandlerProps {
    field: FormField;
    value: string;
    setIsLoading?: (loading: boolean) => void;
    setApiStatus?: (status: WorkflowStatus.PROGRESS | WorkflowStatus.DONE | WorkflowStatus.FAILED | null) => void;
    setStatusForPopup?: (status: WorkflowStatus.PROGRESS | WorkflowStatus.DONE | WorkflowStatus.FAILED | null) => void;
    setApiError?: (error: string | null) => void;
}


/**
 * Handles inline process execution based on the field's inLineProcessId
 * @param props - The inline process handler props
 * @returns A promise that resolves when the process is complete
 */

export const handleInlineProcess = async (props: InlineProcessHandlerProps): Promise<void> => {
    const {field, value, setIsLoading, setApiStatus, setStatusForPopup,setApiError} = props;

    // If no process ID is provided, do nothing
    if (!field.inLineProcessId) {
        return;
    }

    // Set loading state if provided
    if (setIsLoading) {
        setIsLoading(true);
    }
    // Set API status if provided

    try {

        // Handle different process IDs
        switch (field.inLineProcessId) {
            case '1001': // GST Verification
                if (value.length === 15) {
                    if (setApiStatus) {
                        setApiStatus(WorkflowStatus.PROGRESS);
                        setStatusForPopup(WorkflowStatus.PROGRESS);
                    }
                    const response : GstVerificationResponse = await getBusinessDetailFromGst(value);
                    if (response.rcode === 200) {
                        if (setApiStatus) {
                            setApiStatus(WorkflowStatus.DONE);
                            setStatusForPopup(WorkflowStatus.DONE);
                        }
                        return response.rdata;
                    } else {
                        if (setApiStatus) {
                            setApiStatus(WorkflowStatus.FAILED);
                            setStatusForPopup(WorkflowStatus.FAILED);
                        }
                        if (setApiError) {
                            setApiError(response.rmsg || 'Failed to process request');
                        }
                    }
                }
                break;
            case '1002': // fetch data from ifsc
                if (value.length === 11) {
                    if (setApiStatus) {
                        setApiStatus(WorkflowStatus.PROGRESS);
                        setStatusForPopup(WorkflowStatus.PROGRESS);
                    }
                    console.log("ifsc Verification", field.inLineProcessId);
                    const response : any = await getBankDetailFromIfscCode(value);
                    if (response.rcode === 200) {
                        if (setApiStatus) {
                            setApiStatus(WorkflowStatus.DONE);
                            setStatusForPopup(WorkflowStatus.DONE);
                        }
                        return response.rdata;
                    } else {
                        if (setApiStatus) {
                            setApiStatus(WorkflowStatus.FAILED);
                            setStatusForPopup(WorkflowStatus.FAILED);
                        }
                        if (setApiError) {
                            setApiError(response.rmsg || STRINGS.ERROR_MESSAGE);
                        }
                    }
                }
                break;
        }
    } catch (error) {
        if (setApiStatus) {
            setApiStatus(WorkflowStatus.FAILED);
            setStatusForPopup(WorkflowStatus.FAILED);
        }
        if (setApiError) {
            setApiError(error.message || STRINGS.ERROR_MESSAGE);
        }
    } finally {
        if (setIsLoading) {
            setIsLoading(false);
        }
    }
};


export const useInlineProcess = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [statusForPopup, setStatusForPopup] = useState<WorkflowStatus.PROGRESS | WorkflowStatus.DONE | WorkflowStatus.FAILED | null>(null);
    const [apiStatus, setApiStatus] = useState<WorkflowStatus.PROGRESS | WorkflowStatus.DONE | WorkflowStatus.FAILED | null>(null);
    const [apiError, setApiError] = useState<string | null>(null);
    const {triggerOTP} = useOTP();

    /*
* Handles the inline process based on the field's trigger type
    * @param field - The form field
    * @param value - The current value of the field
    * @param triggerType - The type of trigger (ON_BLUR, ON_CHANGE, ON_CLICK)
    * @returns A promise that resolves with the result of the inline process, or undefined if no process was executed
    */



    const processInlineEvent = async (
        field: FormField,
        value: string,
        triggerType: TriggerEvent.ON_BLUR | TriggerEvent.ON_CLICK | TriggerEvent.ON_CHANGE
    ) => {
        // Check if the field has an inline process ID and if the trigger type matches
        if (field.inLineProcessId && field.inlineProcessTrigger === triggerType) {
            // For email verification, use OTP context
            if (field.type === 'email') {
                setIsLoading(true);
                triggerOTP({
                    processId: field.inLineProcessId,
                    fieldId: field.id,
                    value: value,
                    type: field.type,
                    onSuccess: () => {
                        setIsLoading(false);
                    },
                });
                return;
            }

            // For other field types, use the inline process handler
            const result = await handleInlineProcess({
                field,
                value,
                setIsLoading,
                setApiStatus,
                setStatusForPopup,
                setApiError
            });

            // Return the result to the caller instead of updating form data internally
            // This allows the caller to decide how to use the result
            return result;
        }
    };

    return {
        isLoading,
        apiStatus,
        statusForPopup,
        apiError,
        setApiError,
        setApiStatus,
        setStatusForPopup,
        processInlineEvent
    };
};
