
import React from 'react';
import ReactDOM from 'react-dom';
import './LedgerCreateSuccessPopup.module.css';
import Overlay from "../../../../../shared/components/Overlay/Overlay.tsx";
import {PaymentStatus} from "../../../../../shared/utilities/assets/shared.assets.ts";
import Button from "../../../../../shared/components/Buttons/Button.tsx";
import {getInitials, getNameColor} from "../../../../../core/utilities/constants/core.constant.ts";

type SuccessMessagePopupProps = {
  isActive: boolean;
  onClose: () => void;
  title?: string;
  name?: string;
  textOne?: string;
  textTwo?: string;
  textThree?: string;
    textFour?: string;
  message?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
  onPrimaryAction?: () => void;
  onSecondaryAction?: () => void;
  escapeClickDisabled?: boolean;
  outClickDisabled?: boolean
};

const LedgerCreateSuccessPopup: React.FC<SuccessMessagePopupProps> = ({
                                                                   isActive,
                                                                   onClose,
                                                                   name,
                                                                   title = 'Action Completed',
                                                                   message = 'Your request was successfully processed.',
                                                                   primaryLabel = 'Primary Action',
                                                                   secondaryLabel = 'Secondary Action',
                                                                   onPrimaryAction,
                                                                   onSecondaryAction,
                                                                   escapeClickDisabled=false,
                                                                   outClickDisabled=false,
                                                                   textOne,
                                                                   textTwo,
                                                                   textThree,
                                                                          textFour,
                                                                 }) => {
  if (!isActive) return null;

  const handlePrimary = () => {
    onPrimaryAction?.();
    onClose();
  };

  const handleSecondary = () => {
    onSecondaryAction?.();
    onClose();
  };

  return ReactDOM.createPortal(
      <Overlay isActive={isActive} escapeClickDisabled={escapeClickDisabled} onEnterClick={handleSecondary}>
        <div
            className="bookSettings-success-popup"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-labelledby="bookSettings-success-title"
            aria-modal="true"
        >
          <div className="bookSettings-success-elipsis" />

          <div className="bookSettings-success-content">
            <div className="bookSettings-success-header">
              <img src={PaymentStatus} height={100} />
              <div className="bookSettings-success-right">
                <h3
                    id="bookSettings-success-title"
                    className="bookSettings-success-title"
                >
                  {title}
                </h3>
                <p className="bookSettings-success-message">
                  {message}
                </p>
              </div>
            </div>
            <div className="bookSettings-info">
              <div className="bookSettings-header">
                <div
                    className="bookSettings-avatar"
                    style={{
                      backgroundColor: getNameColor(
                          name ?? ""
                      ),
                    }}
                >
                  {getInitials(name ?? "")}
                </div>

                <div className="bookSettings-details">
                  <div>
                    <h4 className="bookSettings-name">
                      {name || ""}
                    </h4>
                    {textOne && (<div className="dynamic-form-nickName">
                      {textOne || ""}
                    </div>)}
                  </div>
                    {textFour && (<div style={{alignItems: 'end'}}>
                        <div style={{marginBottom: '5px'}}>
                            Opening Balance
                        </div>
                        <div className="dynamic-form-nickName">
                            {textFour || ""}
                        </div>
                    </div>)}
                </div>
              </div>
              <div style={{justifyContent:'space-between',display:'flex',marginTop:'10px',marginBottom:'10px'}}>
                {textTwo && (<div style={{alignItems: 'end'}}>
                  <div style={{marginBottom: '5px'}}>
                    PAN Number
                  </div>
                  <div className="dynamic-form-nickName">
                    {textTwo || "-"}
                  </div>
                </div>)}
                {textThree && (<div style={{alignItems: 'end'}}>
                  <div style={{marginBottom: '5px'}}>
                    GST Number
                  </div>
                  <div className="dynamic-form-nickName">
                    {textThree || "-"}
                  </div>
                </div>)}
              </div>
            </div>
          </div>
          <div className="bookSettings-success-action">
            {secondaryLabel && (<Button
                    variant="tertiary"
                    onClick={handleSecondary}
                >
                  {secondaryLabel}
                </Button>
            )}
            {primaryLabel && (<Button
                variant="primary"
                onClick={handlePrimary}
            >
              {primaryLabel}
            </Button>)}
          </div>
        </div>
      </Overlay>,
      document.body
  );
};

export default LedgerCreateSuccessPopup;
