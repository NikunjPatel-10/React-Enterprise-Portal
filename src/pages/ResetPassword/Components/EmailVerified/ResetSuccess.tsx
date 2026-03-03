import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';
import './ResetSuccess.css';
import Overlay from '../../../../shared/components/Overlay/Overlay';
import Button from '../../../../shared/components/Buttons/Button';
import { EmailVerified } from '../../../../shared/utilities/assets/shared.assets';
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";

type EmailVerifiedPopupProps = {
  isActive: boolean;
  // onClose: () => void;
  onLoginRedirect: () => void;
};

const ResetSuccessPopup: React.FC<EmailVerifiedPopupProps> = ({
  isActive,
  // onClose,
  onLoginRedirect,
}) => {

  return ReactDOM.createPortal(
    <Overlay isActive={isActive} dismisable={()=>{}} escapeClickDisabled={true} onEnterClick={onLoginRedirect}>
      <div className="reset-success-popup" onClick={(e) => e.stopPropagation()}>
        <div className='reset-success-elipsis' onClick={() =>{}}/>
        <div className='empty-layer'></div>

        <div className="reset-success-content">
          <div className="reset-success-left">
            <img src={EmailVerified} alt="Verified" className="reset-success-img" />
          </div>
          <div className="reset-success-right">
            <h3 className="reset-success-title">{STRINGS.YOU_ARE_ALL_SET}</h3>
            <p className="reset-success-message">
              {STRINGS.PASSWORD_UPDATE_DESC}
            </p>
          </div>
        </div>
        <div className="reset-success-action">
          <Button variant="primary" onClick={onLoginRedirect} >
            {STRINGS.CLICK_HERE_TO_LOGIN}
          </Button>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default ResetSuccessPopup;