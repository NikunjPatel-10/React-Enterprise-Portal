// utils/invoiceValidation.ts

// Validation messages (you can import these from your constants file)
export const SalesTransactionValidationMessages = {
  Customer_Required: "A customer is required to proceed.",
  Branch_Required: "A branch is required to proceed.",
  Book_Required: "A book is required to proceed.",
  InvoiceNumber_Required: "An Invoice number is required.",
  InvoiceDate_Required: "An Invoice date is required.",
  PlaceOfSupply_Required: "A Place of supply is required.",
  SourceOfSupply_Required: "A Source of supply is required.",
  ValidTillDate_Required: "A Valid till date is required.",

  // Additional PlusMinus Validation
  Ledger_Required: "A Ledger account is required to proceed.",
  Amount_Required: "An Amount is required to proceed.",
};

// Validation rules for invoice form
export const validationRules = {
  PrimaryInvoiceDetails: {
    customer: {
      required: true,
      message: SalesTransactionValidationMessages.Customer_Required,
    },
    branchId: {
      required: true,
      message: SalesTransactionValidationMessages.Branch_Required,
    },
    bookId: {
      required: true,
      message: SalesTransactionValidationMessages.Book_Required,
    },
    invoiceNumber: {
      required: true,
      trim: true,
      message: SalesTransactionValidationMessages.InvoiceNumber_Required,
    },
    invoiceDate: {
      required: true,
      message: SalesTransactionValidationMessages.InvoiceDate_Required,
    },
  },
  taxInformation: {
    placeOfSupply: {
      required: true,
      message: SalesTransactionValidationMessages.PlaceOfSupply_Required,
    },
    sourceOfSupply: {
      required: true,
      message: SalesTransactionValidationMessages.SourceOfSupply_Required,
    },
  },
};

// Validate a single field
export const validateField = (section: string, field: string, value: any): string | null => {
  const rules = validationRules[section]?.[field];
  
  if (!rules) return null;
  
  // Check required
  if (rules.required) {
    // Handle string values with trim
    if (rules.trim && typeof value === 'string' && !value.trim()) {
      return rules.message || 'This field is required';
    }
    // Handle other required values
    if (!value || (typeof value === 'string' && !value.trim())) {
      return rules.message || 'This field is required';
    }
  }
  
  // Check minLength for strings
  if (rules.minLength && typeof value === 'string' && value.length < rules.minLength) {
    return rules.message;
  }
  
  // Check pattern if exists
  if (rules.pattern && typeof value === 'string' && !rules.pattern.test(value)) {
    return rules.message;
  }
  
  return null;
};

// Validate entire form with customer check
export const validateForm = (formData: any, selectedCustomer: any = null): Record<string, string> => {
  const errors: Record<string, string> = {};
  
  // Check if customer is selected (special case - not in Redux state)
  if (!selectedCustomer) {
    errors['PrimaryInvoiceDetails.customer'] = SalesTransactionValidationMessages.Customer_Required;
  }
  
  // Validate PrimaryInvoiceDetails section
  const primaryDetails = formData.PrimaryInvoiceDetails;
  if (primaryDetails) {
    if (!primaryDetails.branchId) {
      errors['PrimaryInvoiceDetails.branchId'] = SalesTransactionValidationMessages.Branch_Required;
    }
    if (!primaryDetails.bookId) {
      errors['PrimaryInvoiceDetails.bookId'] = SalesTransactionValidationMessages.Book_Required;
    }
    if (!primaryDetails.invoiceNumber?.trim()) {
      errors['PrimaryInvoiceDetails.invoiceNumber'] = SalesTransactionValidationMessages.InvoiceNumber_Required;
    }
    if (!primaryDetails.invoiceDate) {
      errors['PrimaryInvoiceDetails.invoiceDate'] = SalesTransactionValidationMessages.InvoiceDate_Required;
    }
    if(!primaryDetails.validTillDate){
      errors['PrimaryInvoiceDetails.validTillDate'] = SalesTransactionValidationMessages.ValidTillDate_Required;
    }
  }
  
  // Validate taxInformation section
  const taxInfo = formData.taxInformation;
  if (taxInfo) {
    if (!taxInfo.placeOfSupply) {
      errors['taxInformation.placeOfSupply'] = SalesTransactionValidationMessages.PlaceOfSupply_Required;
    }
    if (!taxInfo.sourceOfSupply) {
      errors['taxInformation.sourceOfSupply'] = SalesTransactionValidationMessages.SourceOfSupply_Required;
    }
  }

  const adjustments = formData.additionalPlusMinus;
  console.log("formData.additionalPlusMinus", formData.additionalPlusMinus);
  if (adjustments) {
    adjustments.forEach((adjustment: any) => {
      if (!adjustment.ledgerId) {
        errors['additionalPlusMinus.ledgerId'] = SalesTransactionValidationMessages.Ledger_Required;
      }
      if (!adjustment.amount) {
        errors['additionalPlusMinus.amount'] = SalesTransactionValidationMessages.Amount_Required;
      }
    });
  }
  
  return errors;
};
