import React, { useState, useEffect } from "react";
import "./ForgotPassword.css";
import Input from "../../shared/components/Inputs/Input/Input";
import Button from "../../shared/components/Buttons/Button";
import {
  authCoverImage,
  Dashboard,
  Logo,
  RedCross,
} from "../../shared/utilities/assets/shared.assets";
import { useNavigate, useLocation } from "react-router-dom";
import axiosInstance, { endpoints } from "../../utils/axios.ts";
import { SignUpResponseModel } from "../../core/utilities/model/signup_model.tsx";
import { ForgotPasswordValidationMessages } from "./utilities/constants/constants.ts";

interface ForgotPasswordFormData {
  email: string;
  [key: string]: string;
}

type ErrorsType = Partial<Record<keyof ForgotPasswordFormData, string>>;

const ForgotPasswordPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const emailFromState = location.state?.email || "";

  const [formData, setFormData] = useState<ForgotPasswordFormData>({
    email: emailFromState,
  });

  const [errors, setErrors] = useState<ErrorsType>({});
  const [responseError, setResponseError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
 

  // Update form data if location state changes
  useEffect(() => {
    if (location.state?.email) {
      setFormData((prev) => ({ ...prev, email: location.state.email }));
    }
  }, [location.state]);

  const validateField = (
    field: keyof ForgotPasswordFormData,
    value: string
  ): string | undefined => {
    switch (field) {
      case "email":
        if (!value?.trim())
          return ForgotPasswordValidationMessages.Email_Required;
        if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value))
          return ForgotPasswordValidationMessages.Email_Invalid;
        return undefined;
      default:
        return undefined;
    }
  };

  const validateForm = () => {
    const newErrors: ErrorsType = {
      email: validateField("email", formData.email),
    };
    setErrors(newErrors);

    const firstError = Object.values(newErrors).find(
      (error) => error !== undefined
    );
    return !firstError;
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isValid = validateForm();
    if (isValid) {
      forgotPasswordApi(formData).then((r) => console.log(r));
    }
  };

  const forgotPasswordApi = async (
    data: ForgotPasswordFormData
  ): Promise<void> => {
    setLoading(true);
    try {
      const response = await axiosInstance.post(endpoints.auth.otpSend, data);
      console.log("response", response);
      const res: SignUpResponseModel = response.data;
      if (res.rcode === 200) {
        setLoading(false);
        if (res.rdata) {
          navigate("/verifyOTP", {
            state: {
              email: formData.email,
              source: "forgot-password",
              count: res.rdata.remainingAttempts,
            },
          });
        } else {
          navigate("/verifyOTP", {
            state: {
              email: formData.email,
              source: "forgot-password",
              count: 0,
            },
          });
        }
      }
      if (res.rcode !== 200) {
        setLoading(false);
        console.log("setShowErrorMessage", res.displayMessage);
        setLoading(false);
        setResponseError(res.displayMessage);
      }

    } catch (error) {
        console.log(error)
    }
  };

  const handleChange = (field: keyof ForgotPasswordFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
   <div className="forgot-page-wrapper">
  <div className="forgot-container">
    <div className="forgot-form-wrapper hideScrollbar">

      <div className="forgot-form-section">
        <img
          src={Logo}
          alt="Logo"
          className="clapcle-logo"
        />

        <div className="forgot-form-content">
          <h2>Forgot Password</h2>
          <p className="forgot-form-section-description ">
            Enter your registered email address to reset your password via OTP.
          </p>

          <form className="forgot-form" onSubmit={handleSubmit}>
            <Input
              type="email"
              label="Email Address"
              required
              placeholder="e.g., hello@abc.com"
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              errorMessage={errors.email}
              autoFocus={true}
            />
            <div className="forgot-button-container">
              <Button
                style={{ width: '100%' }}
                type="submit"
                variant="primary"
                disabled={!formData.email || loading}
              >
                Send OTP
              </Button>
            </div>
          </form>

          <p className="forgot-link">
            Already have an account? <a href="/login">Log in here.</a>
          </p>

          {responseError && (
            <div className="forgot-error-message-container">
              <img src={RedCross} alt="error" />
              <span className="attempts-exhausted">{responseError}</span>
            </div>
          )}
        </div>
      </div>
    </div>

    <div className="graphic-section-forgot">
      <img
        src={authCoverImage}
        alt="Forgot Graphic"
        className="forgot-dashboard-img"
      />
    </div>
  </div>
</div>

  );
};

export default ForgotPasswordPage;