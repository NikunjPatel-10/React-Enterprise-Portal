import React from "react";
import ReactDOM from "react-dom";
import "../PopupForm/PopupForm.css";
import Overlay from "../../Overlay/Overlay";
import { CloseCircle } from "../../../utilities/assets/shared.assets";

type ConfirmationModalProps = {
  title: string;
  message: string;
  isActive: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  confirmColor?: string;
  cancelColor?: string;
  topOffset?: number;
};

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  title,
  message,
  onConfirm,
  confirmText,
  cancelText,
  confirmColor,
  cancelColor,
  onCancel,
  isActive,
  topOffset = 0,
}) => {
  return ReactDOM.createPortal(
    <Overlay isActive={isActive} dismisable={onCancel} topOffset={topOffset}>
      <div
        className="popup-form-container"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="popup-elipsis" onClick={onCancel}></div>
        <div className="popup-form-header">
          <h3>{title}</h3>
          <button className="close-button" onClick={onCancel}>
            <img src={CloseCircle} alt="Close" />
          </button>
        </div>
        <div className="confirmation-message" style={{ padding: "20px", textAlign: "center" }}>
          {message}
        </div>
        <div className="popup-form-footer">
          <div className="popup-elipsis footer" />
          <span></span>
          <div className="button-group">
            <button
              className="cancel-button"
              style={{ color: cancelColor }}
              onClick={onCancel}
            >
              {cancelText}
            </button>
            <button
              className="submit-button"
              style={{ backgroundColor: confirmColor }}
              onClick={onConfirm}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default ConfirmationModal;