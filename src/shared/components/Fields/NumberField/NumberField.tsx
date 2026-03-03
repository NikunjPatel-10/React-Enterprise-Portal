// src/components/fields/TextField.tsx
import React, {useState} from 'react';
import {FieldWrapper} from '../../FieldWrapper/FieldWrapper';
import {FormField} from '../../../utilities/model/form.model';
import Input from '../../Inputs/Input/Input';
import Button from "../../Buttons/Button.tsx";
import {useForm} from "../../../../store/FormContext.tsx";
import styles from './../../../../pages/ResourceEnrichmentDetails/components/ProfileDetails/ProfileDetails.module.css'
import {InlineProcessActionType, TriggerEvent} from "../../../../core/utilities/enums/core.enum.ts";

interface NumberFieldProps {
    field: FormField;
    value: string;
    onChange: (value: string) => void;
    onBlur: () => void;
    error?: string;
    touched?: boolean;
    formView?: boolean;
}

export const NumberField: React.FC<NumberFieldProps> = ({
                                                            field,
                                                            value,
                                                            onChange,
                                                            onBlur,
                                                            error,
                                                            touched,
                                                            formView
                                                        }) => {
    const [isLoading, setIsLoading] = useState(false);
    const {evaluateEditability,dispatchInlineProcess} = useForm();
    const disable = !evaluateEditability(field);

    const  callOnChangeFunc = (value:any)=>{
        // Call processInlineEvent if available
        if (dispatchInlineProcess) {
            dispatchInlineProcess({
                type: InlineProcessActionType.INLINE_PROCESS_EXECUTE,
                field: field,
                value: value,
                triggerType: field.inlineProcessTrigger
            });
        }
    }
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (["e", "E", "+", "-"].includes(e.key)) {
            e.preventDefault();
        }
    };
    return (
        <FieldWrapper field={field} error={error} touched={touched} formView={formView}>

            {formView === true ? (
                <div className={styles.profileDetailsField}>{value || '-'}</div>
            ) : (<div style={{position: "relative"}}>
                <Input type='number'
                       onBlur={(e) => {
                           onBlur();
                           if(field.inLineProcessId && field.inlineProcessTrigger === TriggerEvent.ON_BLUR){
                               callOnChangeFunc(e.target.value);
                           }
                       }}
                       value={value}
                       onKeyDown={handleKeyDown}
                       onWheel={(e) => e.target.blur()}
                       disabled={disable}
                       errorMessage={error}
                       onChange={(e) => {
                           onChange(e.target.value);
                           callOnChangeFunc(e.target.value);
                       }}
                       placeholder={field.placeholder}
                       min="0"
                />
                {(field.inLineProcessId && field.inlineProcessTrigger === TriggerEvent.ON_CLICK) && (<Button
                    variant="primary"
                    style={{
                        position: "absolute",
                        top: "3px",
                        right: "3px",
                        height: "calc(100% - 6px)",
                    }}
                    onClick={() => {
                        callOnChangeFunc(value);
                    }}
                    disabled={!value}
                >
                    {field.inLineProcessText}
                </Button>)}
            </div>)}
        </FieldWrapper>
    );
};


