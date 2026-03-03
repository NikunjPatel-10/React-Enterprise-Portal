import ReactDOM from "react-dom";
import React from "react";
import "./JvSuccess.css";
import Overlay from "../../../../shared/components/Overlay/Overlay.tsx";
import {PaymentStatus} from "../../../../shared/utilities/assets/shared.assets.ts";
import {getInitials, getNameColor} from "../../../../core/utilities/constants/core.constant.ts";
import Button from "../../../../shared/components/Buttons/Button.tsx";
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";
import moment from "moment/moment";



type JvSuccessPopupProps = {
    isActive: boolean;
    onClose: () => void;
    onGoHome: () => void;
    onAddNew: () => void;
    onViewDetails: () => void;
    data?: any;
    title?: any;
    desc?: any;
};

const JvSuccessPopup: React.FC<JvSuccessPopupProps> = ({
                                                                   isActive,
                                                                   onGoHome,
                                                                               onAddNew,
                                                                               onViewDetails,
                                                                   data,
                                                                   title,
                                                                   desc,
                                                               }) => {

    return ReactDOM.createPortal(
        <Overlay isActive={isActive}>
            <div
                className="Jv-success-popup"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-labelledby="Jv-success-title"
                aria-modal="true"
            >
                <div className="Jv-success-elipsis" />

                <div className="Jv-success-content">
                    <div className="Jv-success-header">
                        <img src={PaymentStatus} height={100} />
                        <div className="Jv-success-right">
                            <h3
                                id="Jv-success-title"
                                className="Jv-success-title"
                            >
                                {title}
                            </h3>
                            <p className="Jv-success-message">
                                {desc}
                            </p>
                        </div>
                    </div>
                    <div className="Jv-info">
                        <div className="Jv-header">
                            <div className="Jv-details">
                                <div>
                                    <h4 className="Jv-name">
                                        {moment(data?.journalDate).format('DD MMM YYYY') || ""}
                                    </h4>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>
                <div className="Jv-success-action">
                    <Button
                        variant="tertiary"
                        onClick={onGoHome}
                    >
                        {STRINGS.GO_TO_HOME}
                    </Button>

                    <Button
                        variant="primary"
                        onClick={onAddNew}
                    >
                        {STRINGS.ADD_NEW}
                    </Button>
                </div>
            </div>
        </Overlay>,
        document.body
    );
};

export default JvSuccessPopup;