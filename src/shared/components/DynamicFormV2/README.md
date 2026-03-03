# Dynamic Form V2

This is a rewritten version of the Dynamic Form component, split into separate modules for better maintainability and separation of concerns.

## Components

### DynamicFormV2

The main component that serves as the entry point for the dynamic form system. It decides whether to show the designer view or the form renderer based on the `isDesignerMode` prop.

```tsx
import { DynamicFormV2 } from 'path/to/DynamicFormV2';

// For form rendering mode
<DynamicFormV2 
  schema={formSchema} 
  onSubmit={handleSubmit} 
/>

// For designer mode
<DynamicFormV2 
  schema={formSchema} 
  onSubmit={handleSubmit} 
  isDesignerMode={true} 
/>
```

### FormRenderer

A component that focuses solely on rendering the form based on the provided schema.

```tsx
import { FormRenderer } from 'path/to/DynamicFormV2';

<FormRenderer 
  schema={formSchema} 
  onSubmit={handleSubmit} 
/>
```

### DesignerForm

A component that provides the functionality to design and modify the form.

```tsx
import { DesignerForm } from 'path/to/DynamicFormV2';

<DesignerForm 
  schema={formSchema} 
  onUpdateSchema={handleUpdateSchema} 
/>
```

## Schema Structure

The form schema is a JSON object that defines the structure and content of the form. Here's an example:

```json
{
  "formTitle": "New Vendor Form",
  "formDescription": "Use this form to onboard a new vendor into the ERP system.",
  "submitButtonText": "Submit Application",
  "layout": {
    "layoutOptions": [
      {
        "type": "stepper",
        "steps": [
          {
            "id": "companyInfo",
            "title": "Company Information",
            "description": "",
            "order": "1",
            "sectionId": ["companyInfoSection", "contactInfoSection"]
          }
        ]
      }
    ]
  },
  "sections": [
    {
      "id": "companyInfoSection",
      "title": "Company Information",
      "description": "Enter your company details",
      "order": "1",
      "layout": {
        "columnCount": "2",
        "cssClass": "company-info-section",
        "collapsible": "true",
        "defaultCollapsed": "false"
      },
      "fields": []
    }
  ]
}
```

## Field Types

Field types are defined in the `FormFieldRegistry.ts` file. The available field types include:

- TEXT
- NUMBER
- EMAIL
- SELECT
- MULTISELECT
- SELECT_SEARCH
- MULTI_SELECT_SEARCH
- RADIO
- CHECKBOX
- CURRENCY
- DATE
- TEXTAREA
- FILE
- PASSWORD
- TIME
- TIMERANGE
- RANGE
- URL
- DATE_RANGE_PICKER
- TEL

## Adding New Fields

To add new fields to a form, use the designer mode and click the "Add Field" button in the section where you want to add the field. This will open a dialog where you can configure the field properties.

## Customizing the Form

The form can be customized by modifying the schema. You can add, edit, or remove sections, fields, and steps.

## Submitting the Form

When the form is submitted, the `onSubmit` callback is called with the form data as an argument.

```tsx
const handleSubmit = (formData) => {
  console.log('Form data:', formData);
  // Process the form data...
};
```

## Repeatable Sections

The form system supports repeatable sections, which allow users to add multiple instances of a section. This is useful for forms that need to collect multiple sets of related data, such as contact information for multiple people.

To create a repeatable section:

1. In the schema, add a field with `type: "REPEATING_SECTION"` to the section that should be repeatable.
2. Add the fields that should be repeated as children of the repeatable field.
3. Set properties like `minItems`, `maxItems`, and `defaultItems` to control the number of instances.

Example:

```json
{
  "id": "contactInfoSection",
  "title": "Contact Information",
  "fields": [
    {
      "id": "repeatableContactSection",
      "type": "REPEATING_SECTION",
      "minItems": 1,
      "maxItems": 10,
      "defaultItems": 1,
      "fields": [
        {
          "id": "contactName",
          "type": "TEXT",
          "label": "Contact Name"
        },
        {
          "id": "contactEmail",
          "type": "EMAIL",
          "label": "Contact Email"
        }
      ]
    }
  ]
}
```

The form renderer will automatically add an "Add New [Section Title]" button for sections with repeatable fields, and each added instance will have a "Remove" button.

## Saving and Loading Form Drafts

The form renderer supports saving and loading form drafts. This functionality is provided by the `saveCustomerFormDraft` and `getCustomerFormDraft` functions.
