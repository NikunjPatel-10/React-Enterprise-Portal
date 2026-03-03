import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import "./PhoneInput.css";
import { ArrowDown, InfoCircle } from "../../../utilities/assets/shared.assets";
import NewTooltip from "../../Tooltip/NewToolTip/NewTooltip";
import InputTooltip from "../../Tooltip/InputToolTip/InputTooltip";

interface PhoneInputProps {
  label?: string;
  placeholder?: string;
  name:string
  labelIcon?: React.ReactNode;
  value: string;
  countryCode?: string;
  onChange: (phone: string, countryCode: string) => void;
  errorMessage?: string;
  required?: boolean;
  disabled?: boolean;
  onBlur?: () => void;
  toolTipText: string[] | string;
}

const PhoneInput: React.FC<PhoneInputProps> = ({
  label,
  labelIcon,
  name,
  placeholder = "Enter Input Text",
  value,
  countryCode,
  onChange,
  errorMessage,
  required,
  disabled,
  onBlur,
  toolTipText,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [selectedCode, setSelectedCode] = useState(countryCode || "+91");
  const hasError = !!errorMessage;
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
      

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Remove non-digits
    let digitsOnly = e.target.value.replace(/\D/g, "");

    // Restrict to 10 digits
    if (digitsOnly.length > 10) {
      digitsOnly = digitsOnly.slice(0, 10);
    }
    onChange(digitsOnly, selectedCode);
  };

  return (
    <div  ref={wrapperRef}  className={`phone-input-wrapper ${disabled ? "disabled" : ""}`}>
      {label && (
        <label
          className="text-input-label"
          style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
        >
          {label} {required && <span className="required">*</span>}
          {toolTipText && (
            <InputTooltip
              content={
                toolTipText
              }
               wrapperWidth={wrapperWidth} 
                targetRef={targetRef}   
            >
              <span className="label-icon">
                {labelIcon ? labelIcon : <img ref={targetRef}   src={InfoCircle} height={15} />}
              </span>
            </InputTooltip>
          )}
          {!toolTipText && labelIcon && (
            <span style={{ display: "inline-flex" }}>{labelIcon}</span>
          )}
        </label>
      )}

      <div
        className={`phone-input-container ${isFocused ? "focused" : ""} ${
          isHovered ? "hovered" : ""
        } ${hasError ? "error" : ""}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <input
        name={name}
          type="tel"
          inputMode="numeric"
          maxLength={10}
          max={10}
          className="phone-input-field"
          value={value}
          onChange={handlePhoneChange}
          onFocus={() => setIsFocused(true)}
          onBlur={(e) => {
            setIsFocused(false);
            // 🔹 Trim spaces before calling parent onBlur
            const trimmedValue = e.target.value.trim();
            console.log("trimmedValue", trimmedValue);

            const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
              HTMLInputElement.prototype,
              "value"
            )?.set;
            nativeInputValueSetter?.call(e.target, trimmedValue);
            e.target.dispatchEvent(new Event("input", { bubbles: true }));
            onBlur?.();
          }}
          placeholder={placeholder}
          disabled={disabled}
        />
      </div>

      {hasError && <p className="phone-input-error">{errorMessage}</p>}
    </div>
  );
};

export default PhoneInput;
