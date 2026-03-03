export const focusField = (fieldName?: string, className?: string) => {
  const field =
    (fieldName &&
      (document.querySelector(`[name="${fieldName}"]`) ||
        document.querySelector(`[data-field="${fieldName}"]`))) ||
    (className && document.querySelector(`[class*="${className}"]`));


  if (!field) return;

  field.scrollIntoView({ behavior: "smooth", block: "center" });

  setTimeout(() => {
    (field as HTMLElement).focus();
  }, 150);
};
