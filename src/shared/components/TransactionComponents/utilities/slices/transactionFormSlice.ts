// store/formSlice.js
import { createSlice } from '@reduxjs/toolkit';
import { ProductLineItem } from '../../../../../store/ProductLineItemsContext';
import { focusField } from '../../../../utilities/functions/focusFields';

 interface ITransactionForm {
PrimaryInvoiceDetails: {
  bookId: string;
  branchId: string;
  invoiceNumber: string;
  invoiceDate: string;
  resourceId: string;
  validTillDate: string
},

taxInformation: {
  placeOfSupply: string;
  sourceOfSupply: string;
},

additionalPlusMinus : Record<string, any>


productEntries: ProductLineItem[];
errors: {
  [key: string]: string;
},

isSubmitted: boolean;
terms:{
  paymentTerms: string;
  deliveryTerms: string;
  remarks: string;
}
selectedResource: any;
 }

const initialState: ITransactionForm = {
  // Personal Info Section
  PrimaryInvoiceDetails: {
    bookId: '',
    branchId: '',
    invoiceNumber: '',
    invoiceDate: '',
    resourceId: '',
    validTillDate:''
  },
  
  // Address Section
  taxInformation: {
    placeOfSupply: '',
    sourceOfSupply: ''
  },

  productEntries : [],
  additionalPlusMinus : [],
  
  terms: {
    paymentTerms: '',
    deliveryTerms: '',
    remarks: ''
  },
  
  // Errors for each field
  errors: {},
  
  // Track if form was submitted
  isSubmitted: false,
  selectedResource: null
};

const transactionFormSlice = createSlice({
  name: 'form',
  initialState,
  reducers: {
saveSelectedResource: (state, action) => {
  state.selectedResource = action.payload;
}
,
    // Update a specific field in a section
    updateField: (state, action) => {
      const { section, field, value } = action.payload;
      state[section][field] = value;
      
      // Clear error for this field when user types
      const errorKey = `${section}.${field}`;
      if (state.errors[errorKey]) {
        delete state.errors[errorKey];
      }
    },
    
    // Update entire section at once
    updateSection: (state, action) => {
      const { section, data } = action.payload;
      state[section] = { ...state[section], ...data };
    },
    setAdditionalPlusMinus: (state, action) => {
      state.additionalPlusMinus = action.payload;
    },

   setProductEntries: (state, action) => {
  state.productEntries = action.payload;
},

    // Set validation errors
    setErrors: (state, action) => {
      state.errors = action.payload;
  
    },
    
    // Clear specific error
    clearError: (state, action) => {
      const errorKey = action.payload;
      delete state.errors[errorKey];
    },
    
    // Clear all errors
    clearAllErrors: (state) => {
      state.errors = {};
    },
    
    // Mark form as submitted
    setSubmitted: (state, action) => {
      state.isSubmitted = action.payload;
    },
    
    // Reset entire form
    resetForm: () => initialState,
  },
});

export const {
  updateField,
  updateSection,
   setAdditionalPlusMinus,
   setProductEntries,
   saveSelectedResource,
  setErrors,
  clearError,
  clearAllErrors,
  setSubmitted,
  resetForm,
} = transactionFormSlice.actions;

export default transactionFormSlice