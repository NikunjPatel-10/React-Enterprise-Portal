// src/hooks/useFormFields.ts

import { useForm } from "../../../store/FormContext";
import { FormField } from "../model/form.model";
import {Parser} from "expr-eval";

export const useFieldVisibility = (field: FormField): boolean => {
  const { state } = useForm();

  // If there's no conditionalDisplay property, the field is visible by default
  if (!field.conditionalDisplay) {
    return true;
  }

  try {
    // Create a new parser instance
    const parser = new Parser();

    // Create context with all form values to be used in evaluation
    const context = { ...state.formData };

    // Parse and evaluate the condition
    const expr = parser.parse(field.conditionalDisplay);
    const result = expr.evaluate(context);

    // The field is visible if the condition evaluates to true
    return !!result;
  } catch (error) {
    console.error(`Error evaluating conditional display for field ${field.id}:`, error);
    // Default to showing the field if there's an error in evaluation
    return true;
  }
};

