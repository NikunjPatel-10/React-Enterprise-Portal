
# Implementing Unique Value Validation in Repeatable Sections

Based on your requirement to validate that only one section in a repeatable section can have a specific value (like "Primary" for addressType), I'll provide a solution that integrates with your existing dynamic form system.

## Solution Overview

We need to implement a custom validation that checks across all items in a repeatable section to ensure only one has a specific value. This can be done by extending the form validation system with a new validation type.

### 1. Add a New Validation Type

Add a new validation type called `uniqueInRepeatingSection` to your validation system. This will check if a value is unique across all items in a repeatable section.

```javascript
// Add to the field.validations array in your JSON schema
{
  "type": "uniqueInRepeatingSection",
  "value": "Primary", // The value that should be unique
  "message": "Only one address can be set as Primary"
}
```

### 2. Extend the validateFieldDirectly Function

Modify the `validateFieldDirectly` function in your FormContext.tsx to handle this new validation type:

```javascript
// In FormContext.tsx, add to the validateFieldDirectly function
case "uniqueInRepeatingSection": {
  // Only apply this validation if the current value matches the one that should be unique
  if (value === validation.value) {
    // Check if this is a field in a repeating section
    const prefixMatch = fieldId.match(/^(.+)_(\d+)_(.+)$/);
    
    if (prefixMatch) {
      const [, sectionId, currentIndex, baseFieldId] = prefixMatch;
      const currentIndexNum = parseInt(currentIndex, 10);
      
      // Get all items in this repeating section
      const repeatingItems = state.formData[sectionId] || [];
      
      // Check if any other item has the same value for this field
      const hasDuplicate = repeatingItems.some((item, index) => 
        index !== currentIndexNum && 
        item[baseFieldId] === validation.value
      );
      
      fieldIsValid = !hasDuplicate;
    }
  }
  break;
}
```

### 3. Update Your JSON Schema

Update your form JSON schema to include this validation for the addressType field:

```json
{
  "id": "addressType",
  "name": "Address Type",
  "type": "SELECT",
  "label": "Address Type",
  "validations": [
    {
      "type": "required",
      "value": "true",
      "message": "Address type is required"
    },
    {
      "type": "uniqueInRepeatingSection",
      "value": "Primary",
      "message": "Only one address can be set as Primary"
    }
  ],
  "dataSource": {
    "data": [
      {
        "label": "Primary",
        "value": "Primary"
      },
      {
        "label": "Delivery",
        "value": "Delivery"
      },
      {
        "label": "Others",
        "value": "Others"
      }
    ],
    "type": "STATIC"
  }
}
```

### 4. Enhance the Validation Logic

To make the validation more robust, we should also validate when a new item is added to a repeatable section or when the form is submitted:

```javascript
// In the RepeatingSection component, modify the addItem function
const addItem = () => {
  const newItems = [...items, {}];
  updateField(field.id, newItems);
  
  // Validate all items in the repeating section
  setTimeout(() => {
    const updatedItems = [...newItems];
    updateField(field.id, updatedItems);
    
    // Validate each field in each item
    updatedItems.forEach((item, index) => {
      if (field.fields) {
        field.fields.forEach(nestedField => {
          const fieldId = `${field.id}_${index}_${nestedField.id}`;
          validateField(fieldId, item[nestedField.id]);
        });
      }
    });
  }, 0);
};
```

## Implementation Steps

1. Add the new validation type to your validation system
2. Extend the `validateFieldDirectly` function to handle the new validation type
3. Update your form JSON schema to include the validation for the addressType field
4. Enhance the validation logic in the RepeatingSection component

This solution maintains separation of concerns by keeping the validation logic in the FormContext and not mixing it with the specific form implementation. It's also reusable for any repeatable section that needs this type of validation.

## Testing

After implementing these changes, test the form by:

1. Adding multiple address sections
2. Setting one address as "Primary"
3. Trying to set another address as "Primary" - you should see the validation error
4. Changing the first address from "Primary" to something else, then setting another as "Primary" - this should work

This approach ensures that your form validation is consistent and user-friendly while maintaining the dynamic nature of your form system.