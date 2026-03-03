import React from "react";
import ReactDOM from "react-dom";
import Overlay from "../Overlay/Overlay";
import Button from "../Buttons/Button";
import {PaymentStatus} from "../../utilities/assets/shared.assets";
import {FormField} from "../../utilities/model/form.model.ts";
import {TriggerEvent, UiLabel, WorkflowStatus} from "../../../core/utilities/enums/core.enum.ts";
import {STRINGS} from "../../../core/utilities/constants/strings.tsx";
import {COLORS} from "../../../core/utilities/constants/colors.tsx";

// LoadingPopup component props interface
export interface LoadingPopupProps {
    isOpen: boolean;
    status: WorkflowStatus.PROGRESS | WorkflowStatus.DONE | WorkflowStatus.FAILED;
    onClose: () => void;
}

// Declare global window property for TypeScript
declare global {
    interface Window {
        commonInlineProcess: {
            isLoading: boolean;
            apiStatus: WorkflowStatus.PROGRESS | WorkflowStatus.DONE | WorkflowStatus.FAILED | null;
            apiError: string | null;
            setApiError: (error: string | null) => void;
            setApiStatus: (status: WorkflowStatus.PROGRESS | WorkflowStatus.DONE | WorkflowStatus.FAILED | null) => void;
            processInlineEvent: (field: FormField, value: string, triggerType: TriggerEvent.ON_BLUR | TriggerEvent.ON_CLICK | TriggerEvent.ON_CHANGE) => Promise<any>;
            handleGstVerification: (value: string) => Promise<any>;
        };
    }
}
/**
 * LoadingPopup component that displays a modal with loading, success, or error state
 */
export const LoadingPopup: React.FC<LoadingPopupProps> = ({
                                                              isOpen,
                                                              status,
                                                              onClose
                                                          }) => {
    const getContent = () => {
        switch (status) {
            case WorkflowStatus.PROGRESS:
                return {
                    heading: STRINGS.REQUEST_PROCESSING_TEXT,
                    description: STRINGS.REQUEST_PROCESSING_DESC_TEXT,
                    showButton: false,
                    statusChanged: WorkflowStatus.PROGRESS,
                };
            case WorkflowStatus.DONE:
                return {
                    heading: STRINGS.REQUEST_SUCCESS_TEXT,
                    description: STRINGS.REQUEST_SUCCESS_DESC_TEXT,
                    showButton: true,
                    buttonText: UiLabel.CLOSE,
                    statusChanged: WorkflowStatus.DONE,
                };
            case WorkflowStatus.FAILED:
                return {
                    heading: STRINGS.REQUEST_FAILED_TEXT,
                    description: STRINGS.REQUEST_FAILED_DESC_TEXT,
                    showButton: true,
                    buttonText: UiLabel.CLOSE,
                    statusChanged: WorkflowStatus.FAILED,
                };
            default:
                // Dynamically set values based on status instead of fixed values
                const isProgress = status === WorkflowStatus.PROGRESS;
                const isDone = status === WorkflowStatus.DONE;
                const isFailed = status === WorkflowStatus.FAILED;

                return {
                    heading: isProgress ? STRINGS.REQUEST_PROCESSING_TEXT :
                             isDone ? STRINGS.REQUEST_SUCCESS_TEXT :
                             isFailed ? STRINGS.REQUEST_FAILED_TEXT :
                             STRINGS.REQUEST_PROCESSING_TEXT,
                    description: isProgress ? STRINGS.REQUEST_PROCESSING_DESC_TEXT :
                                 isDone ? STRINGS.REQUEST_SUCCESS_DESC_TEXT :
                                 isFailed ? STRINGS.REQUEST_FAILED_DESC_TEXT :
                                 STRINGS.REQUEST_PROCESSING_DESC_TEXT,
                    showButton: !isProgress,
                    buttonText: UiLabel.CLOSE,
                    statusChanged: status,
                };
        }
    };

    const {heading, description, showButton, buttonText,statusChanged} = getContent();

    return ReactDOM.createPortal(
        <Overlay isActive={isOpen} dismisable={onClose}>
            <div className="payment-status-popup-container" onClick={(e) => e.stopPropagation()} style={{
                position: 'fixed',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                backgroundColor: 'white',
                padding: '20px',
                borderRadius: '8px',
                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
                zIndex: 1000,
                maxWidth: '400px',
                width: '100%'
            }}>
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '4px',
                    backgroundColor: statusChanged === WorkflowStatus.PROGRESS ? COLORS.INFO : statusChanged === WorkflowStatus.DONE ? COLORS.SUCCESS : COLORS.ERROR,
                    borderTopLeftRadius: '8px',
                    borderTopRightRadius: '8px'
                }}/>
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '20px'
                }}>
                    <div style={{marginBottom: '16px'}}>
                        <img src={PaymentStatus} alt="Status Icon" style={{width: '64px', height: '64px'}}/>
                    </div>
                    <div style={{textAlign: 'center'}}>
                        <h2 style={{fontSize: '20px', marginBottom: '8px'}}>{heading}</h2>
                        <p style={{fontSize: '14px', color: COLORS.GREY}}>{description}</p>
                    </div>
                </div>
                {showButton && buttonText && (
                    <div style={{display: 'flex', justifyContent: 'center', marginTop: '16px'}}>
                        <Button
                            variant="primary"
                            onClick={onClose}
                        >
                            {buttonText}
                        </Button>
                    </div>
                )}
            </div>
        </Overlay>,
        document.body
    );
};

export default LoadingPopup;
