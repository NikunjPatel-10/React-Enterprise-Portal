export const buildReadableFormula = (
  formula: string,
  fieldDetails: any
): string => {
  let readable = formula;

  const fieldMap = new Map<string, string>();
  fieldDetails.forEach(field => {
    fieldMap.set(`#${field.fieldId}`, field.fieldName);
  });

  // Replace all #uuid occurrences with field names
  fieldDetails.forEach(field => {
    const regex = new RegExp(`#${field.fieldId}\\b`, 'g');
    readable = readable.replace(regex, field.fieldName);
  });

  return readable;
};