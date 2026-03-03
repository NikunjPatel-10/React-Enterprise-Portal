import React, { useEffect } from "react";
import ReactDOM from "react-dom";
import styles from "./JvValidationError.module.css";
import stylesJv from "../JvForm.module.css";

import { STRINGS } from "../../../../core/utilities/constants/strings";
import Overlay from "../../../../shared/components/Overlay/Overlay.tsx";
import {ErrorPNG} from "../../../../shared/utilities/assets/shared.assets.ts";
import Button from "../../../../shared/components/Buttons/Button.tsx";

interface ApiFailurePopupProps {
    isOpen: boolean;
    onClose: () => void;
    errors?: any;
}

const JvValidationErrorPopup: React.FC<ApiFailurePopupProps> = ({
                                                             isOpen,
                                                             onClose,
                                                             errors,
                                                         }) => {
    const heading = "Alert";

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
                        <h2 className={styles.heading}>Validation Errors:</h2>
                        <div className={stylesJv.errorBannerContent}>
                            <ul className={stylesJv.errorList}>
                                {errors.map((error, i) => (
                                    <li key={i}> {i +1}. {error.message}</li>
                                ))}
                            </ul>
                        </div>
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

export default JvValidationErrorPopup;

