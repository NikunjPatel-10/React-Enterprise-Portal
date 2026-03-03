import React, { useState } from "react";
import "./ResetPassword.css";
import Input from "../../shared/components/Inputs/Input/Input";
import Button from "../../shared/components/Buttons/Button";
import { authCoverImage, Dashboard, Logo } from "../../shared/utilities/assets/shared.assets";
import { useLocation, useNavigate } from "react-router-dom";
import ResetSuccessPopup from "./Components/EmailVerified/ResetSuccess";
import axiosInstance, { endpoints } from "../../utils/axios";
import { SignInResponseModel } from "../../core/utilities/model/signin_model";
import axios from "axios";
import { MessagePopup } from "../../shared/components/Popups/Popups";
import { STRINGS } from "../../core/utilities/constants/strings";
import {jwtDecode} from "../../utils/utils.ts";

const ResetPasswordValidationMessages = {
  TempPassword_Required: "A temporary password is required to proceed.",
  TempPassword_Required_Success: "✔ Temporary password provided",
  TempPassword_MinLength: "Temporary password must be at least 8 characters.",
  TempPassword_MaxLength: "Temporary password cannot exceed 32 characters.",
  TempPassword_Invalid: "Please enter a valid temporary password.",
  NewPassword_Required: "A new password is required to proceed.",
  NewPassword_Required_Success: "✔ New password provided",
  NewPassword_MinLength: "Password must be at least 8 characters.",
  NewPassword_MinLength_Success: "✔ At least 8 characters",
  NewPassword_MaxLength: "Password cannot exceed 32 characters.",
  NewPassword_MaxLength_Success: "✔ Within 32 characters",
  NewPassword_Lowercase: "✖ Contains one lowercase letter",
  NewPassword_Lowercase_Success: "✔ Contains one lowercase letter",
  NewPassword_Uppercase: "✖ Contains one uppercase letter",
  NewPassword_Uppercase_Success: "✔ Contains one uppercase letter",
  NewPassword_Number: "✖ Contains one number",
  NewPassword_Number_Success: "✔ Contains one number",
  NewPassword_Special: "✖ Contains one special character",
  NewPassword_Special_Success: "✔ Contains one special character",
  ConfirmPassword_Required: "A confirm password is required to proceed.",
  ConfirmPassword_Required_Success: "✔ Confirm password provided",
  ConfirmPassword_Match: "✖ Passwords do not match",
  ConfirmPassword_Match_Success: "✔ Passwords match",
};

