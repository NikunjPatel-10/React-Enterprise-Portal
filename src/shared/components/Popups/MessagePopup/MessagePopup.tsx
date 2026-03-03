import React from 'react';
import ReactDOM from 'react-dom';
import './MessagePopup.css';
import Overlay from '../../Overlay/Overlay';
import Button from '../../Buttons/Button';
import { EmailVerified } from '../../../utilities/assets/shared.assets';

type MessagePopupProps = {
  isActive: boolean;
  onClose?: () => void;
  onClick?: () => void;

  // dynamic props
  title?: string;
  message?: string;
  icon?: string;
  buttonLabel?: string;
};

const MessagePopup: React.FC<MessagePopupProps> = ({
  isActive,
  onClick,
  onClose,
  title,
  message,
  icon = EmailVerified,
  buttonLabel = "OK",
}) => {
  return ReactDOM.createPortal(
    <Overlay isActive={isActive} onEnterClick={onClick} escapeClickDisabled={true}  >
      <div className="message-popup" onClick={(e) => e.stopPropagation()}>
        <div className="message-elipsis" />
        <div className="empty-layer"></div>

        <div className="message-content">
          {icon && (
            <div className="message-left">
              <img
                src={icon}
                alt="popup-icon"
                className="message-img"
              />
            </div>
          )}
          <div className="message-right">
            <h3 className="message-title">{title}</h3>
            <p className="message-message">{message}</p>
          </div>
        </div>

        <div className="message-action">
          <Button variant="primary" onClick={onClick ?? onClose}>
            {buttonLabel}
          </Button>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default MessagePopup;
