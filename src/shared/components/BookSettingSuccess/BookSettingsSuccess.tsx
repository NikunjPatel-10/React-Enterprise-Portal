import Overlay from "../Overlay/Overlay.tsx";
import { PaymentStatus} from "../../utilities/assets/shared.assets.ts";
import {getInitials, getNameColor} from "../../../core/utilities/constants/core.constant.ts";
import Button from "../Buttons/Button.tsx";
import {STRINGS} from "../../../core/utilities/constants/strings.tsx";
import ReactDOM from "react-dom";
import React from "react";
import "./BookSettingsSuccess.css";



type BookSettingsSuccessPopupProps = {
    isActive: boolean;
    onClose: () => void;
    onGoHome: () => void;
    onAddNew: () => void;
    onViewDetails: () => void;
    data?: any;
    title?: any;
    desc?: any;
};

const BookSettingsSuccessPopup: React.FC<BookSettingsSuccessPopupProps> = ({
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
                                {desc}
                            </p>
                        </div>
                    </div>
                    <div className="bookSettings-info">
                        <div className="bookSettings-header">
                            <div
                                className="bookSettings-avatar"
                                style={{
                                    backgroundColor: getNameColor(
                                        data?.bookName ?? ""
                                    ),
                                }}
                            >
                                {getInitials(data?.bookName?? "")}
                            </div>

                            <div className="bookSettings-details">
                                <div>


                                    <h4 className="bookSettings-name">
                                        {data?.bookName || ""}
                                    </h4>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>
                <div className="bookSettings-success-action">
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
                        {STRINGS.ADD_NEW_BOOK_SETTINGS}
                    </Button>
                </div>
            </div>
        </Overlay>,
        document.body
    );
};

export default BookSettingsSuccessPopup;