import React, {useState} from 'react';
import DesignerForm from "../../shared/components/designer-form-v2/DesignerForm.tsx";
import Button from '../../shared/components/Buttons/Button.tsx';
import styles from "../Static-Form/utilities/services/staticForm.module.css";
import {FormSchema} from "../../shared/utilities/model/form.model.ts";
import {staticFormSchema} from "./utilities/model/staticFormSchema.model.ts";


interface StaticComponentsWrapper {
    children: React.ReactNode;
    staticFormSchema: any;
}

export const StaticComponentsWrapper: React.FC<StaticComponentsWrapper> = ({
                                                              children,
                                                                               staticFormSchema
                                                          }) => {

    const [updatedSchema, setUpdatedSchema] = useState<FormSchema | null>(null);
    const [formSchema, setFormSchema] = useState(staticFormSchema);

    return (
        <>
            {children}
            <DesignerForm
                schema={formSchema}
                onUpdateSchema={(updatedSchema) => {
                    setUpdatedSchema(updatedSchema);
                }}
                screenName={'none'}
            />
            <Button
                variant="secondary"
                onClick={() => {
                    const schemaToSave = updatedSchema || formSchema;
                    console.log("Updated JSON Schema:", JSON.stringify(schemaToSave, null, 2));
                }}
                className={styles.addSectionButton}
            >Save schema
            </Button>
        </>
    )
}
