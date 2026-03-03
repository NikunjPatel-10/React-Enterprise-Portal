import React, { useState } from "react";
import "./NewPassword.css";
import Input from "../../shared/components/Inputs/Input/Input";
import Button from "../../shared/components/Buttons/Button";
import {
  authCoverImage,
  Dashboard,
  Logo,
  RedCross,
} from "../../shared/utilities/assets/shared.assets";
import { useLocation, useNavigate } from "react-router-dom";
import CreateNewSuccessPopup from "./components/NewPasswordSuccessPopup/NewPasswordSuccessPopup";
import axiosInstance, { endpoints } from "../../utils/axios";
import { SignInResponseModel } from "../../core/utilities/model/signin_model";
import Loader from "../../shared/components/Loader/Loader";
import axios from "axios";
import { MessagePopup } from "../../shared/components/Popups/Popups";
import { STRINGS } from "../../core/utilities/constants/strings";

const NewPasswordValidationMessages = {
  NewPassword_Required: "A new password is required to proceed",
  NewPassword_Required_Success: "✔ New password provided",
  NewPassword_MinLength: "Password must be at least 8 characters.",
  NewPassword_MinLength_Success: "✔ At least 8 characters",
  NewPassword_Lowercase: "✖ Contains one lowercase letter",
  NewPassword_Lowercase_Success: "✔ Contains one lowercase letter",
  NewPassword_Uppercase: "✖ Contains one uppercase letter",
  NewPassword_Uppercase_Success: "✔ Contains one uppercase letter",
  NewPassword_Number: "✖ Contains one number",
  NewPassword_Number_Success: "✔ Contains one number",
  NewPassword_Special: "✖ Contains one special character",
  NewPassword_Special_Success: "✔ Contains one special character",
  ConfirmPassword_Required: "A confirm password is required to proceed",
  ConfirmPassword_Required_Success: "✔ Confirm password provided",
  ConfirmPassword_Match: "✖ Passwords do not match",
  ConfirmPassword_Match_Success: "✔ Passwords match",
};

const CreateNewPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [popupOpen, setPopupOpen] = useState(false);
  const [touched, setTouched] = useState(false);
  const location = useLocation();
  const [loading, setLoading] = useState<boolean>(false);
  const [responseError, setResponseError] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const { email, token } =
    (location.state as {
      email: string;
      token: string;
    }) || {};
  const passwordCriteria = {
    length: newPassword.length >= 8,
    lower: /[a-z]/.test(newPassword),
    upper: /[A-Z]/.test(newPassword),
    number: /\d/.test(newPassword),
    special: /[^A-Za-z0-9]/.test(newPassword),
  };

  const allValid =
    Object.values(passwordCriteria).every(Boolean) && newPassword.length > 0;
  const passwordMatch =
    newPassword === confirmPassword && confirmPassword.length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (allValid && passwordMatch) {
      changePasswordApi().then((r) => console.log(r));
    }
  };

  const changePasswordApi = async (): Promise<void> => {
    setLoading(true);
    setResponseError(null);
    try {
      const response = await axiosInstance.post(endpoints.auth.changePassword, {
        email: email,
        password: newPassword,
        token: token,
      });
      const res: SignInResponseModel = response.data;

      if (res.rcode === 200) {
        setLoading(false);
        setPopupOpen(true);
        console.log("Password new successful");
      }
    
       else {
        setLoading(false);
        setResponseError(res.displayMessage);
      }
    } catch (error) {
      setLoading(false);
      console.error("Error during login:", error);
    }
  };

  const handleClosePopup = () => {
    setPopupOpen(false);
    navigate("/login");
  };

   return (
    <div className="new-password-page-wrapper">
      <div className="new-password-container">
       <div className="new-password-form-wrapper hideScrollbar">
  <div className="new-password-form-section">
    <div className="new-password-header">
      <img src={Logo} alt="Logo" className="clapcle-logo" />
    </div>

    <div className="new-password-content">
      <h2>Create New Password</h2>
      <p className="new-password-description">
        Verify your identity and set a new password. Enter a secure password
        that meets the criteria below.
      </p>

      <form className="new-password-form" onSubmit={handleSubmit}>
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
            'Password must be at least 8 characters',
            'Must include one lowercase letter',
            'Must include one uppercase letter',
            'Must include one number',
            'Must include one special character',
          ]}
          autoFocus={true}
        />

        {touched && (
          <div className="password-checklist">
            <p className={passwordCriteria.length ? 'valid' : 'invalid'}>
              {passwordCriteria.length
                ? NewPasswordValidationMessages.NewPassword_MinLength_Success
                : NewPasswordValidationMessages.NewPassword_MinLength}
            </p>
            <p className={passwordCriteria.lower ? 'valid' : 'invalid'}>
              {passwordCriteria.lower
                ? NewPasswordValidationMessages.NewPassword_Lowercase_Success
                : NewPasswordValidationMessages.NewPassword_Lowercase}
            </p>
            <p className={passwordCriteria.upper ? 'valid' : 'invalid'}>
              {passwordCriteria.upper
                ? NewPasswordValidationMessages.NewPassword_Uppercase_Success
                : NewPasswordValidationMessages.NewPassword_Uppercase}
            </p>
            <p className={passwordCriteria.number ? 'valid' : 'invalid'}>
              {passwordCriteria.number
                ? NewPasswordValidationMessages.NewPassword_Number_Success
                : NewPasswordValidationMessages.NewPassword_Number}
            </p>
            <p className={passwordCriteria.special ? 'valid' : 'invalid'}>
              {passwordCriteria.special
                ? NewPasswordValidationMessages.NewPassword_Special_Success
                : NewPasswordValidationMessages.NewPassword_Special}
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
              passwordMatch ? 'valid match-msg' : 'invalid match-msg'
            }
          >
            {passwordMatch
              ? NewPasswordValidationMessages.ConfirmPassword_Match_Success
              : NewPasswordValidationMessages.ConfirmPassword_Match}
          </p>
        )}

        <div className="new-password-button-container">
          <Button
            style={{ width: '100%' }}
            type="submit"
            variant="primary"
            disabled={!allValid || !passwordMatch || loading}
          >
            Create New Password
          </Button>
        </div>
      </form>

      {responseError && (
        <div className="new-password-error-message-container">
          <img src={RedCross} alt="error" />
          <span className="attempts-exhausted">{responseError}</span>
        </div>
      )}
    </div>
  </div>
</div>

        <div className="graphic-section-new-password">
          <img
            src={authCoverImage} // Use same image as Signup page
            alt="New Password Graphic"
            className="new-password-dashboard-img"
          />
        </div>
      </div>
      {popupOpen && (
        <>
          <CreateNewSuccessPopup
            isActive={popupOpen}
            onClose={handleClosePopup}
            onLoginRedirect={handleClosePopup}
          />
          <MessagePopup
            isActive={popupOpen}
            onClose={handleClosePopup}
            onClick={handleClosePopup}
            title={STRINGS.YOU_ARE_ALL_SET}
            message={STRINGS.PASSWORD_UPDATE_DESC}
            buttonLabel={STRINGS.CLICK_HERE_TO_LOGIN}
          />
        </>
      )}
      {loading && <Loader />}
    </div>
  );
};

export default CreateNewPasswordPage;
