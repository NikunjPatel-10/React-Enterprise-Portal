import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { OTPModel } from "../../shared/components/OTPModel/OTPModel";
import { authCoverImage, Dashboard, Logo } from "../../shared/utilities/assets/shared.assets";
import { SignUpResponseModel } from "../../core/utilities/model/signup_model.tsx";
import axios from "axios";
import axiosInstance, { endpoints } from "../../utils/axios.ts";
import OTPVerifiedPopup from "../Signup/Components/EmailVerified/OTPVerified";
import { OTPVerificationResponse } from "../../core/utilities/model/ValidateOtpModel.ts";
import EmailVerifiedPopup from "../ForgotPassword/components/EmailVerified.tsx";
import './VerifyOTP.css'

const VerifyOTPMessages = {
  OTP_Required: "An OTP is required to proceed.",
  OTP_VerificationFailed: "Please enter a valid OTP.",
  OTP_UnexpectedError: "An unexpected error occurred during OTP verification.",
  Email_Missing: "Email is missing. Please go back to signup.",
 
};

type VerificationSource = "signup" | "forgot-password" | "other";
const VerifyOTPPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const otpInputRef = useRef<HTMLInputElement>(null);

  const [otp, setOtp] = useState("");
  const [popupOpen, setPopupOpen] = useState(false);
  const [otpError, setOtpError] = useState<string | undefined>();
  const [loading, setLoading] = useState<boolean>(false);
  const [wrongOtpAttempts, setWrongOtpAttempts] = useState<number>(3);

  const [attemptsExhausted, setAttemptsExhausted] = useState<boolean>(false);
  const [showUserPopup, setShowUserPopup] = useState<boolean>(false);
  const [message, setMessage] = useState("");
  const registerUserData = location.state;

  const { email, source, count, mobileNumber, contactName, companyName } =
    (location.state as {
      email: string;
      source?: VerificationSource;
      count?: any;
      mobileNumber?: any;
      contactName?: any;
      companyName?: any;
    }) || {};






  console.log("registerUserData", registerUserData);

  useEffect(() => {
    if (otpInputRef.current) {
      otpInputRef.current.focus();
    }
  }, []);

  const handleOTPSubmit = () => {
    if (otp === "") {
      setOtpError(VerifyOTPMessages.OTP_Required);
    }
     else {
      // if (source === "forgot-password") {
        ValidateOtpApi(email, otp);
      // }
      //  else {
      //   enterpriseOtpVerificationApi(email, otp);
      // }
    }
  };

  const enterpriseOtpVerificationApi = async (
    email: string,
    otp: string
  ): Promise<void> => {
    setLoading(true);
    try {
      const response = await axiosInstance.post(endpoints.auth.verifyOTP, {
        email,
        otpVerificationCode: otp,
      });
      const res: SignUpResponseModel = response.data;

      if (res.rcode === 200) {
        setOtpError(undefined);
        setLoading(false);
        setWrongOtpAttempts(0);
        setPopupOpen(true);
      }

       else {
        // ❌ Wrong OTP entered
        setLoading(false);
        setOtpError(res.displayMessage );
        setWrongOtpAttempts((prev) => Math.max(prev - 1, 0));
        if (wrongOtpAttempts - 1 <= 0) {
          setAttemptsExhausted(true);
        }
      }
    } catch (error) {
      setLoading(false);
      if (axios.isAxiosError(error)) {
        setOtpError(
          error.response?.data?.displayMessage 
        );
        setWrongOtpAttempts((prev) => Math.max(prev - 1, 0));
        if (wrongOtpAttempts - 1 <= 0) {
          setAttemptsExhausted(true);
        }
      } else {
        setOtpError(VerifyOTPMessages.OTP_UnexpectedError);
      }
    }
  };

  const ValidateOtpApi = async (email: string, otp: string): Promise<void> => {
    setLoading(true);
    try {
      const response = await axiosInstance.post(
        endpoints.auth.userValidateOtp,
        {
          email: email,
          otp: otp,
        }
      );
      const res: OTPVerificationResponse = response.data;
      if (res.rcode === 200) {
        setOtpError(undefined);
        setLoading(false);
        setWrongOtpAttempts(0);
        setShowUserPopup(false);
        navigate("/new-password", {
          state: {
            email,
            source: "forgot-password",
            token: res.rdata.token,
          },
        });
      }
       else {
        // ❌ Wrong OTP entered
        setLoading(false);
        setOtpError(res.displayMessage );
        setWrongOtpAttempts((prev) => Math.max(prev - 1, 0));
        if (wrongOtpAttempts - 1 <= 0) {
          setAttemptsExhausted(true);
        }
      }
    } catch (error) {
      setLoading(false);
      if (axios.isAxiosError(error)) {
        setOtpError(
          error.response?.data?.displayMessage 
        );
        setWrongOtpAttempts((prev) => Math.max(prev - 1, 0));
        if (wrongOtpAttempts - 1 <= 0) {
          setAttemptsExhausted(true);
        }
      } 
      
    }
  };

  const handleClosePopup = () => {
    setShowUserPopup(false);
    navigate("/login");
  };

  const handleResetPassword = () => {
    setPopupOpen(false);
    navigate("/new-password");
  };

  if (!email) {
    return (
      <div>
        {VerifyOTPMessages.Email_Missing} <a href="/signup">signup</a>.
      </div>
    );
  }



  return (
    <div className="verify-otp-page-wrapper">
      <div className="verify-otp-page-container">
        <div className="verify-otp-form-wrapper hideScrollbar">
          <div className="verify-otp-form-section">
            <img
              src={Logo}
              alt="Logo"
              className="clapcle-logo"
              style={{ paddingBottom: "2vh" }}
              tabIndex={-1}
            />
          <div className="verify-otp-content">

           
             <OTPModel
            loading={loading}
            email={email}
            onChange={setOtp}
            onSubmit={handleOTPSubmit}
            onEmailEdit={() =>
              source === "forgot-password"
                ? navigate("/forgot-password", { state: { email } })
                : navigate("/signup", { state: registerUserData })
            }
            error={otpError}
            setOtpErrorMsg={setOtpError}
            source={source}
            count={count}
            isBlocked={false} // Adjust based on your logic
            attemptsExhausted={attemptsExhausted}
            setAttemptsExhausted={setAttemptsExhausted}
            inputRef={otpInputRef} // Pass ref to OTPModel
            setShowUserPopup={setShowUserPopup}


          />
             </div>
          </div>
        </div>
        <div className="graphic-section-verify-otp">
          <img
            src={authCoverImage}
            alt="Verify OTP Graphic"
            className="verify-otp-dashboard-img"
          />
        </div>
      </div>
      {popupOpen && source === "signup" && (
        <EmailVerifiedPopup
          isActive={popupOpen}
          onClose={handleClosePopup}
          onLoginRedirect={handleClosePopup}
        />
      )}
      {popupOpen && source === "forgot-password" && (
        <OTPVerifiedPopup
          isActive={popupOpen}
          onLoginRedirect={handleResetPassword}
        />
      )}
    </div>
  );
};

export default VerifyOTPPage;