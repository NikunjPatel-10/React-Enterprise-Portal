import { FC, useState } from "react";
import { FieldWrapper } from "../../FieldWrapper/FieldWrapper";
import Input from "../../Inputs/Input/Input";
import Button from "../../Buttons/Button";
import { useOTP } from "../../../../store/OTPVerificationContext";
import { useForm } from "../../../../store/FormContext.tsx";
import styles from "./../../../../pages/ResourceEnrichmentDetails/components/ProfileDetails/ProfileDetails.module.css";
import PhoneInput from "../../Inputs/PhoneInput/PhoneInput.tsx";
// import styles from "../../../../pages/CustomerDetails/components/ProfileDetails/ProfileDetails.module.css";

interface PhoneInputFieldProps {
  field: any;
  value: any;
  onChange: (value: any) => void;
  onBlur: () => void;
  error?: string;
  touched?: boolean;
  formView?: boolean;
}

export const PhoneInputField: FC<PhoneInputFieldProps> = ({
  field,
  value,
  onChange,
  onBlur,
  error,
  touched,
  formView,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isOTPSubmitted, setIsOTPSubmitted] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const { triggerOTP } = useOTP();

  const handleVerifyClick = async () => {
    setIsLoading(true);
    // const response = await verifyField({
    //   processId: field.processId || "",
    //   fieldId: field.id,
    //   value,
    // });
    setIsLoading(false);

    // if (response.status === "success") {
    triggerOTP({
      processId: field.processId,
      fieldId: field.id,
      value: value,
      type: field.type,
      onSuccess: () => setIsOTPSubmitted(true),
    });
    // }
    // else {
    //   setOtpError(response.message);
    // }
  };
  const { evaluateEditability } = useForm();

  const disable = !evaluateEditability(field);
  console.log("disable", disable);
  return (
    <FieldWrapper
      field={field}
      error={error || otpError}
      touched={touched}
      formView={formView}
    >
      {formView === true ? (
        <div className={styles.profileDetailsField}>{value || "-"}</div>
      ) : (
        <div style={{ position: "relative" }}>
          {/* <Input
                    type="tel"
                    placeholder={field.placeholder || "Enter phone number"}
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
                    onChange={(e) => {
                        onChange(e.target.value);
                        if (
                            field.inLineProcessId &&
                            field.inlineProcessTrigger === "ON_CHANGE"
                        ) {
                            console.log("ON_CHANGE Triggered");
                        }
                    }}
                    field={field}
                /> */}

          <PhoneInput
            placeholder={field.placeholder || "Enter phone number"}
            value={value}
            onChange={(phone: string, countryCode: string) => {
              onChange(phone); 
              if (
                field.inLineProcessId &&
                field.inlineProcessTrigger === "ON_CHANGE"
              ) {
                console.log("ON_CHANGE Triggered");
              }
            }}
            onBlur={() => {
              if (
                field?.inLineProcessId &&
                field?.inlineProcessTrigger === "ON_BLUR"
              ) {
                console.log("ON_BLUR triggered");
              }
              onBlur;
            }}
            errorMessage={error}
            disabled={disable}
          />
          {field.inLineProcessId &&
            field.inlineProcessTrigger === "ON_CLICK" && (
              <Button
                variant="primary"
                style={{
                  position: "absolute",
                  top: "3px",
                  right: "3px",
                  height: "calc(100% - 6px)",
                }}
                onClick={handleVerifyClick}
                // onBlur={handleVerifyClick}
                // onChange={handleVerifyClick}
                disabled={!value || isLoading}
              >
                {isLoading ? "Processing..." : field.inLineProcessText}
              </Button>
            )}
          {/* {isOTPSubmitted ? (
          <div
            style={{
              position: "absolute",
              top: "3px",
              right: "3px",
              height: "calc(100% - 6px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0 16px",
              backgroundColor: "#F0FDF4",
              borderRadius: "4px",
              color: "#16A34A",
              fontWeight: 500,
            }}
          >
            <img
              src={LightGreenCheck}
              alt="Verified"
              style={{ marginRight: "8px" }}
            />
            Verified
          </div>
        ) : (
          <Button
            variant="primary"
            style={{
              position: "absolute",
              top: "3px",
              right: "3px",
              height: "calc(100% - 6px)",
            }}
            onClick={handleVerifyClick}
            disabled={!value || isLoading || !!error}
          >
            {isLoading ? "Sending..." : "Verify"}
          </Button>
        )}*/}
        </div>
      )}
    </FieldWrapper>
  );
};
