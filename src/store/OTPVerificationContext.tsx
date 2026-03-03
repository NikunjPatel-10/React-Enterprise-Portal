import React, { createContext, useContext, useState, ReactNode } from "react";
import { useOTPVerification } from "../shared/utilities/hooks/useOTPVerification";
import { OTPPopupModal } from "../shared/components/OTPModel/OTPPopupModal/OTPPopupModal";


interface OTPContextType {
  triggerOTP: (params: {
    processId: string;
    fieldId: string;
    value: string;
    type: any;
    onSuccess?: () => void;
  }) => void;
}

const OTPContext = createContext<OTPContextType | undefined>(undefined);

export const OTPProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [otpParams, setOtpParams] = useState<{
    processId: string;
    fieldId: string;
    value: string;
    type: "email" | "phone";
    onSuccess?: () => void;
  } | null>(null);

  const triggerOTP = (params: {
    processId: string;
    fieldId: string;
    value: string;
    type: "email" | "phone";
    onSuccess?: () => void;
  }) => {
    setOtpParams(params);
  };

  const { showOTPModal, triggerOTPModal, otp, setOtp, isLoading, isOTPSubmitted, otpError, handleOTPSubmit, handleEdit } =
    useOTPVerification({
      processId: otpParams?.processId || "",
      fieldId: otpParams?.fieldId || "",
      value: otpParams?.value || "",
      type: otpParams?.type || "email",
      onSuccess: () => {
        otpParams?.onSuccess?.();
        setOtpParams(null);
      },
    });

  if (otpParams && !showOTPModal) {
    triggerOTPModal();
  }

  return (
    <OTPContext.Provider value={{ triggerOTP }}>
      {children}
      {showOTPModal && otpParams && (
        <OTPPopupModal
          type={otpParams.type}
          isActive={showOTPModal}
          onClose={() => {
            setOtpParams(null);
          }}
          value={otpParams.value}
          onChange={(otp) => setOtp(otp)}
          onSubmit={handleOTPSubmit}
          onEdit={handleEdit}
          loading={isLoading}
          title={`Verify Your ${otpParams.type} `}
        />
      )}
    </OTPContext.Provider>
  );
};

export const useOTP = () => {
  const context = useContext(OTPContext);
  if (!context) {
    throw new Error("useOTP must be used within an OTPProvider");
  }
  return context;
};