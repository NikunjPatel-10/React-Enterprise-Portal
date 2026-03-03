import { useEffect } from "react";
import {
  EntityType,
  TriggerEvent,
} from "../../../../../../../../../core/utilities/enums/core.enum";
import { DynamicFormV2 } from "../../../../../../../DynamicFormV2";
import LoadingPopup from "../../../../../../../LoadingPopup/LoadingPopup";
import { FormField } from "../../../../../../../../utilities/model/form.model";
import { findPrimaryContact } from "../../../../../../../../utilities/helpers/contactHelpers";
import { useInlineProcess } from "../../../../../../../../../utils/inlineProcess";
import { QuickDynamicForm } from "../../../../../../../QuickDynamicForm/QuickDynamicForm";
import { useForm } from "../../../../../../../../../store/FormContext";

const ResourceFormInner = ({
  schema,
  onSubmit,
  onFormDataChange,
  screenName,
  validationTrigger,
  onValidationComplete,
  initialData,
}: {
  nodeData: any;
  schema: any;
  onSubmit: (formData: Record<string, any>, schema: any) => Promise<void>;
  onFormDataChange?: (formData: Record<string, any>) => void;
  validationTrigger: number;
  onValidationComplete?: (isValid: boolean) => void;
  screenName: string;
  approvedId: string;
  draftId: string;
  initialData?: Record<string, any>;
}) => {
  // Access the form context directly
  const {
    state: stateFormData,
    updateFormData,
    inlineProcessState,
    validateAllSteps,
  } = useForm();
  const primaryContact = findPrimaryContact(
    initialData?.repeatableContactSection
  );

  // Use the common inline process hook
  const {
    apiStatus,
    statusForPopup,
    setApiStatus,
    setStatusForPopup,
    processInlineEvent,
  } = useInlineProcess();

  useEffect(() => {
    if (stateFormData?.formData) {
      onFormDataChange?.(stateFormData.formData);
    }
  }, [stateFormData?.formData, onFormDataChange]);

  // Make the branchInlineProcess available globally for TextField components
  useEffect(() => {
    if (
      inlineProcessState &&
      inlineProcessState.field &&
      inlineProcessState.value
    ) {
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
    triggerType:
      | TriggerEvent.ON_BLUR
      | TriggerEvent.ON_CLICK
      | TriggerEvent.ON_CHANGE
      | ""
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
        const existingAddressList: any[] = [];
        stateFormData.formData.repeatablePrimaryAddressSection.forEach(
          (item: any) => {
            existingAddressList.push(item);
          }
        );
        const primaryAddressRecord = existingAddressList.filter(
          (item: any) => item.addressType === "Primary"
        );
        if (primaryAddressRecord.length > 0) {
          primaryAddressRecord[0].city = city;
          primaryAddressRecord[0].state = state;
          primaryAddressRecord[0].country = country;
          primaryAddressRecord[0].registeredAddress = registeredAddress;
          primaryAddressRecord[0].pin = pinCode;
          primaryAddressRecord[0].addressName = businessLegalName;
        } else {
          existingAddressList[0].addressType = "Primary";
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
          bankName: name,
        };
        updateFormData(fieldsToUpdate);
      }
    }
    return result;
  };

  useEffect(() => {
    if (validationTrigger > 0) {
      const isValid = validateAllSteps();
      onValidationComplete?.(isValid);
    }
  }, [validationTrigger]);

  return (
    <>
      <QuickDynamicForm
        schema={schema}
        onSubmit={onSubmit}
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

export default ResourceFormInner;
