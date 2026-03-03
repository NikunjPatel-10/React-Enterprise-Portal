import React from 'react';
import ReactDOM from 'react-dom';

import './PaymentStatusPopup.css';
import Overlay from '../../Overlay/Overlay';
import Button from '../../Buttons/Button';
import { PaymentStatus } from '../../../utilities/assets/shared.assets';
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";
import {WorkflowStatus} from "../../../../core/utilities/enums/core.enum.ts";

interface PaymentSuccessPopupProps {
  isOpen: boolean;
  onClose: () => void;
  status: 'progress' | 'done' | 'failed';
}

const PaymentStatusPopup: React.FC<PaymentSuccessPopupProps> = ({
  isOpen,
  onClose,
  status

}) => {
    const getContent = () => {
        switch (status) {
            case WorkflowStatus.PROGRESS:
                return {
                    heading: STRINGS.PAYMENT_PROCESSING_HEADING,
                    description: STRINGS.PAYMENT_PROCESSING_DESCRIPTION,
                    showButton: false,
                };
            case WorkflowStatus.DONE:
                return {
                    heading: STRINGS.PAYMENT_SUCCESS_HEADING,
                    description: STRINGS.PAYMENT_SUCCESS_DESCRIPTION,
                    showButton: true,
                    buttonText: STRINGS.PAYMENT_SUCCESS_BUTTON_TEXT,
                };
            case WorkflowStatus.FAILED:
                return {
                    heading: STRINGS.PAYMENT_FAILED_HEADING,
                    description: STRINGS.PAYMENT_FAILED_DESCRIPTION,
                    showButton: true,
                    buttonText: STRINGS.PAYMENT_FAILED_BUTTON_TEXT,
                };
            default:
                return {};
        }
    };

  const { heading, description, showButton, buttonText } = getContent();
  return ReactDOM.createPortal(
    <Overlay isActive={isOpen} dismisable={onClose}>
      <div className="payment-status-popup-container" onClick={(e) => e.stopPropagation()}>
          <div className={`payment-status-popup-elipsis ${status}`} onClick={onClose}/>
          <div className='empty-layer'></div>

        <div className="payment-status-popup-content">
          <div className="payment-status-popup-image">
            <img src={PaymentStatus} alt="Payment Success" />
          </div>
          <div className="payment-status-popup-text">
            {heading && <h2 className="payment-status-popup-heading">{heading}</h2>}
            {description && <p className="payment-status-popup-description">{description}</p>}
            
         
             
          </div>
          
        </div>
           <div className='payment-status-popup-button-container'>
{showButton && buttonText && (
              <Button
                variant="primary"
                className="payment-popup-button"
                onClick={() => {
                
                  if (status === 'done') window.location.href = '/';
                    if (status === 'failed') window.location.href = '/'
                   
                 
                }}
              >
                {buttonText}
              </Button>
            )}
            </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default PaymentStatusPopup;
