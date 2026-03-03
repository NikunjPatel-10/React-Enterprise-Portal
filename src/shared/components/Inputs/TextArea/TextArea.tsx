import React, {
  forwardRef,
  TextareaHTMLAttributes,
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";
import "./TextArea.css";
import InputTooltip from "../../Tooltip/InputToolTip/InputTooltip";
import {InfoCircle} from "../../../utilities/assets/shared.assets.ts";

interface TextAreaAreaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  labelIcon?: React.ReactNode;
  label?: string;
  errorMessage?: string;
  maxLength?: any;
  toolTipText?: string | string[];
  textAreaRef?: any;
}

const TextArea = forwardRef<HTMLTextAreaElement, TextAreaAreaProps>(
  (
    {
      label,
      labelIcon,
      toolTipText,
      errorMessage,
      disabled,
      required,
      maxLength = 200,
      value = "",
      onFocus,
      onBlur,
      textAreaRef,
      ...rest
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    const hasError = !!errorMessage;
    const currentLength = value?.toString().length ?? 0;
    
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
        

    useEffect(() => {
      if (disabled) {
        setIsFocused(false);
        setIsHovered(false);
      }
    }, [disabled]);

    const onBlurHandler =   (e:any) => {
      setIsFocused(false);

      // Remove leading and trailing spaces
      const trimmedValue = e.target.value.trim();

      if (trimmedValue !== e.target.value) {
        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
          HTMLTextAreaElement.prototype, // ✅ use TextArea instead of Input
          "value"
        )?.set;
        nativeInputValueSetter?.call(e.target, trimmedValue);
        e.target.dispatchEvent(new Event("input", { bubbles: true }));
      }

      onBlur?.(e);
    }

    const onFocusHandler = (e) => {
      setIsFocused(true);
      onFocus?.(e);
    }

    return (
      <div ref={wrapperRef} className={`text-Area-wrapper ${disabled ? "disabled" : ""}`}>
        {label && (
          <label className="text-input-label" style={{position: "relative"}} >
            {label} {required && <span className="required">*</span>}
              {toolTipText ? (
                  <InputTooltip
                      content={toolTipText}
                      wrapperWidth={wrapperWidth/2.03}
                      targetRef={targetRef}
                  >
                <span className="label-icon">
                  {labelIcon ? labelIcon : <img ref={targetRef}   src={InfoCircle} height={15} />}
                </span>
                  </InputTooltip>
              ) : (
                  <span className="label-icon">{labelIcon}</span>
              )}
          </label>
        )}

        <div
          className={`textArea-container
            ${isFocused ? "focused" : ""}
            ${isHovered ? "hovered" : ""}
            ${hasError ? "error" : ""}`}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <textarea
            ref={ref}
            maxLength={maxLength}
            disabled={disabled}
            value={value}
            onFocus={onFocusHandler}
            onBlur={onBlurHandler}
            className={`text-Area textarea
                ${isFocused ? "focused" : ""}
                ${isHovered ? "hovered" : ""}
                ${hasError ? "error" : ""}`}
            {...rest}
          />
          {maxLength !== null && (
            <div className="char-counter">{`${String(currentLength).padStart(
              2,
              "0"
            )}/${maxLength}`}</div>
          )}
        </div>

        {hasError && <p className="text-input-error">{errorMessage}</p>}
      </div>
    );
  }
);

export default TextArea;
