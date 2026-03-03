import React from "react";
import {DndProvider} from "react-dnd";
import {HTML5Backend} from "react-dnd-html5-backend";
import {OTPProvider} from "../../../../store/OTPVerificationContext.tsx";
import {FormProvider} from "../../../../store/FormContext.tsx";

const BranchFormWrapper = ({
                               schema,
                               entityType,
                               initialData,
                               children,
                               draftId,
                               approvedId,
                               setMessage,
                               setIsApiFailureOpen,
                               setIsSubmitDone,
                               newFormData,
                               onSubmit,
                           }: {
    schema: any;
    onSubmit: (formData: Record<string, any>, schema: any) => Promise<void>;
    entityType: string;
    draftId: any;
    approvedId: any;
    initialData?: Record<string, any>;
    children: React.ReactNode;
    setMessage: any,
    setIsApiFailureOpen: any,
    setIsSubmitDone: any,
    newFormData: any,
}) => {
    return (
        <DndProvider backend={HTML5Backend}>
            <OTPProvider>
                <FormProvider
                    schema={schema}
                    onSubmit={onSubmit}
                    approvedId={approvedId}
                    entityType={entityType as any}
                    initialData={initialData}
                    draftId={draftId}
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

export default BranchFormWrapper;