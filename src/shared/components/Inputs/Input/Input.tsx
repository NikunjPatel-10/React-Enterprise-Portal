import React, {
  forwardRef,
  InputHTMLAttributes,
  ReactNode,
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";
import "./Input.css";
import { FormField } from "../../../utilities/model/form.model";
import {
  Eye,
  EyeOff,
  InfoCircle,
} from "../../../utilities/assets/shared.assets";
import InputTooltip from "../../Tooltip/InputToolTip/InputTooltip";
interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  field?: FormField;
  label?: string;
  labelIcon?: React.ReactNode;
  toolTipText?: string | string[];
  errorMessage?: string;
  icon?: ReactNode;
  type?:
    | "text"
    | "email"
    | "password"
    | "number"
    | "tel"
    | "url"
    | "currency"
    | "date"
    | "file"
    | "time"
    | "range"
    | "datetime-local"
    | "hidden"
    | "color";
}

const Input = forwardRef<HTMLInputElement, TextInputProps>(
  (
    {
      field,
      label,
      labelIcon,
      toolTipText,
      errorMessage,
      icon,
      disabled,
      required,
      value,
      type = "text",
      onFocus,
      onBlur,
      ...rest
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const hasError = !!errorMessage;
    const hasValue = value !== "" && value !== undefined && value !== null;
    const isPasswordType = type === "password";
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

    const togglePasswordVisibility = () => {
      setShowPassword(!showPassword);
    };
    const actualType = type ?? "text";
    const effectiveType =
      actualType === "password" && showPassword ? "text" : actualType;

    
     


    return (
      <div ref={wrapperRef} className={`text-input-wrapper ${disabled ? "disabled" : ""}`}>
        {label && (
          <label className="text-input-label">
            {label} {required && <span className="required">*</span>}
            {toolTipText ? (
              <InputTooltip
                content={toolTipText}
                wrapperWidth={wrapperWidth} 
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
          className={`text-input-container
            ${hasValue ? "filled" : ""}
            ${isFocused ? "focused" : ""}
            ${isHovered ? "hovered" : ""}
            ${hasError ? "error" : ""}`}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <input
            data-has-value={!!value}
            readOnly={field?.readOnlyDisplay === "true"}
            ref={ref}
            min={
              type === "date"
                ? "1900-01-01" // optional lower bound
                : field?.type === "Number"
                ? field?.min
                : undefined
            }
            max={
              type === "date"
                ? new Date().toISOString().split("T")[0]
                : field?.type === "Number"
                ? field?.max
                : undefined
            }
            className="text-input"
            disabled={disabled}
            onFocus={(e) => {
              setIsFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);

              // 🔹 Trim spaces before calling parent onBlur
              const trimmedValue = e.target.value.trim();
              if (trimmedValue !== e.target.value) {
                const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
                  HTMLInputElement.prototype,
                  "value"
                )?.set;
                nativeInputValueSetter?.call(e.target, trimmedValue);
                e.target.dispatchEvent(new Event("input", { bubbles: true }));
              }

              // 🔹 Extra validation only for date input
              if (type === "date" && e.target.value) {
                const regex = /^\d{4}-\d{2}-\d{2}$/;
                const today = new Date();
                const enteredDate = new Date(e.target.value);

                if (!regex.test(e.target.value)) {
                  e.target.setCustomValidity(
                    ""
                    // "Please enter a valid date in YYYY-MM-DD format with a 4-digit year."
                  );
                } else if (enteredDate > today) {
                  e.target.setCustomValidity("");
                } else {
                  e.target.setCustomValidity("");
                }
              }

              onBlur?.(e);
            }}
            value={value}
            {...rest}
            type={effectiveType}
          />

          {icon && <span className="text-field-icon">{icon}</span>}
          {isPasswordType && (
            <button
              type="button"
              className="password-toggle"
              onClick={togglePasswordVisibility}
              disabled={disabled}
              tabIndex={-1}
            >
              {showPassword ? (
                <img src={Eye} alt="Hide password" className="eye-icon" />
              ) : (
                <img src={EyeOff} alt="Show password" className="eye-icon" />
              )}
            </button>
          )}
        </div>
        {hasError && <p className="text-input-error">{errorMessage}</p>}
      </div>
    );
  }
);

export default Input;