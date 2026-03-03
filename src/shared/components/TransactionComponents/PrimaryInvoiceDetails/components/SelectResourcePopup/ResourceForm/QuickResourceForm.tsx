import { useEffect, useState } from "react";
import { getCustomerSchema } from "./utilities/services/resource-form.service";
import ResourceFormWrapper from "./components/CustomerFormWrapper/ResourceFormWrapper"; // Rename this too if possible
import ResourceFormInner from "./components/CustomerFormInner/ResourceFormInner"; // Rename accordingly

import { FormField } from "../../../../../../utilities/model/form.model";
import { EntityJsonKey, EntityType } from "../../../../../../../core/utilities/enums/core.enum";

// Define the expected schema shape
interface FormSchema {
  formTitle: string;
  formDescription?: string;
  submitButtonText?: string;
  layout: {
    layoutOptions?: Array<{
      type: string;
      steps?: Array<{
        id: string;
        title: string;
        description?: string;
        order: string | number;
        sectionId?: string[];
      }>;
    }>;
  };
  sections: Array<{
    id: string;
    title: string;
    description?: string;
    order: string | number;
    layout?: {
      columnCount?: string | number;
      cssClass?: string;
      collapsible?: string;
      defaultCollapsed?: string;
    };
    fields: FormField[];
  }>;
}

export interface QuickResourceFormProps {
  setQuickFormData: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  quickFieldIds: string[];
  validateTrigger: number;
  onValidationResult: (isValid: boolean) => void;
  resourceName: string; // "customer", "vendor"
}

const QUICK_SECTION_ID = "quick-resource-section";
const QUICK_STEP_ID = "quick-resource-step";

// Mapping: resourceName → schema fetch function, entity type, json key
const resourceConfig: Record<
  string,
  {
    fetchSchema: (params: { screenName: string }) => Promise<any>;
    entityType: EntityType;
    jsonKey: EntityJsonKey;
    defaultTitle: string;
  }
> = {
  customer: {
    fetchSchema: getCustomerSchema,
    entityType: EntityType.CUSTOMER_ENTITY_TYPE,
    jsonKey: EntityJsonKey.CUSTOMER_JSON,
    defaultTitle: "Quick Customer Creation",
  },
  // vendor: {
  //   fetchSchema: getVendorSchema,
  //   entityType: EntityType.VENDOR_ENTITY_TYPE,
  //   jsonKey: EntityJsonKey.VENDOR_JSON,
  //   defaultTitle: "Quick Vendor Creation",
  // },
};

const QuickResourceForm: React.FC<QuickResourceFormProps> = ({
  setQuickFormData,
  quickFieldIds,
  validateTrigger,
  onValidationResult,
  resourceName,
}) => {
  const [updatedFormSchema, setUpdatedFormSchema] = useState<FormSchema | null>(null);
  const [isSubmitDone, setIsSubmitDone] = useState(false);

  const config = resourceConfig[resourceName.toLowerCase()];

  if (!config) {
    console.error(`Unsupported resourceName: ${resourceName}`);
    return <div>Unsupported resource type: {resourceName}</div>;
  }

  const { fetchSchema, entityType, jsonKey, defaultTitle } = config;

  const capitalizedResource =
    resourceName.charAt(0).toUpperCase() + resourceName.slice(1);

  const getDynamicFormSchema = async () => {
    try {
      const response = await fetchSchema({ screenName: jsonKey });
      if (response?.data?.rcode !== 200) {
        console.error(`Failed to fetch schema for ${resourceName}`);
        return;
      }

      const originalSchema: FormSchema = response.data.rdata.fieldJson;

      // Recursive function to find field by id
      const findFieldById = (
        fields: FormField[],
        targetId: string
      ): FormField | null => {
        for (const field of fields) {
          if (field.id === targetId) return field;
          if (field.type === "REPEATING_SECTION" && Array.isArray(field.fields)) {
            const found = findFieldById(field.fields, targetId);
            if (found) return found;
          }
        }
        return null;
      };

      // Collect fields in the order of quickFieldIds
      const fieldMap = new Map<string, FormField>();

      // Build map of all fields that match quickFieldIds
      originalSchema.sections.forEach((section) => {
        const collectFields = (fields: FormField[]) => {
          fields.forEach((field) => {
            if (quickFieldIds.includes(field.id as string)) {
              fieldMap.set(field.id, field);
            }
            if (
              field.type === "REPEATING_SECTION" &&
              Array.isArray(field.fields)
            ) {
              collectFields(field.fields);
            }
          });
        };
        collectFields(section.fields);
      });

      const quickFields: FormField[] = [];
      quickFieldIds.forEach((id) => {
        const field = fieldMap.get(id);
        if (field) {
          quickFields.push(field);
        } else {
          console.warn(
            `Field with id "${id}" not found in ${resourceName} schema`
          );
        }
      });

      // Build quick schema
      const quickSchema: FormSchema = {
        formTitle: originalSchema.formTitle || defaultTitle,
        formDescription: `Fill essential details to quickly add a ${resourceName}`,
        submitButtonText: originalSchema.submitButtonText || `Save ${capitalizedResource}`,
        layout: {
          layoutOptions: [
            {
              type: "list",
              steps: [
                {
                  id: QUICK_STEP_ID,
                  title: `${capitalizedResource} Information`,
                  description: `Basic ${resourceName} details`,
                  order: 1,
                  sectionId: [QUICK_SECTION_ID],
                },
              ],
            },
          ],
        },
        sections: [
          {
            id: QUICK_SECTION_ID,
            title: `Quick ${capitalizedResource} Info`,
            description: "Essential fields only",
            order: 1,
            layout: {
              columnCount: 2,
              cssClass: "quick-form-section",
              collapsible: "false",
              defaultCollapsed: "false",
            },
            fields: quickFields,
          },
        ],
      };

      setUpdatedFormSchema(quickSchema);
    } catch (error) {
      console.error(`Failed to load ${resourceName} form schema:`, error);
    }
  };

  useEffect(() => {
    getDynamicFormSchema();
  }, [resourceName]); // Re-fetch if resourceName changes

  if (!updatedFormSchema) return null;

  return (
    <>
      <ResourceFormWrapper
        schema={updatedFormSchema}
        onSubmit={() => {}}
        entityType={entityType}
        setIsSubmitDone={setIsSubmitDone}
      >
        <ResourceFormInner
          onSubmit={() => {}}
          schema={updatedFormSchema}
          onFormDataChange={(data) => setQuickFormData(data)}
          validationTrigger={validateTrigger}
          onValidationComplete={onValidationResult}
          screenName={jsonKey}
        />
      </ResourceFormWrapper>
    </>
  );
};

export default QuickResourceForm;