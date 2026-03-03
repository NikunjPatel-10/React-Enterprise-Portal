import { useState } from "react";

interface OTPVerificationProps {
  processId: string;
  fieldId: string;
  value: string;
  type: "email" | "phone";
  onSuccess?: () => void;
}

export const useOTPVerification = ({ processId, fieldId, value, type, onSuccess }: OTPVerificationProps) => {
  const [showOTPModal, setShowOTPModal] = useState(false);
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isOTPSubmitted, setIsOTPSubmitted] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);

  const triggerOTPModal = () => {
    setShowOTPModal(true);
  };

  const handleOTPSubmit = async () => {
    setIsLoading(true);
    try {
    //   const response = await mockOTPVerificationApi(processId, otp, value);
      setIsLoading(false);
      if (response.status === "success") {
        setIsOTPSubmitted(true);
        setShowOTPModal(false);
        onSuccess?.();
      } else {
        setOtpError(response.message );
      }
    } catch (error) {
      setIsLoading(false);
      setOtpError(`OTP verification failed: ${(error as Error).message}`);
    }
  };

  const handleEdit = () => {
    setShowOTPModal(false);
    setTimeout(() => {
      const input = document.getElementById(fieldId);
      if (input) input.focus();
    }, 100);
  };

  return {
    showOTPModal,
    triggerOTPModal,
    otp,
    setOtp,
    isLoading,
    isOTPSubmitted,
    otpError,
    setOtpError,
    handleOTPSubmit,
    handleEdit,
  };
};