import React, { useRef, useState, useEffect } from "react";
import ReactDOM from "react-dom";
import "./OTPPopupModal.css";
import Button from "../../../../../shared/components/Buttons/Button";
import Overlay from "../../../../../shared/components/Overlay/Overlay";
import { CloseCircle, LightGreenCheck, Pencil, RedCross } from "../../../../../shared/utilities/assets/shared.assets";


type OTPModalProps = {
  type: "email" | "phone";
  value: string; // email or phone number
  error?: string;
  onChange: (otp: string) => void;
  onSubmit: () => void;
  onEdit: () => void;
  onClose: () => void;
  loading: boolean;
  isActive: boolean;
  title?: string;
  topOffset?: number;
};

export const OTPPopupModal: React.FC<OTPModalProps> = ({
  type,
  value,
  error,
  onChange,
  onSubmit,
  loading,
  onEdit,
  onClose,
  isActive,
  title = "Verify OTP",
  topOffset = 0,
}) => {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [resendAttempts, setResendAttempts] = useState(3);
  const [showNewOTPMessage, setShowNewOTPMessage] = useState(false);
  const [attemptsExhausted, setAttemptsExhausted] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [currentOtp, setCurrentOtp] = useState<string>("");

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleResendOTP = () => {
    if (resendAttempts <= 0) {
      setAttemptsExhausted(true);
      return;
    }
    
    // Dummy resend OTP functionality
    setShowNewOTPMessage(true);
    setTimeout(() => setShowNewOTPMessage(false), 3000);
    setResendAttempts(resendAttempts - 1);
    setTimeLeft(60);
    setOtpError(null);
    setCurrentOtp("");
    inputRefs.current.forEach((ref) => ref && (ref.value = ""));
    inputRefs.current[0]?.focus();
    
    console.log(`OTP resent to ${value}. New OTP would be: 1234`);
  };

  const handleChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;

    const newOtp = [...currentOtp];
    newOtp[index] = value;
    const joinedOtp = newOtp.join("");
    setCurrentOtp(joinedOtp);
    onChange(joinedOtp);
    setOtpError(null);

    if (value && index < inputRefs.current.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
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
  };

  const handleSubmit = () => {
    onSubmit();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const hasError = otpError || error;

  

  return ReactDOM.createPortal(
    <Overlay isActive={isActive} dismisable={onClose} topOffset={topOffset}>
      <div className="popup-otp-container" onClick={(e) => e.stopPropagation()}>
        <div className="popup-elipsis" onClick={onClose}></div>
        <div className="empty-layer"></div>
        <div className="popup-otp-header">
          <h3>{title}</h3>
          <button className="close-button" onClick={onClose}>
            <img src={CloseCircle} alt="close" />
          </button>
        </div>

        <div className="popup-otp-content">
          {showNewOTPMessage && (
            <div className="sent-message-container">
              <img src={LightGreenCheck} alt="check" />
              <span className="sent-message">
                A new verification code has been sent to your {type}. Please check
                {type === 'email' ? ' your inbox or spam folder' : ' your SMS messages'}.
              </span>
            </div>
          )}
  <p className="email-line">
     {type === 'email' ? 
   " You will receive an email with a one time password " : 
    "You will receive an SMS with a one time password" }

  </p> 



          <p className="email-line">
            Enter the OTP sent to <span className="email">{value}</span>{" "}
            <button className="edit-button" onClick={onEdit}>
              <img src={Pencil} alt="edit" />
            </button>
          </p>

          <div className="otp-inputs">
            {Array(4)
              .fill(0)
              .map((_, i) => (
                <input
                  key={i}
                  maxLength={1}
                  placeholder="-"
                  ref={(el) => (inputRefs.current[i] = el)}
                  onChange={(e) => handleChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  className={`otp-box ${hasError ? "error" : ""}`}
                  inputMode="numeric"
                  pattern="[0-9]*"
                />
              ))}
          </div>

          {hasError && <span className="error-text">{otpError || error}</span>}

          <p className="resend-line">
            Didn't receive OTP in {formatTime(timeLeft)}{" "}
            <button
              className={`resend-link ${
                resendAttempts <= 0 || timeLeft > 0 ? "disabled" : ""
              }`}
              onClick={handleResendOTP}
              disabled={resendAttempts <= 0 || timeLeft > 0}
            >
              Resend OTP {`(${resendAttempts} left)`}
            </button>
          </p>

          {attemptsExhausted && (
            <div className="attempts-exhausted-container">
              <img src={RedCross} alt="check" />
              <span className="attempts-exhausted">
                3 attempts reached. You can try resending the OTP again after 24
                hours.
              </span>
            </div>
          )}
        </div>

        <div className="popup-otp-footer">
          <div className="popup-elipsis footer" />
          <Button
            variant="primary"
            className="verify-button"
            onClick={handleSubmit}
            disabled={currentOtp.length !== 4 || loading}
          >
            {loading ? "Verifying OTP..." : "Verify OTP"}
          </Button>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};