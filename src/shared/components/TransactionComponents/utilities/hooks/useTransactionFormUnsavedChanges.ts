// hooks/useTransactionUnsavedChanges.tsx
import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { deepEqual } from "../../../../../shared/utilities/functions/deepEqual.ts";

interface UseTransactionUnsavedChangesProps {
  localAttachment: File | null;
}

export const useTransactionUnsavedChanges = ({
  localAttachment,
}: UseTransactionUnsavedChangesProps) => {
  const transactionFormData = useSelector((state: any) => state.transactionFormData);

  const initialStateRef = useRef<any>(null);
  const initialAttachmentRef = useRef<File | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Cleaning the state by removing fields we don't want to consider for changes
  const getComparableReduxState = (state: any) => {
    const {
      PrimaryInvoiceDetails,
      selectedResource, 
      errors,           
      isSubmitted,      
      ...rest
    } = state;

    const cleanedPrimary = {
      ...PrimaryInvoiceDetails,
      resourceId: undefined, // explicitly ignoring resourceId
    };

    return {
      PrimaryInvoiceDetails: cleanedPrimary,
      ...rest,
    };
  };

  // Capturing initial state on first render
  useEffect(() => {
    if (initialStateRef.current === null) {
      initialStateRef.current = getComparableReduxState(transactionFormData);
      initialAttachmentRef.current = localAttachment;
    }
  }, []);

  useEffect(() => {
    if (initialStateRef.current === null) return;

    const currentReduxCleaned = getComparableReduxState(transactionFormData);
    const initialReduxCleaned = initialStateRef.current;

    const reduxChanged = !deepEqual(currentReduxCleaned, initialReduxCleaned);
    const attachmentChanged = initialAttachmentRef.current !== localAttachment;

    setHasUnsavedChanges(reduxChanged || attachmentChanged);
  }, [transactionFormData, localAttachment]);


  const resetUnsavedChanges = () => {
    initialStateRef.current = getComparableReduxState(transactionFormData);
    initialAttachmentRef.current = localAttachment;
    setHasUnsavedChanges(false);
  };

  return { hasUnsavedChanges, resetUnsavedChanges };
};