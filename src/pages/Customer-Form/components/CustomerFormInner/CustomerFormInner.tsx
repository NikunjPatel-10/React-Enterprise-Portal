
// Inner component that uses the form context directly
import {useForm} from "../../../../store/FormContext.tsx";
import {findPrimaryContact} from "../../../../shared/utilities/helpers/contactHelpers.ts";
import {useNavigate} from "react-router-dom";
import {useInlineProcess} from "../../../../utils/inlineProcess.tsx";
import {FormField} from "../../../../shared/utilities/model/form.model.ts";
import {
    EntityState,
    EntityType,
    LayoutType,
    TriggerEvent,
    WorkflowStatus
} from "../../../../core/utilities/enums/core.enum.ts";
import  {useEffect} from "react";
import CustomerHeader from "../../../Dashboard-Customer/Components/CustomerHeader/CustomerHeader.tsx";
import DynamicFormV2 from "../../../../shared/components/DynamicFormV2/DynamicFormV2.tsx";
import LoadingPopup from "../../../../shared/components/LoadingPopup/LoadingPopup.tsx";
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";

const CustomerFormInner = ({
                               schema,
                               onSubmit,
                               isFromDynamicForm,
                               screenName,
                               initialData,
                               nodeData,
                               draftId,
                               approvedId,
                           }: {
    nodeData: any;
    schema: any;
    onSubmit: (formData: Record<string, any>, schema: any) => Promise<void>;
    isFromDynamicForm: boolean;
    screenName: string;
    approvedId: string;
    draftId: string;
    initialData?: Record<string, any>;

}) => {
    // Access the form context directly
    const {state:stateFormData,updateFormData, inlineProcessState} = useForm();
    const primaryContact = findPrimaryContact(initialData?.repeatableContactSection);

    // Use the common inline process hook
    const {
        apiStatus,
        statusForPopup,
        setApiStatus,
        setStatusForPopup,
        processInlineEvent,
    } = useInlineProcess();



    // Make the branchInlineProcess available globally for TextField components
    useEffect(() => {
        if (inlineProcessState && inlineProcessState.field && inlineProcessState.value) {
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
                name
            } = result;
            // Create an object with the fields to update
            if (city && state && country && registeredAddress && businessLegalName) {
                const existingAddressList: any[] = [];
                stateFormData.formData.repeatablePrimaryAddressSection.forEach((item: any) => {
                    existingAddressList.push(item);
                });
                const primaryAddressRecord = existingAddressList.filter((item: any) => item.addressType === 'Primary');
                if(primaryAddressRecord.length > 0){
                    primaryAddressRecord[0].city = city;
                    primaryAddressRecord[0].state = state;
                    primaryAddressRecord[0].country = country;
                    primaryAddressRecord[0].registeredAddress = registeredAddress;
                    primaryAddressRecord[0].pin = pinCode;
                    primaryAddressRecord[0].addressName = businessLegalName;
                }
                else {
                    existingAddressList[0].addressType = 'Primary';
                    existingAddressList[0].city = city;
                    existingAddressList[0].state = state;
                    existingAddressList[0].country = country;
                    existingAddressList[0].registeredAddress = registeredAddress;
                    existingAddressList[0].pin = pinCode;
                    existingAddressList[0].addressName = businessLegalName;
                }

                updateFormData({
                    repeatablePrimaryAddressSection: existingAddressList,
                    legalName: businessLegalName,
                });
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
            {/* Render the form */}
            {(initialData && schema && schema.layout.defaultLayout === LayoutType.DEFAULT_LAYOUT_LIST && !isFromDynamicForm) && (<CustomerHeader
                name={initialData?.legalName}
                gstNumber={initialData?.gstNumber ?? '-'}
                panNumber={initialData?.panNumber ?? '-'}
                phone={primaryContact?.phoneNumber ?? '-'}
                email={primaryContact?.emailAddress ?? '-'}
                customer={nodeData}
                draftId={draftId}
                approvedId={approvedId}
                onclick={()=>{}}
            />)}
            <DynamicFormV2
                schema={schema}
                onSubmit={onSubmit}
                isDesignerMode={isFromDynamicForm}
                entityType={EntityType.CUSTOMER_ENTITY_TYPE}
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

export default CustomerFormInner