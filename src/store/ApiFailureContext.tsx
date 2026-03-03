import React, { createContext, useContext, useState, ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { ApiFailurePopup } from "../shared/components/Popups/Popups";

interface ApiFailureContextType {
  showFailure: (data: any, statusCode?: number) => void;
  hideFailure: () => void;
}

const ApiFailureContext = createContext<ApiFailureContextType | undefined>(undefined);

export const ApiFailureProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [responseData, setResponseData] = useState<any>(null);
  const location = useLocation();

  const excludedRoutes = [
    "/login",
    "/signup",
    "/verifyOTP",
    "/verify-signup-otp",
    "/reset-password",
    "/forgot-password",
    "/new-password",
  ];

  const showFailure = (data: any, statusCode?: number) => {
    const isExcluded = excludedRoutes.includes(location.pathname);

    // 🛑 Suppress on excluded routes unless it's a 500 error
    if (isExcluded && statusCode !== 500) {
      console.warn("API failure suppressed on:", location.pathname, data);
      return;
    }

    setResponseData(data);
    setIsOpen(true);
  };

  const hideFailure = () => {
    setIsOpen(false);
    // setResponseData(null);
  };

  return (
    <ApiFailureContext.Provider value={{ showFailure, hideFailure }}>
      {children}
      <ApiFailurePopup
        isOpen={isOpen}
        onClose={hideFailure}
        responseData={responseData}
      />
    </ApiFailureContext.Provider>
  );
};

export const useApiFailure = () => {
  const ctx = useContext(ApiFailureContext);
  if (!ctx) throw new Error("useApiFailure must be used within ApiFailureProvider");
  return ctx;
};
