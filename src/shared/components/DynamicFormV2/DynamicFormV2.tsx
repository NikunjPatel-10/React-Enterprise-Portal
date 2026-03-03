import React, {useState, useEffect} from "react";
import {FormRenderer} from "../form-renderer-v2/FormRenderer";
import {DesignerForm} from "../designer-form-v2/DesignerForm";
import {FormField} from "../../utilities/model/form.model";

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
    onPrevious: (formData: Record<string, unknown>) => void;
    isDesignerMode?: boolean;
    entityType?: 'customer' | 'vendor' | 'employee'| 'branch';
    screenName: string
    initialData?: Record<string, any>;
}

/**
 * DynamicFormV2 - A component that provides both form design and rendering capabilities
 *
 * This component serves as the main entry point for the dynamic form system.
 * It decides whether to show the designer view or the form renderer based on the isDesignerMode prop.
 *
 * @param schema - The form schema that defines the structure and content of the form
 * @param onSubmit - The function to call when the form is submitted
 * @param isDesignerMode - Whether to show the designer view or the form renderer
 */
export const DynamicFormV2: React.FC<DynamicFormV2Props> = ({
                                                                schema,
                                                                onSubmit,
                                                                onPrevious,
                                                                isDesignerMode = false,
                                                                entityType = 'customer',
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
            {isDesignerMode ? (
                <DesignerForm
                    schema={formSchema}
                    onUpdateSchema={handleUpdateSchema}
                    screenName={screenName}
                />
            ) : (
                <>
                    <FormRenderer
                        schema={formSchema}
                        onSubmit={onSubmit}
                        onPrevious={onPrevious}
                        entityType={entityType}
                        initialData={initialData}
                        isFromReview={true}
                    />
                </>

            )}
        </div>
    );
};

export default DynamicFormV2;