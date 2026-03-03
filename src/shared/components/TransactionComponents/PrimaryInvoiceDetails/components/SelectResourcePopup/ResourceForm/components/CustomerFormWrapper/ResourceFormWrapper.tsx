
// Create a wrapper component that provides the form context
import React from "react";
import {DndProvider} from "react-dnd";
import {HTML5Backend} from "react-dnd-html5-backend";
import { OTPProvider } from "../../../../../../../../../store/OTPVerificationContext";
import { FormProvider } from "../../../../../../../../../store/FormContext";


const ResourceFormWrapper = ({
                                 schema,
                                 onSubmit,
                                 entityType,
                                 initialData,
                                 draftId,
                                 approvedId,
                                 children,
                                 setMessage,
                                 setIsApiFailureOpen,
                                 setIsSubmitDone,
                                 newFormData,
                             }: {
    schema: any;
    onSubmit: (formData: Record<string, any>, schema: any) => Promise<void>;
    entityType: string;
    initialData?: Record<string, any>;
    children: React.ReactNode;
    setMessage: any,
    draftId: any;
    approvedId: any;
    setIsApiFailureOpen: any;
    setIsSubmitDone: any;
    newFormData: any;

}) => {
    return (
        <DndProvider backend={HTML5Backend}>
            <OTPProvider>
                <FormProvider
                    schema={schema}
                    onSubmit={onSubmit}
                    draftId={draftId}
                    approvedId={approvedId}
                    entityType={entityType as any}
                    initialData={initialData}
                    setMessage={setMessage}
                    setIsApiFailureOpen={setIsApiFailureOpen}
                    setIsSubmitDone={setIsSubmitDone}
                    newFormData={newFormData}

                >
                    {children}
                </FormProvider>
            </OTPProvider>
        </DndProvider>
    );
};

export default ResourceFormWrapper;