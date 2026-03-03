import {
    EntityState,
    EntityType, FormActionType,
    LayoutType,
    TriggerEvent,
    WorkflowStatus
} from "../../../../core/utilities/enums/core.enum.ts";
import BranchHeader from "../../../Dashboard-Branch/Components/BranchHeader/BranchHeader.tsx";
import {useEffect} from "react";
import LoadingPopup from "../../../../shared/components/LoadingPopup/LoadingPopup.tsx";
import DynamicFormV2 from "../../../../shared/components/DynamicFormV2/DynamicFormV2.tsx";
import {useNavigate} from "react-router-dom";
import {useForm} from "../../../../store/FormContext.tsx";
import {useInlineProcess} from "../../../../utils/inlineProcess.tsx";
import {FormField} from "../../../../shared/utilities/model/form.model.ts";
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";

const BranchFormInner = ({
                             schema,
                             onSubmit,
                             isFromDynamicForm,
                             screenName,
                             initialData,
                             nodeData,
                             draftId,
                             approvedId,
                         }: {
    schema: any;
    nodeData: any;
    onSubmit: (formData: Record<string, any>, schema: any) => Promise<void>;
    isFromDynamicForm: boolean;
    screenName: string;
    approvedId: string;
    draftId: string;
    initialData?: Record<string, any>;
}) => {
    // Access the form context directly
    const {updateFormData, inlineProcessState, setInitiationInProgress, dispatch} = useForm();

    // Use the common inline process hook
    const {
        apiStatus,
        statusForPopup,
        setApiStatus,
        setStatusForPopup,
        processInlineEvent,
    } = useInlineProcess();

    useEffect(() => {
        if (inlineProcessState && inlineProcessState.field && inlineProcessState.value) {
            setInitiationInProgress(true)
            handleProcessInlineEvent(
                inlineProcessState.field,
                inlineProcessState.value,
                inlineProcessState.triggerType
            );
        }
    }, [inlineProcessState]);

    // Wrapper for processInlineEvent that handles the returned response
    const handleProcessInlineEvent = async (
        field: FormField | null,
        value: string,
        triggerType: TriggerEvent.ON_BLUR | TriggerEvent.ON_CLICK | TriggerEvent.ON_CHANGE | ""
    ) => {
        const result = await processInlineEvent(field, value, triggerType);
        // If the result contains fields to update, update the form data
        if (result && typeof result === "object") {
            const {
                city,
                state,
                country,
                pinCode,
                businessLegalName,
                registeredAddress,
                name,
            } = result;
            // Create an object with the fields to update
            if (city && state && country && registeredAddress && businessLegalName) {
                const fieldsToUpdate = {
                    city: parseInt(city),
                    state: state,
                    country: country,
                    registeredAddress: registeredAddress,
                    legalName: businessLegalName,
                    pin: pinCode,
                };
                updateFormData(fieldsToUpdate);
            }
            if (name) {
                const fieldsToUpdate = {
                    bankName: name
                };
                updateFormData(fieldsToUpdate);
            }
        }
        // Return the result to the caller
        return result;
    };

    return (
        <>
            {(initialData && schema && schema.layout.defaultLayout === LayoutType.DEFAULT_LAYOUT_LIST && !isFromDynamicForm) && (
                <BranchHeader
                    name={initialData?.branchTitle}
                    gstNumber={initialData?.gstNumber ?? '-'}
                    panNumber={initialData?.panNumber ?? '-'}
                    phone={initialData?.phoneNumber ?? '-'}
                    email={initialData?.emailAddress ?? '-'}
                    branch={nodeData}
                    draftId={draftId}
                    approvedId={approvedId}
                    onclick={()=>{}}
                />)}
            <DynamicFormV2
                schema={schema}
                onSubmit={onSubmit}
                isDesignerMode={isFromDynamicForm}
                entityType={EntityType.BRANCH_ENTITY_TYPE}
                screenName={screenName}
                initialData={initialData}
            />
            <LoadingPopup
                isOpen={!!statusForPopup}
                status={apiStatus}
                onClose={() => setStatusForPopup(null)}
            />
        </>
    );
};
export default BranchFormInner;