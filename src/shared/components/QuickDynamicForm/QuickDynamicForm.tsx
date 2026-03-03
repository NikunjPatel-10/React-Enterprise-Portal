import React, {useState, useEffect} from "react";
import {FormField} from "../../utilities/model/form.model";
import { QuickFormRenderer } from "./FormRenderer/QuickAddCustomerFormRenderer";
import { EntityType } from "../../../core/utilities/enums/core.enum";

// Define types for our schema and form data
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

interface DynamicFormV2Props {
    schema: FormSchema;
    onSubmit: (formData: Record<string, unknown>) => void;
    quickFormFields?: any;
    onPrevious: (formData: Record<string, unknown>) => void;
    entityType?: 'customer' | 'vendor' | 'employee'| 'branch';
    screenName: string
    initialData?: Record<string, any>;
}
export const QuickDynamicForm: React.FC<DynamicFormV2Props> = ({
                                                                schema,
                                                                onSubmit,
                                                                onPrevious,
                            
                                                                entityType = EntityType.CUSTOMER_ENTITY_TYPE,
                                                                initialData,
                                                                screenName
                                                            }) => {
    const [formSchema, setFormSchema] = useState<FormSchema>(schema);

    useEffect(() => {
        if (schema) {
            setFormSchema(schema);
        }
    }, [schema]);

    const handleUpdateSchema = (updatedSchema: FormSchema) => {
        setFormSchema(updatedSchema);
    };

    return (
        <div className="dynamic-form-v2">
            
                    <QuickFormRenderer
                        schema={formSchema}
                        onSubmit={onSubmit}
                        onPrevious={onPrevious}
                        entityType={entityType}
                        initialData={initialData}
                        isFromReview={true}
                    />
              
        </div>
    );
};
