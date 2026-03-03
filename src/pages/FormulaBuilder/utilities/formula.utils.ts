// formula.utils.ts
// Interface for a field, used for type safety in utility functions
export interface Field {
  fieldId: string;
  fieldName: string;
  type: "NUMBER" | "DECIMAL" | "DATE" | "DATETIME" | "TIME";
  isActive: boolean;
  defaultValue: string | number;
  description: string;
}

// Interface for predefined formulas, used in validation
 interface PredefinedFormula {
  name: string;
  template: string;
}

// List of predefined formulas available for selection
export const predefinedFormulas: PredefinedFormula[] = [
  {
    name: "Compare Hours in Two Dates",
    template: "diffDateTimeInHours( , )",
  },
  {
    name: "Compare Hours between Two Times",
    template: "diffTimeInHours( , )",
  },
  {
    name: "Compare Days between Two Dates",
    template: "diffDateInDays( , )",
  },
];


// Utility function to create a map of fields with normalized names (spaces replaced with underscores)
export const createFieldMap = (fields: Field[]): Map<string, Field> =>
  new Map(fields.map((f) => [f.fieldName.replace(/\s+/g, '_'), f]));

// Utility function to create a map of fields by their IDs
export const createFieldIdMap = (fields: Field[]): Map<string, Field> =>
  new Map(fields.map((f) => [f.fieldId, f]));

// Validation function to ensure field values match their expected type
export function validateFieldValue(field: Field, value: string): string | null {
  switch (field.type) {
    case "NUMBER":
      if (!/^\d+$/.test(value))
        return `${field.fieldName} must be a whole number`;
      return null;
    case "DECIMAL":
      if (!/^-?\d*\.?\d+$/.test(value))
        return `${field.fieldName} must be a decimal number`;
      return null;
    case "DATE":
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || isNaN(Date.parse(value)))
        return `${field.fieldName} must be a valid date (YYYY-MM-DD)`;
      return null;
    case "DATETIME":
      if (
        !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value) ||
        isNaN(Date.parse(value))
      )
        return `${field.fieldName} must be a valid datetime (YYYY-MM-DD hh:mm:ss)`;
      return null;
    case "TIME":
      if (!/^\d{2}:\d{2}:\d{2}$/.test(value))
        return `${field.fieldName} must be a valid time (hh:mm:ss)`;
      return null;
    default:
      return null;
  }
}

// Validation function to check the formula for correctness
export function validateFormula(
  formula: string,
  fields: Field[],
  formulas: PredefinedFormula[]
): string | null {
  // Normalize formula by replacing spaces in field names with underscores
  const trimmedFormula = formula.trim();
  const normalizedFormula = trimmedFormula.replace(/#([\w\s]+)(?=\b|[,\(\)])/g, (match, name) =>
    `#${name.trim().replace(/\s+/g, '_')}`
  );

  // Extract field and formula names for validation
  const fieldNames = fields.map((f) => f.fieldName.replace(/\s+/g, '_'));
  const formulaNames = formulas.map((f) => f.template.split("(")[0]);

  // Check for balanced parentheses
  let balance = 0;
  for (let ch of normalizedFormula) {
    if (ch === "(") balance++;
    if (ch === ")") balance--;
    if (balance < 0) return "Unbalanced parentheses";
  }
  if (balance !== 0) return "Unbalanced parentheses";

  // Validate operator usage
  if (/[\+\-\*\/]{2,}/.test(normalizedFormula))
    return "Consecutive operators not allowed";
  if (/^[\+\*\/]/.test(normalizedFormula))
    return "Invalid start with operator";
  if (/[\+\-\*\/]$/.test(trimmedFormula))
    return "Formula cannot end with an operator";

  // Validate field references
  const fieldMatches = normalizedFormula.match(/#([\w_]+)/g) || [];
  for (const match of fieldMatches) {
    const name = match.slice(1);
    if (!fieldNames.includes(name)) return `Unknown field: ${name.replace(/_/g, ' ')}`;
  }

  // Validate function names
  const funcMatches = normalizedFormula.match(/([a-zA-Z0-9_]+)\(/g) || [];
  for (const match of funcMatches) {
    const funcName = match.slice(0, -1);
    if (!formulaNames.includes(funcName)) return `Unknown formula: ${funcName}`;
  }

  return null;
}