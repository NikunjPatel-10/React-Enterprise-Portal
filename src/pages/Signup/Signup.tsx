import React, { useEffect, useRef, useState } from "react";
import "./Signup.css";
import Input from "../../shared/components/Inputs/Input/Input";
import Button from "../../shared/components/Buttons/Button";
import PhoneInput from "../../shared/components/Inputs/PhoneInput/PhoneInput";
import {
  authCoverImage,
  Dashboard,
  Logo,
  RedCross,
} from "../../shared/utilities/assets/shared.assets";
import { useLocation, useNavigate } from "react-router-dom";
import axiosInstance, { endpoints } from "../../utils/axios";
import { SignUpResponseModel } from "../../core/utilities/model/signup_model";
import axios from "axios";
import { SignupValidationMessages } from "./utilities/constants/SignupValidationMessages";

interface SignupFormData {
  companyName: string;
  contactName: string;
  email: string;
  mobileNumber: string;
}

type ErrorsType = Partial<Record<keyof SignupFormData, string>>;

const SignupPage: React.FC = () => {
  const location = useLocation();
  const { companyName, contactName, email, mobileNumber } = location.state || {};
  const navigate = useNavigate();

  const [formData, setFormData] = useState<SignupFormData>({
    companyName: companyName ?? "",
    contactName: contactName ?? "",
    email: email ?? "",
    mobileNumber: mobileNumber ?? "",
  });

  const [errors, setErrors] = useState<ErrorsType>({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const emailInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (location.state && emailInputRef.current) {
      emailInputRef.current.focus();
    }
  }, [location.state]);

  const validateField = (field: keyof SignupFormData, value: string): string | undefined => {
    switch (field) {
      case "companyName":
        if (!value?.trim()) return SignupValidationMessages.CompanyName_Required;
        if (value.length < 3) return SignupValidationMessages.CompanyName_MinLength;
        if (value.length > 100) return SignupValidationMessages.CompanyName_MaxLength;
        if (!/^[A-Za-z0-9 ]*$/.test(value)) return SignupValidationMessages.CompanyName_Invalid;
        return undefined;
      case "contactName":
        if (!value?.trim()) return SignupValidationMessages.ContactName_Required;
        if (value.length < 3) return SignupValidationMessages.ContactName_MinLength;
        if (value.length > 100) return SignupValidationMessages.ContactName_MaxLength;
        if (!/^[A-Za-z ]*$/.test(value)) return SignupValidationMessages.ContactName_Invalid;
        return undefined;
      case "email":
        if (!value?.trim()) return SignupValidationMessages.Email_Required;
        if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value))
          return SignupValidationMessages.Email_Invalid;
        return undefined;
      case "mobileNumber":
        if (!value?.trim()) return SignupValidationMessages.MobileNumber_Required;
        if (value.length < 10) return SignupValidationMessages.MobileNumber_Invalid;
        if (!/^[6-9][0-9]{9}$/.test(value)) return SignupValidationMessages.InvalidMobile;
        return undefined;
      default:
        return undefined;
    }
  };

  const validateForm = () => {
    const newErrors: ErrorsType = {
      companyName: validateField("companyName", formData.companyName),
      contactName: validateField("contactName", formData.contactName),
      email: validateField("email", formData.email),
      mobileNumber: validateField("mobileNumber", formData.mobileNumber),
    };
    setErrors(newErrors);
    return !Object.values(newErrors).find(Boolean);
  };

  const handleChange = (field: keyof SignupFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (submitted) {
      const error = validateField(field, value);
      setErrors((prev) => ({ ...prev, [field]: error }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const isValid = validateForm();
    if (!isValid) return;

    setMessage(null);
    setLoading(true);
    try {
      const response = await axiosInstance.post(endpoints.auth.signUp, formData);
      const res: SignUpResponseModel = response.data;

      if (res.rcode === 200) {
        navigate("/verify-signup-otp", {
          state: {
            email: formData.email,
            source: "signup",
            count: res?.rdata?.remainingAttempts ?? 0,
            companyName: formData.companyName,
            contactName: formData.contactName,
            mobileNumber: formData.mobileNumber,
          },
        });
      } else {
        setMessage(res.displayMessage);
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const msg = error.response?.data?.displayMessage;
        setMessage(msg);
      }
    } finally {
      setLoading(false);
    }
  };


  return (
   <div className="signup-page-wrapper">
  <div className="signup-container">
    <div className="signup-form-wrapper hideScrollbar">
      
      <div className="signup-form-section">
        <img
          src={Logo}
          alt="Logo"
          className="clapcle-logo"
        />

        <div className="signup-form-content">
          <h2>Get started with clapcle</h2>
          <p>
            Gain complete control over your business processes with mandatory
            and optional modules tailored to your needs.
          </p>

          <form className="signup-form" onSubmit={handleSubmit}>
            <Input
              label="Company Name"
              required
              placeholder="e.g., ABC Company"
              value={formData.companyName}
              onChange={(e) => handleChange("companyName", e.target.value)}
              errorMessage={errors.companyName}
              toolTipText={[
                'Enter a company name',
                'Must be between 3 and 100 characters',
                'Can include letters, numbers, and spaces only',
                'Example: ABC Company',
              ]}
              autoFocus={true}
            />
            <Input
              label="Contact Name"
              required
              placeholder="e.g., John Doe"
              value={formData.contactName}
              onChange={(e) => handleChange("contactName", e.target.value)}
              errorMessage={errors.contactName}
              toolTipText={[
                'Enter a contact name',
                'Must be between 3 and 100 characters',
                'Can include letters and spaces only',
                'Example: John Doe',
              ]}
            />
            <Input
              type="email"
              label="Email Address"
              required
              placeholder="e.g., hello@abc.com"
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              errorMessage={errors.email}
              ref={emailInputRef}
              toolTipText={[
                'Enter a valid email address',
                'Must follow standard email format',
                'Example: arun.kumar@example.com',
              ]}
            />
            <PhoneInput
              countryCode="+91"
              value={formData.mobileNumber}
              onChange={(val) => handleChange("mobileNumber", val)}
              placeholder="e.g., 9876543210"
              label="Mobile Number"
              required
              errorMessage={errors.mobileNumber}
              toolTipText={[
                'Enter a valid 10-digit mobile number',
                'Number must start with digits 6, 7, 8, or 9',
                'Only numbers are allowed, no spaces or special characters',
                'Example: 9876543210',
              ]}
            />

            <div className="signup-forgot-password-container">
              <Button
                style={{ width: '100%' }}
                type="submit"
                variant="primary"
                disabled={loading}
              >
                Sign Up
              </Button>
            </div>
          </form>

          <p className="signup-link">
            Already have an account? <a href="/login">Log in here.</a>
          </p>

          {message && (
            <div className="signup-error-message-container">
              <img src={RedCross} alt="error" />
              <span className="attempts-exhausted">{message}</span>
            </div>
          )}
        </div>
      </div>
    </div>

    <div className="graphic-section-signup">
      <img
        src={authCoverImage}
        alt="Signup Graphic"
        className="signup-dashboard-img"
      />
    </div>
  </div>
</div>

  );
};

export default SignupPage;