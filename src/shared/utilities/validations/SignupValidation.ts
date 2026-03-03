

import validations from "../model/signupValidations";



export const validateField = (fieldName: string, value: string): string => {
  const fieldValidations = validations[fieldName];
  
  if (!fieldValidations) return '';
  
  for (const [rule, { message, test }] of Object.entries(fieldValidations)) {
    let isValid;
    
    try {
      // Evaluate the test condition
      if (test.startsWith('/') && test.endsWith('/.test(value)')) {
        // Handle regex patterns
        const regex = new RegExp(test.slice(1, test.indexOf('/.test(value)')));
        isValid = regex.test(value);
      } else {
        // Handle other conditions
        isValid = new Function('value', `return ${test}`)(value);
      }
      
      if (!isValid) return message;
    } catch (error) {
      console.error(`Error evaluating validation for ${fieldName}:`, error);
      return '';
    }
  }
  
  return '';
};

export const validateForm = (formData: Record<string, string>): Record<string, string> => {
  const errors: Record<string, string> = {};
  
  Object.keys(formData).forEach((fieldName) => {
    const error = validateField(fieldName, formData[fieldName]);
    if (error) {
      errors[fieldName] = error;
    }
  });
  
  return errors;
};

// Type for form error state
export type FormErrors = Record<string, string>;