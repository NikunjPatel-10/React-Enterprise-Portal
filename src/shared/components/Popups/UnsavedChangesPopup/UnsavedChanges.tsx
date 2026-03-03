import React from "react";
import ReactDOM from "react-dom";
import styles from "./unSavedChanges.module.css"
import Overlay from "../../Overlay/Overlay";
import Button from "../../Buttons/Button";
import { WarningPNG } from "../../../utilities/assets/shared.assets";

interface UnsavedChangesPopupProps {
  isOpen: boolean;
  isDraft?: boolean; // ← NEW
  onCancel: () => void;
  onConfirm: () => void;
}

const UnsavedChangesPopup: React.FC<UnsavedChangesPopupProps> = ({
  isOpen,
  isDraft = false,
  onCancel,
  onConfirm,
}) => {
  const message = isDraft
    ? (
        <>
          You have unsaved changes in this form.  
          Save it as <strong>Draft</strong> before leaving, otherwise your data will be lost.
        </>
      )
    : (
        <>
          You have unsaved changes.  
          Please <strong>submit the form</strong> before leaving, otherwise your data will be lost.
        </>
      );

  return ReactDOM.createPortal(
    <Overlay isActive={isOpen} dismisable={onCancel} onEnterClick={onCancel}>
      <div className={styles.container} onClick={(e) => e.stopPropagation()}>
        <div className={`${styles.elipsis} ${styles.elipsisWarning}`} />

        <div className={styles.content}>
          <div className={styles.image}>
            <img src={WarningPNG} alt="Warning" />
          </div>

          <div className={styles.text}>
            <h2 className={styles.heading}>Unsaved Changes</h2>
            <p className={styles.description}>{message}</p>
          </div>
        </div>

        <div className={styles.buttonContainer}>
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>

          <Button variant="primary" onClick={onConfirm}>
            Leave Without Saving
          </Button>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};


export default UnsavedChangesPopup;
