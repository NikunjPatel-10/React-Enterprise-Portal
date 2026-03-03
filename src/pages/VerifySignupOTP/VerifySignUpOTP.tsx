import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { authCoverImage, Dashboard, EmailVerified, Logo } from "../../shared/utilities/assets/shared.assets";
import { SignUpResponseModel } from "../../core/utilities/model/signup_model.tsx";
import axios from "axios";
import axiosInstance, { endpoints } from "../../utils/axios.ts";
import OTPVerifiedPopup from "../Signup/Components/EmailVerified/OTPVerified";
import { OTPVerificationResponse } from "../../core/utilities/model/ValidateOtpModel.ts";
import EmailVerifiedPopup from "../ForgotPassword/components/EmailVerified.tsx";
import './VerifySignupOTP.css'
import { SignUpOTPModel } from "./components/OTPModel/SignUpOTPModel.tsx";
import { MessagePopup } from "../../shared/components/Popups/Popups.ts";
import {SourceType} from "../../core/utilities/enums/core.enum.ts";
import {STRINGS} from "../../core/utilities/constants/strings.tsx";


const VerifyOTPMessages = {
  OTP_Required: STRINGS.OTP_Required,
  OTP_VerificationFailed: STRINGS.OTP_VerificationFailed,
  OTP_UnexpectedError: STRINGS.OTP_UnexpectedError,
  Email_Missing: STRINGS.Email_Missing,
};

type VerificationSource = SourceType.SIGNUP | SourceType.FORGOT_PASSWORD | SourceType.OTHER;
const VerifySignUpOTP: React.FC = () => {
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
    } else {
      if (source === SourceType.FORGOT_PASSWORD) {
        ValidateOtpApi(email, otp);
      } else {
        enterpriseOtpVerificationApi(email, otp);
      }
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
        navigate("/new-password", {
          state: {
            email,
            source: SourceType.FORGOT_PASSWORD,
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
     <div className="verify-signup-otp-page-wrapper">
      <div className="verify-signup-otp-container">
        <div className="verify-signup-otp-form-wrapper hideScrollbar">
          <div className="verify-signup-otp-form-section">
            <img
              src={Logo}
              alt="Logo"
              className="clapcle-logo"
              style={{ paddingBottom: "2vh" }}
              tabIndex={-1}
            />
            <div className="signup-otp-content">

          
            <SignUpOTPModel
            loading={loading}
            email={email}
            onChange={setOtp}
            onSubmit={handleOTPSubmit}
            onEmailEdit={() =>
              source === SourceType.FORGOT_PASSWORD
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
        <div className="graphic-section-verify-signup-otp">
          <img
            src={authCoverImage}
            alt="Verify Signup OTP Graphic"
            className="verify-signup-otp-dashboard-img"
          />
        </div>
      </div>
      {popupOpen && source === SourceType.SIGNUP && (
        <MessagePopup
          isActive={popupOpen}
          onClose={handleClosePopup}
          onClick={handleClosePopup}
          icon={EmailVerified}
          title={STRINGS.EMAIL_ID_VERIFIED_SUCCESSFULLY}
          message={STRINGS.EMAIL_ID_VERIFIED_SUCCESSFULLY_DESC}
          buttonLabel={STRINGS.CLICK_HERE_TO_LOGIN}
        />
      )}
      {popupOpen && source === SourceType.FORGOT_PASSWORD && (
        <MessagePopup
          isActive={popupOpen}
          onClose={handleClosePopup}
          onClick={handleResetPassword}
          title={STRINGS.OTP_VERIFIED}
          message={STRINGS.OTP_VERIFIED_SUCCESSFULLY}
          buttonLabel={STRINGS.RESET_OTP_BTN_TEXT}
        />
      )}
    </div>
  );
};

export default VerifySignUpOTP;