import { useSelector } from 'react-redux';

export const useShouldCalculateTaxation = () => {
  const primaryInvoiceDetails = useSelector(
    (state: any) => state.transactionFormData.PrimaryInvoiceDetails
  );
  const taxInformation = useSelector((state: any) => state.transactionFormData.taxInformation);
  return Boolean(
    primaryInvoiceDetails.resourceId &&
    primaryInvoiceDetails.branchId &&
    primaryInvoiceDetails.bookId &&
    taxInformation.placeOfSupply &&
    taxInformation.sourceOfSupply
  );
};
