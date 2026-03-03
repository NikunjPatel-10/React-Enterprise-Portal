import React from "react";
import ReactDOM from "react-dom";
import styles from "./SaveDynamicFormSuccessPopup.module.css";
import Overlay from "../../Overlay/Overlay";
import { CloseCircle, EmailVerified } from "../../../utilities/assets/shared.assets";
import { EmailField } from "../../Fields/EmailField/EmailField";

type SaveDynamicFormSuccessPopupProps = {
  isActive: boolean;
  onClose: () => void;
  title?: string;
  desc?: string;
};

const SaveDynamicFormSuccessPopup: React.FC<SaveDynamicFormSuccessPopupProps> = ({
  isActive,
  onClose,
  title,
  desc
}) => {
  if (!isActive) return null;

  return ReactDOM.createPortal(
    <Overlay isActive={true}>
      <div
        className={styles["dynamic-form-success-popup-container"]}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className={styles["dynamic-form-success-popup-close"]}
          onClick={onClose}
        >
          <img src={CloseCircle} alt="Close" />
        </button>

        <div
          className={`${styles["dynamic-form-success-popup-elipsis"]} ${styles["dynamic-form-success-popup-elipsis-success"]}`}
        />
        <div className="empty-layer"></div>

        <div className={styles["dynamic-form-success-popup-content"]}>
          <div className={styles["dynamic-form-success-popup-image"]}>
            <img src={EmailVerified} alt="Success Icon" />
          </div>
          <div className={styles["dynamic-form-success-popup-text"]}>
            <h2 className={styles["dynamic-form-success-popup-heading"]}>
             {title}
            </h2>
             <p className={styles["dynamic-form-success-popup-desc"]}>{desc}</p>
          </div>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default SaveDynamicFormSuccessPopup;
