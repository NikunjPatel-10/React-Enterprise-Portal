import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import styles from "./ApiFailurePopup.module.css";
import Button from "../../Buttons/Button";
import Overlay from "../../Overlay/Overlay";
import { CopyImg, ErrorPNG } from "../../../utilities/assets/shared.assets";
import { STRINGS } from "../../../../core/utilities/constants/strings";

interface ApiFailurePopupProps {
  isOpen: boolean;
  onClose: () => void;
  responseData?: {
    rcode?: number;
    trackerId?: string;
    subTrackerId?: string;
    displayMessage: string;
  } | null;
}

const ApiFailurePopup: React.FC<ApiFailurePopupProps> = ({
  isOpen,
  onClose,
  responseData,
}) => {
  const heading = "Alert";
  const showTrackerInfo =
    responseData?.rcode === 500 &&
    (responseData.trackerId || responseData.subTrackerId);
  const [copied, setCopied] = useState(false);


  function logFailedValidations(data: any) {
    const failedMessages: string[] = [];

    function traverse(obj: any) {
      if (obj && typeof obj === "object") {
        for (const key in obj) {
          const field = obj[key];
          if (
            field &&
            typeof field === "object" &&
            "validationStatus" in field
          ) {
            if (field.validationStatus === "FAIL" && field?.errorMessage) {
              failedMessages.push(` - ${field?.errorMessage}`);
            }
          }
          traverse(field); // recursive check for nested sections
        }
      }
    }

    traverse(data);
    return failedMessages;
  }
  const errors = logFailedValidations(responseData?.rdata);
  const description = errors.length > 0 ? errors : responseData?.displayMessage;

  // Add ESC key listener
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
    }

    return () => {
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  const handleCopyBoth = async () => {
    const trackerId = responseData?.trackerId || "-";
    const subTrackerId = responseData?.subTrackerId || "-";

    const combinedText = `Tracker ID: ${trackerId}\nSub Tracker ID: ${subTrackerId}`;

    try {
      await navigator.clipboard.writeText(combinedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 700);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return ReactDOM.createPortal(
    <Overlay isActive={isOpen} dismisable={onClose} onEnterClick={onClose}>
      <div className={styles.container} onClick={(e) => e.stopPropagation()}>
        <div
          className={`${styles.elipsis} ${styles.elipsisFailed}`}
          onClick={onClose}
        />
        <div className="empty-layer"></div>

        <div className={styles.content}>
          <div className={styles.image}>
            <img src={ErrorPNG} alt="Error Icon" />
          </div>
          <div className={styles.text}>
            <h2 className={styles.heading}>{heading}</h2>
            <p className={styles.description}>{description ?? 'Oops! Something went wrong. Please try again later.'}</p>

            {showTrackerInfo && (
              <div className={styles.trackerInfo}>
                <div
                  className={styles.copyIcon}
                  onClick={handleCopyBoth}
                  title="Copy IDs"
                >
                  <img src={CopyImg} alt="Copy" />
                  {copied && <span className={styles.copiedMsg}>{STRINGS.COPY}</span>}
                </div>

                <div className={styles.trackerId}>{STRINGS.TRACKER_ID}</div>
                <div className={styles.trackerIdData}>
                  {responseData?.trackerId || "-"}
                </div>

                <div className={styles.trackerId}>{STRINGS.SUB_TRACKER_ID}</div>
                <div className={styles.trackerIdData}>
                  {responseData?.subTrackerId || "-"}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className={styles.buttonContainer}>
          <Button variant="primary" className={styles.button} onClick={onClose}>
            {STRINGS.CLOSE}
          </Button>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default ApiFailurePopup;

