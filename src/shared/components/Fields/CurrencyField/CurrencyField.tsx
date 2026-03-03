// src/components/fields/CurrencyField.tsx
import React, { useState } from "react";
import { FormField } from "../../../utilities/model/form.model";
import { FieldWrapper } from "../../FieldWrapper/FieldWrapper";
import Input from "../../Inputs/Input/Input";
import Button from "../../Buttons/Button.tsx";
import {useForm} from "../../../../store/FormContext.tsx";
// import styles from "../../../../pages/CustomerDetails/components/ProfileDetails/ProfileDetails.module.css";

interface CurrencyFieldProps {
  field: FormField;
  value: number | string;
  onChange: (value: number) => void;
  onBlur: () => void;
  error?: string;
  touched?: boolean;
  formView?: boolean;
}

export const CurrencyField: React.FC<CurrencyFieldProps> = ({
  field,
  value,
  onChange,
  onBlur,
  error,
  touched,
                                                              formView,
}) => {
  // Handle formatting of the currency
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    // Remove non-numeric characters except decimal point
    const numericValue = rawValue.replace(/[^0-9.]/g, "");

    if (numericValue === "") {
      onChange(0);
    } else {
      onChange(parseFloat(numericValue));
    }
  };
  const [isLoading, setIsLoading] = useState(false);
  const {evaluateEditability} = useForm();

  const disable = !evaluateEditability(field);
  console.log("disable", disable);
  return (
    <FieldWrapper field={field} error={error} touched={touched} formView={formView}>
      {formView === true ?  (
          <div  className={styles.profileDetailsField}>{value || '-'}</div>
      ) :(<div style={{position: "relative"}}>
        <Input
            type="currency"
            onBlur={() => {
              if (
                  field?.inLineProcessId &&
                  field?.inlineProcessTrigger === "ON_BLUR"
              ) {
                console.log("ON_BLUR triggered");
              }
              onBlur;
            }}
            value={value}
            disabled={disable}
            errorMessage={error}
            onChange={() => {
              handleChange;
              if (
                  field.inLineProcessId &&
                  field.inlineProcessTrigger === "ON_CHANGE"
              ) {
                console.log("ON_CHANGE Triggered");
              }
            }}
            placeholder={field.placeholder}
        />
        {field.inLineProcessId && field.inlineProcessTrigger === "ON_CLICK" && (
            <Button
                variant="primary"
                style={{
                  position: "absolute",
                  top: "3px",
                  right: "3px",
                  height: "calc(100% - 6px)",
                }}
                onClick={() => {
                }}
                // onBlur={handleVerifyClick}
                // onChange={handleVerifyClick}
                disabled={!value || isLoading}
            >
              {isLoading ? "Processing..." : field.inLineProcessText}
            </Button>
        )}
      </div>)}
    </FieldWrapper>
  );
};
