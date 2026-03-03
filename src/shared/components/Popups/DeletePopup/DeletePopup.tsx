import React from "react";
import ReactDOM from "react-dom";
import styles from "./DeletePopup.module.css";
import { CloseCircle } from "../../../utilities/assets/shared.assets";
import Button from "../../Buttons/Button";
import Overlay from "../../Overlay/Overlay";
import Loader from "../../Loader/Loader";
import { STRINGS } from "../../../../core/utilities/constants/strings";

type DeletePopupProps = {
  isActive: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>; // API call handler
  message: string;
  loading:boolean
};

const DeletePopup: React.FC<DeletePopupProps> = ({
  isActive,
  onClose,
  onConfirm,
  message,
  loading
}) => {

  const handleConfirm = async () => {
    try {
      await onConfirm();
      onClose();
    } catch (error) {
      console.error("API call failed:", error);
    }
  };

  return ReactDOM.createPortal(
    <Overlay isActive={isActive} dismisable={onClose}>
      <div
        className={styles["user-block-popup-container"]}
        onClick={(e) => e.stopPropagation()}
      >
        <button className={styles["user-block-popup-close"]} onClick={onClose}>
          <img src={CloseCircle} alt="Close" />
        </button>
        <div className={styles["user-block-popup-background-blur"]} />
        <div className={styles["user-block-popup-content"]}>
          <div className={styles["user-block-popup-text"]}>
            <p className={styles["user-block-popup-message"]}>{message}</p>
          </div>
        </div>
        <div className={styles["user-block-popup-actions"]}>
          <Button  variant="primary" onClick={handleConfirm}>
            {STRINGS.OK}
        </Button>
          <Button variant="secondary" onClick={onClose}>
            {STRINGS.CANCEL}
          </Button>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default DeletePopup;
