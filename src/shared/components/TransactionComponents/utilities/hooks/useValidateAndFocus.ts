
import { useDispatch, useSelector } from 'react-redux';
import { validateForm } from '../invoiceValidations';
import { setErrors, setSubmitted } from '../slices/transactionFormSlice';
import { focusField } from '../../../../utilities/functions/focusFields';


/**
 * Custom hook to validate the transaction form and auto-focus the first error field.
 * @param validationKeysToRemove - Optional keys to exclude from validation
 */
export const useValidateAndFocus = (validationKeysToRemove?: string[]) => {
  const dispatch = useDispatch();

  const formData = useSelector((state: any) => state.transactionFormData);
  const selectedResource = useSelector(
    (state: any) => state.transactionFormData.PrimaryInvoiceDetails.resourceId
  );

  const getFormToValidate = () => {
    if (!validationKeysToRemove) return formData;

    const cleanedObj = Object.fromEntries(
      Object.entries(formData).filter(([key]) => !validationKeysToRemove.includes(key))
    );
    return cleanedObj;
  };

  /**
   * Validates the form.
   * If valid → returns true
   * If invalid → dispatches errors, sets submitted, focuses first error → returns false
   */
  const validateAndFocus = (): boolean => {
    const validationErrors = validateForm(getFormToValidate(), selectedResource);

    if (Object.keys(validationErrors).length > 0) {
      dispatch(setErrors(validationErrors));
      dispatch(setSubmitted(true));

      // Wait for re-render, then focus the first error field
      setTimeout(() => {
        const firstErrorKey = Object.keys(validationErrors)[0]; 
        const fieldName = firstErrorKey.split('.').pop();

        if (fieldName) {
          focusField(fieldName);
        } else {
          //  fallback
          focusField(undefined, 'text-input-error');
        }
      }, 100);

      return false;
    }

    return true; 
  };

  return validateAndFocus;
};