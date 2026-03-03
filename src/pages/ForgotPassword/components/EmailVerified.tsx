import React from 'react';
import ReactDOM from 'react-dom';
import './EmailVerified.css';
import Overlay from '../../../shared/components/Overlay/Overlay';
import { EmailVerified } from '../../../shared/utilities/assets/shared.assets';
import Button from '../../../shared/components/Buttons/Button';
import { useEnterKey } from '../../../shared/utilities/functions/useEnterKey';
import {STRINGS} from "../../../core/utilities/constants/strings.tsx";

type EmailVerifiedPopupProps = {
  isActive: boolean;
  onClose: () => void;
  onLoginRedirect: () => void;
};

const EmailVerifiedPopup: React.FC<EmailVerifiedPopupProps> = ({
  isActive,
  onClose,
  onLoginRedirect,
}) => {
  


  return ReactDOM.createPortal(
    <Overlay isActive={isActive} dismisable={() => {}} onEnterClick={onLoginRedirect}>
      <div className="email-verified-popup" onClick={(e) => e.stopPropagation()}>
        <div className="email-verified-elipsis" />
        <div className="empty-layer"></div>
        <div className="email-verified-content">
          <div className="email-verified-left">
            <img
              src={EmailVerified}
              alt="Verified"
              className="email-verified-img"
            />
          </div>
          <div className="email-verified-right">
            <h3 className="email-verified-title">
              {STRINGS.EMAIL_ID_VERIFIED_SUCCESSFULLY}
            </h3>
            <p className="email-verified-message">
              {STRINGS.EMAIL_ID_VERIFIED_SUCCESSFULLY_DESC}
            </p>
          </div>
        </div>
        <div className="email-verified-action">
          <Button variant="primary" onClick={onLoginRedirect}>
            {STRINGS.CLICK_HERE_TO_LOGIN}
          </Button>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default EmailVerifiedPopup;