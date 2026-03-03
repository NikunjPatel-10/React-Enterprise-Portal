import React, { useState, useEffect } from "react";
import "./Login.css";
import Input from "../../shared/components/Inputs/Input/Input";
import Button from "../../shared/components/Buttons/Button";
import {
  authCoverImage,
  Dashboard,
  Logo,
  RedCross,
} from "../../shared/utilities/assets/shared.assets";
import { useNavigate } from "react-router-dom";
import axiosInstance, { endpoints } from "../../utils/axios";
import { SignInResponseModel } from "../../core/utilities/model/signin_model";
import { TrialStatusResponse } from "../../core/utilities/model/TrialStatusData";
import NewAccountLoginPopup from "./Components/NewAccountPopup/NewAccountPopup";
import { LoginValidationMessages } from "./utilities/constants/LoginValidationMessages";
import axios from "axios";
import { MessagePopup } from "../../shared/components/Popups/Popups";
import { STRINGS } from "../../core/utilities/constants/strings";

interface LoginFormData {
  email: string;
  password: string;
}

type ErrorsType = Partial<Record<keyof LoginFormData, string>>;
type TouchedType = Partial<Record<keyof LoginFormData, boolean>>;

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [showNewAccountPopup, setShowNewAccountPopup] = useState(false);
  const [jwtToken, setJwtToken] = useState("");
  const [formData, setFormData] = useState<LoginFormData>({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<ErrorsType>({});
  const [touched, setTouched] = useState<TouchedType>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [responseError, setResponseError] = useState<string | null>(null);
  const [hasSubmittedOnce, setHasSubmittedOnce] = useState(false);
  const [attemptCount, setAttemptCount] = useState(5);
  const [message, setMessage] = useState("");

  const validateField = (
    field: keyof LoginFormData,
    value: string
  ): string | undefined => {
    switch (field) {
      case "email":
        if (!value?.trim()) return LoginValidationMessages.Email_Required;
        if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value))
          return LoginValidationMessages.Email_Invalid;
        return undefined;
        case "password":
          if (!value?.trim()) return LoginValidationMessages.Password_Required;
          if (value.length < 8) return LoginValidationMessages.Password_MinLength;
        
          // Regex: at least one uppercase, one lowercase, one digit, one special character, length 8-32
          const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[!@#$%^&*]).{8,32}$/;
          if (!passwordRegex.test(value)) return LoginValidationMessages.Password_Invalid;
        
          if (value.length > 32) return LoginValidationMessages.Password_MaxLength;
          return undefined;
        
        default:
          return undefined;
        
    }
  };

  const validateForm = () => {
    const newErrors: ErrorsType = {
      email: validateField("email", formData.email),
      password: validateField("password", formData.password),
    };
    setErrors(newErrors);
    return Object.values(newErrors).every((error) => !error);
  };

  const handleChange = (field: keyof LoginFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setTouched((prev) => ({ ...prev, [field]: true }));

    if (hasSubmittedOnce) {
      setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHasSubmittedOnce(true);
    const isValid = validateForm();
    sessionStorage.clear();
    localStorage.clear();
    if (isValid) {
      setResponseError(null);
      setLoading(true);
      try {
        const response = await axiosInstance.post(
          endpoints.auth.signIn,
          formData
        );
        const res: SignInResponseModel = response.data;

        if (res.rcode === 200) {
          setLoading(false);
          if (res.rdata.isPasswordResetRequired) {
            setJwtToken(res.rdata.grantToken);
            console.log("jwtToken", res.rdata.grantToken);
            setShowNewAccountPopup(true);
          } else {
            localStorage.setItem("jwt_access_token", res.rdata.grantToken);
            sessionStorage.setItem("jwt_access_token", res.rdata.grantToken);
            localStorage.setItem("refreshToken", res.rdata.refreshToken);
            sessionStorage.setItem("refreshToken", res.rdata.refreshToken);
            await checkTrialStatusApi();
          }
        }
        if (res.rcode !== 200) {
   
          setLoading(false);
          setMessage(res.displayMessage);
          setResponseError(res.displayMessage);
          if (res.rdata) {
            if (res.rdata.remainingAttempts) {
              setAttemptCount(res.rdata.remainingAttempts);
            } else {
              setAttemptCount(0);
            }
          } else {
            setAttemptCount(0);
          }
        }
     
      } catch (error) {
        console.log("error",error)
        setLoading(false);
        console.error("Error during login:", error);
        if (axios.isAxiosError(error)) {
          const message = error.response?.data?.displayMessage ;
          setResponseError(message);
        } else {
          setResponseError("An unexpected error occurred during registration.");
        }
      }
    }
  };

  const checkTrialStatusApi = async (): Promise<void> => {
    setLoading(true);
    try {
      const response = await axiosInstance.get(
        endpoints.moduleData.checkTrialStatus
      );
      const res: TrialStatusResponse = response?.data;
      if (res.rcode === 200) {
        console.log("res",res)
        setLoading(false);
        localStorage.setItem("trialStatus", res?.rdata?.trialStatus);
        if (res.rdata.trialStatus === "TRIAL_IN_PROGRESS") {
          navigate("/home");
        } else if (res.rdata.trialStatus === "TRIAL_EXPIRED") {
          navigate("/payment");
        } else {
          navigate("/module-config");
        }
      }
      else if (res.rcode !== 200) {
        setLoading(false);
        setMessage(res.displayMessage);
      } else {
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      console.error("Error checking trial status:", error);
    }
  };

  const isFormValid = (): boolean => {
    return (
      Object.values(formData).every((field) => field.trim() !== "") &&
      Object.values(errors).every((error) => !error)
    );
  };

  return (
  <div className="login-page-wrapper">
  <div className="login-container">
    <div className="login-form-wrapper">

      <div className="login-form-section">
        <img
          src={Logo}
          alt="Logo"
          className="clapcle-logo"
        />

        <div className="login-form-content">
          <h2>Welcome to clapcle</h2>
          <p>Use the credentials sent to your email.</p>

          <form className="login-form" onSubmit={handleSubmit}>
            <Input
              label="Email Address"
              placeholder="e.g. user@clapcle.com"
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              errorMessage={errors.email}
              autoFocus={true}
              toolTipText={[
                "Enter a valid email address",
                "Must follow standard email format",
                "Example: arun.kumar@example.com",
              ]}
            />
            <Input
              type="password"
              label="Password"
              placeholder="e.g. ******"
              value={formData.password}
              onChange={(e) => handleChange("password", e.target.value)}
              errorMessage={errors.password}
              toolTipText={[
                STRINGS.CREATE_USER_PASSWORD_MIN_LENGTH,
                STRINGS.CREATE_USER_PASSWORD_LOWERCASE,
                STRINGS.CREATE_USER_PASSWORD_UPPERCASE,
                STRINGS.CREATE_USER_PASSWORD_NUMBER,
                STRINGS.CREATE_USER_PASSWORD_SPECIAL_CHAR,
              ]}
            />

            <div className="login-forgot-password-container">
              <div className="login-forgot-password-link">
                <a href="/forgot-password" tabIndex={-1}>
                  Forgot Password?
                </a>
              </div>
              <Button style={{ width: '100%' }} type="submit" variant="primary">
                Log in
              </Button>
            </div>
          </form>

          <p className="login-link">
            Don’t have an account? <a href="/signup">Sign up here.</a>
          </p>

          {responseError && (
            <div className="login-error-message-container">
              <img src={RedCross} alt="error" />
              <span className="attempts-exhausted">{responseError}</span>
            </div>
          )}
        </div>
      </div>
    </div>

    <div className="graphic-section-login">
      <img
        src={authCoverImage}
        alt="login Graphic"
        className="login-dashboard-img"
      />
    </div>
  </div>

  <MessagePopup
    isActive={showNewAccountPopup}
    onClick={() =>
      navigate('/reset-password', { state: { token: jwtToken } })
    }
    title={STRINGS.WELCOME_ABOARD}
    message={`${STRINGS.LOGIN_DESC_TEXT_ONE}\n${STRINGS.LOGIN_DESC_TEXT_TWO}`}
    buttonLabel={STRINGS.CONTINUE}
  />
</div>

  );
};

export default LoginPage;