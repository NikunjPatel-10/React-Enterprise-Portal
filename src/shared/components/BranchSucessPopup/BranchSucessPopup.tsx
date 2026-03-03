import React from "react";
import ReactDOM from "react-dom";
import Overlay from "../Overlay/Overlay.tsx";
import { LocationPin, Mail, PaymentStatus, Phone} from "../../utilities/assets/shared.assets.ts";
import {getInitials, getNameColor} from "../../../core/utilities/constants/core.constant.ts";
import Button from "../Buttons/Button.tsx";
import {STRINGS} from "../../../core/utilities/constants/strings.tsx";


type BranchSuccessPopupProps = {
    isActive: boolean;
    onClose: () => void;
    onGoHome: () => void;
    onAddNewCustomer: () => void;
    viewProfileDetail: () => void;
    data?: any;
    title?: any;
    desc?: any;
};

const BranchSuccessPopup: React.FC<BranchSuccessPopupProps> = ({
                                                                       isActive,
                                                                       onClose,
                                                                       onGoHome,
                                                                       onAddNewCustomer,
                                                                       viewProfileDetail,
                                                                       data,
                                                                       title,
                                                                       desc,
                                                                   }) => {

    return ReactDOM.createPortal(
        <Overlay isActive={isActive}>
            <div
                className="customer-success-popup"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="customer-success-elipsis"/>
                <div className="empty-layer"></div>
                <div className="customer-success-content">
                    <div className="customer-success-header">
                        <img src={PaymentStatus} height={100}/>
                        <div className="customer-success-right">
                            <h3 className="customer-success-title">
                                {title}
                            </h3>
                            <p className="customer-success-message">
                                {desc}
                            </p>
                        </div>
                    </div>
                    {/* Customer details */}
                    <div className="customer-info">
                        <div className="customer-header">
                            <div className="customer-avatar"
                                 style={{backgroundColor: getNameColor(data?.contactPersonName ?? '')}}>{getInitials(data?.contactPersonName ?? '')}</div>

                            <div className="customer-details">
                                <h4 className="customer-name">{data?.contactPersonName || ""}</h4>
                                <Button variant="tertiary" className="customer-link" onClick={viewProfileDetail}>
                                    View Profile Details
                                </Button>
                            </div>
                        </div>
                        <div className="customer-contact">
                            <div className="customer-contacts">
                                <p className="customer-contact-field">
                                    <img src={Phone} height={20}/> {data?.phoneNumber || ""}
                                </p>
                                <p className="customer-contact-field">
                                    <img src={Mail} height={20}/> {data?.emailAddress || ""}
                                </p>
                            </div>
                            <p className="customer-contact-field">
                                <img src={LocationPin} height={20}/> {data?.registeredAddress || ""}
                            </p>
                        </div>
                    </div>
                </div>
                <div className="customer-success-action">
                    <Button variant="tertiary" onClick={onGoHome}>
                        {STRINGS.GO_TO_HOME}
                    </Button>
                    <Button variant="primary" onClick={onAddNewCustomer}>
                        {STRINGS.ADD_NEW_BRANCH}
                    </Button>
                </div>
            </div>
        </Overlay>,
        document.body
    );
};

export default BranchSuccessPopup;