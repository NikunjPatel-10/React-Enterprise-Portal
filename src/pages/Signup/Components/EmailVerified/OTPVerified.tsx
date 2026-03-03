import React from 'react';
import ReactDOM from 'react-dom';
import './OTPVerified.css';
import Overlay from '../../../../shared/components/Overlay/Overlay';
import Button from '../../../../shared/components/Buttons/Button';
import { EmailVerified } from '../../../../shared/utilities/assets/shared.assets';

type OtpVerifiedPopupProps = {
  isActive: boolean;
  // onClose: () => void;
  onLoginRedirect: () => void;
};

const OTPVerifiedPopup: React.FC<OtpVerifiedPopupProps> = ({
  isActive,
  // onClose,
  onLoginRedirect,
}) => {
  // if (!isActive) return null;

  return ReactDOM.createPortal(
    <Overlay isActive={isActive}
    //  onClick={onClose}
     >
      <div className="otp-verified-popup" onClick={(e) => e.stopPropagation()}>
        <div className='otp-verified-elipsis'
        //  onClick={onClose}
         />
        <div className='empty-layer'></div>
        <div className="otp-verified-content">
          <div className="otp-verified-left">
            <img src={EmailVerified} alt="Verified" className="otp-verified-img" />
          </div>
          <div className="otp-verified-right">
            <h3 className="otp-verified-title">OTP Verified Successfully</h3>
            <p className="otp-verified-message">
            Your OTP verified successfully. Please click here to reset new password
            </p>
          </div>
        </div>
        <div className="otp-verified-action">
          <Button variant="primary" onClick={onLoginRedirect} >
            Reset Password
          </Button>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default OTPVerifiedPopup;