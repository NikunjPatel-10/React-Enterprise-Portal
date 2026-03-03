import React, { useRef, useState, useEffect } from "react";
import "./OTPModel.css";
import Button from "../Buttons/Button";
import { Pencil, RedCross } from "../../utilities/assets/shared.assets";
import axiosInstance, { endpoints } from "../../../utils/axios.ts";
import { SignUpResponseModel } from "../../../core/utilities/model/signup_model.tsx";
import UserBlockPopup from "../Popups/UserBlockPopup/UserBlockPopup.tsx";
import {SourceType, WindowsEventType} from "../../../core/utilities/enums/core.enum.ts";
import {STRINGS} from "../../../core/utilities/constants/strings.tsx";

type Props = {
  email: string;
  error?: string;
  setOtpErrorMsg?: (error?: string) => void;
  onChange: (otp: string) => void;
  onSubmit: () => void;
  onEmailEdit: () => void;
  loading: boolean;
  source?: string;
  count?: any;
  isBlocked: boolean;
  attemptsExhausted: boolean;
  setAttemptsExhausted: (exhausted: boolean) => void;
  inputRef?: React.RefObject<HTMLInputElement>;
};

export const OTPModel: React.FC<Props> = ({
  email,
  setOtpErrorMsg,
  error,
  onChange,
  onSubmit,
  onEmailEdit,
  source,
  setAttemptsExhausted,
  count,
  inputRef,
}) => {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [currentOtp, setCurrentOtp] = useState<string>("");
  const [resendAttempts, setResendAttempts] = useState<any>(count);
  const hasError = otpError  || error ;



  // 🔄 Resend OTP
  const handleResendOTP = () => {
    const resendPromise =
        source === SourceType.FORGOT_PASSWORD
          ? forgotPasswordApi()
          : reSendEnterpriseOtpVerificationApi();
  
      resendPromise
        .catch((e) => console.error(e))
        .finally(() => console.log("Resend OTP finished"));
   
  };

  const reSendEnterpriseOtpVerificationApi = async (): Promise<void> => {
    setCurrentOtp("");
    try {
      const response = await axiosInstance.post(endpoints.auth.resendOTP, {
        email,
      });
      const res = response.data;
      if (res.rcode === 200) {
        setOtpError(null);
        setOtpErrorMsg?.(null);

        if (res.rdata && typeof res.rdata.remainingAttempts === "number") {
          setResendAttempts(res?.rdata?.remainingAttempts);
        }
        inputRefs.current.forEach((ref) => ref && (ref.value = ""));
        inputRefs.current[0]?.focus();
      } else if (res.rcode !== 200) {
        setOtpError(res.displayMessage);
        setOtpErrorMsg?.(res.displayMessage);
        setAttemptsExhausted(true);
      }
     
    } catch (error) {
      console.error("Error during OTP resend:", error);
    }
  };

  const forgotPasswordApi = async (): Promise<void> => {
    setCurrentOtp("");
    try {
      const response = await axiosInstance.post(endpoints.auth.otpSend, {
        email,
      });
      const res: SignUpResponseModel = response.data;
      if (res.rcode === 200) {
        setOtpError(null);
        setOtpErrorMsg?.(null);

        if (res.rdata && typeof res.rdata.remainingAttempts === "number") {
          setResendAttempts(res?.rdata?.remainingAttempts);
        }
        inputRefs.current.forEach((ref) => ref && (ref.value = ""));
        inputRefs.current[0]?.focus();
      } else if (res.rcode !== 200) {
        setOtpError(res.displayMessage);
        setOtpErrorMsg?.(res.displayMessage);
        setAttemptsExhausted(true);
      }
    
    } catch (error) {
      console.error("Error during OTP resend:", error);
    }
  };

  // 📝 OTP input handling
  const handleChange = (index: number, value: string) => {
    // Allow only a single digit (0-9)
    if (!/^[0-9]$/.test(value) && value !== "") return;

    // Create a copy of the current OTP, padded to the correct length
    const maxLength = source === SourceType.FORGOT_PASSWORD ? 6 : 4;
    const newOtp = [...currentOtp.padEnd(maxLength, " ")];

    // Replace the digit at the current index with the new value
    newOtp[index] = value;

    // Join the OTP and trim any trailing spaces
    const joinedOtp = newOtp.join("").trim();
    setCurrentOtp(joinedOtp);
    onChange(joinedOtp);
    setOtpError(null);
    setOtpErrorMsg?.(null);

    // Move focus to the next input if a digit was entered and not at the last input
    if (value && index < inputRefs.current.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
    // Move focus to the previous input if the value was deleted and not at the first input
    else if (!value && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (
    e: React.ClipboardEvent<HTMLInputElement>,
    index: number
  ) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();
    if (!/^\d+$/.test(pastedData)) return;

    const maxLength =  6 ;
    const pastedOtp = pastedData.slice(0, maxLength).split("");

    pastedOtp.forEach((char, i) => {
      if (inputRefs.current[i]) {
        inputRefs.current[i]!.value = char;
      }
    });

    const newOtp = pastedOtp
      .join("")
      .padEnd(maxLength, " ")
      .slice(0, maxLength);
    setCurrentOtp(newOtp);
    onChange(newOtp);

    const nextIndex = Math.min(pastedOtp.length, maxLength - 1);
    inputRefs.current[nextIndex]?.focus();

    setOtpError(null);
    setOtpErrorMsg?.(null);
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (
      e.key === WindowsEventType.BACKSPACE &&
      !inputRefs.current[index]?.value &&
      index > 0
    ) {
      inputRefs.current[index - 1]?.focus();
    }
    if (
      e.key === WindowsEventType.ENTER &&
      currentOtp.length === (source === SourceType.FORGOT_PASSWORD ? 6 : 4)
    ) {
      onSubmit();
    }
  };

  const handleSubmit = () => {
    onSubmit();
  };


  const onBeforeInput = (e:any) => {
    const input = e.target as HTMLInputElement;
    const inputData = (e as React.InputEvent<HTMLInputElement>)
        .data;
    // Prevent non-numeric input
    if (inputData && !/^[0-9]$/.test(inputData)) {
      e.preventDefault();
      return;
    }
    // Clear the input if it's already filled to allow direct replacement
    if (input.value.length === 1) {
      input.value = "";
    }
  };

  return (
    <>
      <div className="verify-otp-container">
        <h2 className="verify-otp-title">{STRINGS.VERIFY_OTP}</h2>
        <p>{STRINGS.ENTER_OTP_SENT_YOU} </p>
        <p className="email-line">
          <span className="email">{email}</span>{" "}
          <button className="edit-button" onClick={onEmailEdit}>
            <img src={Pencil} alt="edit" />
          </button>
        </p>

        <div className="otp-inputs">
          {Array(source === SourceType.FORGOT_PASSWORD ? 6 : 4)
            .fill(0)
            .map((_, i) => (
              <input
                key={i}
                maxLength={1}
                placeholder="-"
                ref={(el) => {
                  inputRefs.current[i] = el;
                  if (i === 0 && inputRef) {
                    inputRef.current = el;
                  }
                }}
                onChange={(e) => handleChange(i, e.target.value)}
                onBeforeInput={(e) => {
                  onBeforeInput(e);
                }}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onPaste={(e) => handlePaste(e, i)}
                className={`otp-box ${hasError ? "error" : ""}`}
                inputMode="numeric"
                pattern="[0-9]*"
                type="text" // Use text to allow onBeforeInput to handle validation
              />
            ))}
        </div>

        <p className="resend-line">Didn’t receive the OTP</p>
        <p className="resend-line-resend">
          <button className={`resend-link `} onClick={handleResendOTP}>
            {STRINGS.RESEND_OTP}
          </button>{" "}
          {resendAttempts >= 0 &&
            `(${resendAttempts} attempt${
              resendAttempts === 1 ? "" : "s"
            } remaining)`}
        </p>

        <Button
          variant="primary"
          className="verify-button"
          onClick={handleSubmit}
        >
          {STRINGS.VERIFY_OTP}
        </Button>

        { hasError && (
          <div className="otp-error-message-container">
            <img src={RedCross} alt="check" />
            <span className="attempts-exhausted">{hasError}</span>
          </div>
        )}
      </div>
    
    </>
  );
};
