import React, { useRef, useLayoutEffect, useState } from 'react';
import { FormField } from '../../utilities/model/form.model';
import './FieldWrapper.css';
import { InfoCircle } from "../../utilities/assets/shared.assets.ts";
import { useForm } from "../../../store/FormContext.tsx";
import InputTooltip from '../Tooltip/InputToolTip/InputTooltip.tsx';

interface FieldWrapperProps {
    field: FormField;
    error?: string;
    touched?: boolean;
    formView?: boolean;
    children: React.ReactNode;
}

export const FieldWrapper: React.FC<FieldWrapperProps> = ({
    field,
    error,
    touched,
    children,
    formView,
}) => {
    const showError = error && touched;
    const isRequired = field.validations?.some(
        (validation) => validation.type === 'required' && validation.value === 'true'
    );
    const { evaluateJavaScriptExpression } = useForm();
    const shouldValidate = evaluateJavaScriptExpression(field.validateOnlyIf);

    const wrapperRef = useRef<HTMLDivElement>(null);
    const targetRef = useRef<HTMLSpanElement>(null);
    const [wrapperWidth, setWrapperWidth] = useState<number>(0);

    useLayoutEffect(() => {
        if (wrapperRef.current) {
            setWrapperWidth(wrapperRef.current.offsetWidth);
        }
        const resizeObserver = new ResizeObserver(() => {
            if (wrapperRef.current) {
                setWrapperWidth(wrapperRef.current.offsetWidth);
            }
        });
        if (wrapperRef.current) resizeObserver.observe(wrapperRef.current);

        return () => resizeObserver.disconnect();
    }, []);

    if (formView === true) {
        return (
            <div className="field-wrapper" ref={wrapperRef}>
                {field.label && (
                    <label
                        htmlFor={field.id}
                        className={`field-label-readonly ${showError ? "with-error" : ""}`}
                    >
                        <div className="field-label-container">
                            <div className="field-label-text">
                                {field.label}
                            </div>
                        </div>
                    </label>
                )}
                <div className="field-control">
                    {children}
                </div>
            </div>
        );
    }

    return (
        <div className="field-wrapper" ref={wrapperRef}>
            {field.label && (
                <label htmlFor={field.id} className="field-label" style={{marginBottom:'0px',height:'14px'}}>
                    <div className="field-label-container">
                        <div className="field-label-text">
                            {field.label}
                            {(field.validateOnlyIf !== "" ? (shouldValidate && isRequired) : isRequired) &&
                                <span className="required-indicator"> *</span>}
                        </div>
                        {field.helperText.length > 0 && (
                            <InputTooltip content={field.helperText} wrapperWidth={wrapperWidth} targetRef={targetRef}>
                                <img
                                    ref={targetRef}
                                    src={InfoCircle}
                                    alt="Info"
                                    className="info-icon-style"
                                />
                            </InputTooltip>
                        )}
                    </div>
                </label>
            )}
            <div className="field-control">
                {children}
            </div>
            {field.helpText && (
                <div className="field-help-text">{field.helpText}</div>
            )}
        </div>
    );
};
