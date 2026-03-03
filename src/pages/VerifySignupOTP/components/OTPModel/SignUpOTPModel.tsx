import React, { useRef, useState } from "react";
import "./SignUpOTPModel.css";
import { SignUpResponseModel } from "../../../../core/utilities/model/signup_model.tsx";
import Button from "../../../../shared/components/Buttons/Button.tsx";
import { Pencil, RedCross } from "../../../../shared/utilities/assets/shared.assets.ts";
import axiosInstance, { endpoints } from "../../../../utils/axios.ts";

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

export const SignUpOTPModel: React.FC<Props> = ({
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
  const [isResending, setIsResending] = useState(false);
  const [showUserPopup, setShowUserPopup] = useState(false);
  const [message, setMessage] = useState<string>("");

  const [resendAttempts, setResendAttempts] = useState<any>(count);

  // useEffect(() => {
  //   let history = window.history.state;
  //   console.log("Iner Hisotry", history);
  //   history.usr.count = null;
  //   window.history.replaceState(history, "");
  // }, []);



  // 🔄 Resend OTP
  const handleResendOTP = () => {

      setIsResending(true);
      const resendPromise =
        source === "forgot-password"
          ? forgotPasswordApi()
          : 
          reSendEnterpriseOtpVerificationApi();
  
      resendPromise
        .catch((e) => console.error(e))
        .finally(() => setIsResending(false));
   
  };

  const reSendEnterpriseOtpVerificationApi = async (): Promise<void> => {
    setCurrentOtp("");
    setIsResending(true);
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
        if (res.rdata === null) {
          setShowUserPopup(true);
          setMessage(res.displayMessage);
        }

        inputRefs.current.forEach((ref) => ref && (ref.value = ""));
        inputRefs.current[0]?.focus();
      } else if (res.rcode !== 200) {
        setOtpError(res.displayMessage);
        setOtpErrorMsg?.(res.displayMessage);
        setAttemptsExhausted(true);
        setShowUserPopup(true);
        setMessage(res.displayMessage);
      }
     
    } catch (error) {
      console.error("Error during OTP resend:", error);
    }
  };

  const forgotPasswordApi = async (): Promise<void> => {
    setCurrentOtp("");
    setIsResending(true);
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
        if (res.rdata === null) {
          setShowUserPopup(true);
          setMessage(res?.displayMessage);
        }

        inputRefs.current.forEach((ref) => ref && (ref.value = ""));
        inputRefs.current[0]?.focus();
      } else if (res.rcode !== 200) {
        setOtpError(res.displayMessage);
        setOtpErrorMsg?.(res.displayMessage);
        setAttemptsExhausted(true);
        setShowUserPopup(true);
        setMessage(res?.displayMessage);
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
    const maxLength =  4;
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

    const maxLength = source === "forgot-password" ? 6 : 4;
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
      e.key === "Backspace" &&
      !inputRefs.current[index]?.value &&
      index > 0
    ) {
      inputRefs.current[index - 1]?.focus();
    }
    if (
      e.key === "Enter" &&
      currentOtp.length === (source === "forgot-password" ? 6 : 4)
    ) {
      onSubmit();
    }
  };

  const handleSubmit = () => {
    onSubmit();
  };



  const hasError = error || otpError 

  return (
    <>
      <div className="verify-otp-container">
        <h2 className="verify-otp-title">Verify OTP</h2>
        <p>Enter the OTP sent to </p>
        <p className="email-line">
          <span className="email">{email}</span>{" "}
          <button className="edit-button" onClick={onEmailEdit}>
            <img src={Pencil} alt="edit" />
          </button>
        </p>

        <div className="otp-inputs">
          {Array(source === "forgot-password" ? 6 : 4)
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
                }}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onPaste={(e) => handlePaste(e, i)}
                className={`otp-box ${hasError ? "error" : ""}`}
                inputMode="numeric"
                pattern="[0-9]*"
                type="text" // Use text to allow onBeforeInput to handle validation
                // disabled={isBlocked || attemptsExhausted}
              />
            ))}
        </div>

        <p className="resend-line">Didn’t receive the OTP</p>
        <p className="resend-line-resend">
          <button className={`resend-link `} onClick={handleResendOTP}>
            Resend OTP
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
          Verify OTP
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
