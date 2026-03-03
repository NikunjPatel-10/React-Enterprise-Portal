import React from 'react';
import ReactDOM from 'react-dom';
import './NewPasswordSuccessPopup.css';
import Overlay from '../../../../shared/components/Overlay/Overlay';
import Button from '../../../../shared/components/Buttons/Button';
import { EmailVerified } from '../../../../shared/utilities/assets/shared.assets';
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";

type PasswordVerifiedPopupProps = {
  isActive: boolean;
  onClose: () => void;
  onLoginRedirect: () => void;
};

const CreateNewSuccessPopup: React.FC<PasswordVerifiedPopupProps> = ({
  isActive,
  onClose,
  onLoginRedirect,
}) => {

  


  return ReactDOM.createPortal(
    <Overlay isActive={isActive} dismisable={() => {} } escapeClickDisabled={true} onEnterClick={onLoginRedirect}>
      <div className="create-new-success-popup" onClick={(e) => e.stopPropagation()}>
        <div className='create-new-success-elipsis' onClick={()=> {}}/>
        <div className='empty-layer'></div>
        <div className="create-new-success-content">
          <div className="create-new-success-left">
            <img src={EmailVerified} alt="Verified" className="create-new-success-img" />
          </div>
          <div className="create-new-success-right">
            <h3 className="create-new-success-title">{STRINGS.YOU_ARE_ALL_SET}</h3>
            <p className="create-new-success-message">
              {STRINGS.PASSWORD_UPDATE_DESC}
            </p>
          </div>
        </div>
        <div className="create-new-success-action">
          <Button variant="primary" onClick={onLoginRedirect} >
            {STRINGS.CLICK_HERE_TO_LOGIN}
          </Button>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default CreateNewSuccessPopup;