const ResetPasswordPage: React.FC = () => {
  const location = useLocation();
  const nodeData = location.state?.nodeData;
  const navigate = useNavigate();
  const [tempPassword, setTempPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [popupOpen, setPopupOpen] = useState(false);
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [responseError, setResponseError] = useState<string | null>(null);
  const [isApiFailureOpen, setIsApiFailureOpen] = useState(false);
  const [responseData, setResponseData] = useState<any>(null);
  const [tempPasswordError, setTempPasswordError] = useState<string | any>(null);

  const passwordCriteria = {
    length: newPassword.length >= 8 && newPassword.length <= 32,
    lower: /[a-z]/.test(newPassword),
    upper: /[A-Z]/.test(newPassword),
    number: /\d/.test(newPassword),
    special: /[!@#$%^&*]/.test(newPassword),
  };

  const validateTempPassword = (value: string): string | undefined => {
    if (!value?.trim()) return ResetPasswordValidationMessages.TempPassword_Required;
    if (value.length < 8) return ResetPasswordValidationMessages.TempPassword_MinLength;
    
    const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[!@#$%^&*]).{8,32}$/;
    if (value.length > 32) return ResetPasswordValidationMessages.TempPassword_MaxLength;
    if (!passwordRegex.test(value)) return ResetPasswordValidationMessages.TempPassword_Invalid;
    return undefined;
    
  };

  const allValid =
    Object.values(passwordCriteria).every(Boolean) &&
    tempPassword.trim() !== "" &&
    newPassword.length > 0 &&
    !validateTempPassword(tempPassword);
  
  const passwordMatch =
    newPassword === confirmPassword && confirmPassword.length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    const tempPasswordValidation = validateTempPassword(tempPassword);
    setTempPasswordError(tempPasswordValidation);
    if (allValid && passwordMatch && !tempPasswordValidation) {
      resetPasswordApi().then((r) => console.log(r));
    }
  };

  const handleTempPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setTempPassword(value);
    
    // If form has been submitted (touched), validate and update error
    if (touched) {
      const validationError = validateTempPassword(value);
      setTempPasswordError(validationError);
      setResponseError(null)
    }
  };

  const handleClosePopup = () => {
    setPopupOpen(false);
    navigate("/login");
  };

  const resetPasswordApi = async (): Promise<void> => {
    setLoading(true);
    setResponseError(null);

    const token = location.state?.token;
    console.log("jwtToken", token);

    try {
      const decodedToken = jwtDecode(token);
      const response = await axiosInstance.post(
        endpoints.auth.resetPassword,
        {
          oldPassword: tempPassword,
          newPassword: newPassword,
          confirmPassword: confirmPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'X-TenantID': decodedToken?.enterpriseId,
          },
        }
      );

      const res: SignInResponseModel = response.data;
      if (res.rcode === 200) {
        localStorage.removeItem("jwt_access_token");
        sessionStorage.removeItem("jwt_access_token");
        setLoading(false);
        setPopupOpen(true);
        console.log("Password reset successful");
      }
      if (res.rcode !== 200) {
        setLoading(false);
        setResponseData(res);
        setResponseError(res.displayMessage);
      }
    } catch (error) {
      setLoading(false);
      console.error("Error during login:", error);
      if (axios.isAxiosError(error)) {
        setResponseError(error.response?.data?.displayMessage);
      } else {
        setResponseError("An unexpected error occurred during login.");
      }
    }
  };

 return (
    <div className="reset-password-page-wrapper">
      <div className="reset-password-container">
        <div className="reset-password-form-wrapper hideScrollbar">
          <div className="reset-password-form-section">
            <img
              src={Logo}
              alt="Logo"
              className="clapcle-logo"
              style={{ paddingBottom: "2vh" }}
            />
             <div className="reset-password-content">
            <h2>Set Your New Password</h2>
            <p className="reset-password-description">
              {STRINGS.PLEASE_VERIFY_YOUR}
            </p>
            <form className="reset-password-form" onSubmit={handleSubmit}>
              <Input
                label="Temporary Password"
                placeholder="Enter temporary password"
                type="password"
                value={tempPassword}
                onChange={handleTempPasswordChange}
                errorMessage={tempPasswordError}
                autoFocus={true}
              />
              <Input
                label="New Password"
                placeholder="Enter new password"
                type="password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setTouched(true);
                }}
                toolTipText={[
                  "Password must be at least 8 characters",
                  "Must include one lowercase letter",
                  "Must include one uppercase letter",
                  "Must include one number",
                  "Must include one special character",
                ]}
              />
              {touched && (
                <div className="password-checklist">
                  <p className={passwordCriteria.length ? "valid" : "invalid"}>
                    {passwordCriteria.length
                      ? ResetPasswordValidationMessages.NewPassword_MinLength_Success
                      : newPassword.length < 8
                      ? ResetPasswordValidationMessages.NewPassword_MinLength
                      : ResetPasswordValidationMessages.NewPassword_MaxLength}
                  </p>
                  <p className={passwordCriteria.lower ? "valid" : "invalid"}>
                    {passwordCriteria.lower
                      ? ResetPasswordValidationMessages.NewPassword_Lowercase_Success
                      : ResetPasswordValidationMessages.NewPassword_Lowercase}
                  </p>
                  <p className={passwordCriteria.upper ? "valid" : "invalid"}>
                    {passwordCriteria.upper
                      ? ResetPasswordValidationMessages.NewPassword_Uppercase_Success
                      : ResetPasswordValidationMessages.NewPassword_Uppercase}
                  </p>
                  <p className={passwordCriteria.number ? "valid" : "invalid"}>
                    {passwordCriteria.number
                      ? ResetPasswordValidationMessages.NewPassword_Number_Success
                      : ResetPasswordValidationMessages.NewPassword_Number}
                  </p>
                  <p className={passwordCriteria.special ? "valid" : "invalid"}>
                    {passwordCriteria.special
                      ? ResetPasswordValidationMessages.NewPassword_Special_Success
                      : ResetPasswordValidationMessages.NewPassword_Special}
                  </p>
                </div>
              )}
              <Input
                label="Re-enter New Password"
                placeholder="Password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              {touched && confirmPassword.length > 0 && (
                <p
                  className={
                    passwordMatch ? "valid match-msg" : "invalid match-msg"
                  }
                >
                  {passwordMatch
                    ? ResetPasswordValidationMessages.ConfirmPassword_Match_Success
                    : ResetPasswordValidationMessages.ConfirmPassword_Match}
                </p>
              )}
              <div className="reset-password-button-container">
                <Button
                  style={{ width: "100%" }}
                  type="submit"
                  variant="primary"
                  disabled={!allValid || !passwordMatch || loading}
                >
                  Create New Password
                </Button>
              </div>
            </form>
            {responseError && (
              <div className="reset-password-error-message-container">
                <span className="attempts-exhausted">{responseError}</span>
              </div>
            )}
          </div>
          </div>
        </div>
        <div className="graphic-section-reset-password">
          <img
            src={authCoverImage}
            alt="Reset Password Graphic"
            className="reset-password-dashboard-img"
          />
        </div>
      </div>

          <MessagePopup
            isActive={popupOpen}
            onClose={handleClosePopup}
            onClick={handleClosePopup}
            title={STRINGS.YOU_ARE_ALL_SET}
            message={STRINGS.PASSWORD_UPDATE_DESC}
            buttonLabel={STRINGS.CLICK_HERE_TO_LOGIN}
          />
     
    </div>
  );
};

export default ResetPasswordPage;