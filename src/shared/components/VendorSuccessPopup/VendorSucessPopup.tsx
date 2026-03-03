import React from "react";
import ReactDOM from "react-dom";
import "./VendorSucessPopup.css";
import Overlay from "../Overlay/Overlay.tsx";
import Button from "../Buttons/Button.tsx";
import {
    CloseCircle,
    LocationPin,
    Mail,
    PaymentStatus,
    Phone
} from "../../utilities/assets/shared.assets.ts";
import {getInitials, getNameColor} from "../../../core/utilities/constants/core.constant.ts";
import {findPrimaryAddress, findPrimaryContact} from "../../utilities/helpers/contactHelpers.ts";
import {STRINGS} from "../../../core/utilities/constants/strings.tsx";


type VendorSuccessPopupProps = {
    isActive: boolean;
    onClose: () => void;
    onGoHome: () => void;
    onAddNewVendor: () => void;
    viewProfileDetail: () => void;
    data?: any;
    title?: any;
    desc?: any;
};

const VendorSuccessPopup: React.FC<VendorSuccessPopupProps> = ({
                                                                       isActive,
                                                                       onClose,
                                                                       onGoHome,
                                                                       onAddNewVendor,
                                                                       viewProfileDetail,
                                                                       data,
                                                                       title,
                                                                       desc,
                                                                   }) => {
    const primaryContact = findPrimaryContact(data?.repeatableContactSection);
    const primaryAddress = findPrimaryAddress(data?.repeatablePrimaryAddressSection);

    return ReactDOM.createPortal(
        <Overlay isActive={isActive} dismisable={onClose}>
            <div
                className="customer-success-popup"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="customer-success-elipsis" />
                <div className="empty-layer"></div>
                <button className="customer-success-close" >
                    <img src={CloseCircle} alt="Close"/>
                </button>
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
                                 style={{backgroundColor: getNameColor(data?.legalName ?? '')}}>{getInitials(data?.legalName ?? '')}</div>

                            <div className="customer-details">
                                <h4 className="customer-name">{data?.legalName || ""}</h4>
                                <Button variant="tertiary" className="customer-link" onClick={viewProfileDetail}>
                                    {STRINGS.VIEW_PROFILE_DETAILS}
                                </Button>
                            </div>
                        </div>
                        <div className="customer-contact">
                            <div className="customer-contacts">
                                <p className="customer-contact-field">
                                    <img src={Phone} height={20}/> {primaryContact?.phoneNumber || ""}
                                </p>
                                <p className="customer-contact-field">
                                    <img src={Mail} height={20}/> {primaryContact?.emailAddress || ""}
                                </p>
                            </div>
                            <p className="customer-contact-field">
                                <img src={LocationPin} height={20}/> {primaryAddress?.addressName +  primaryAddress?.registeredAddress || ""}
                            </p>
                        </div>
                    </div>
                </div>
                <div className="customer-success-action">
                    <Button variant="tertiary" onClick={onGoHome}>
                        {STRINGS.GO_TO_HOME}
                    </Button>
                    <Button variant="primary" onClick={onAddNewVendor}>
                        {STRINGS.ADD_NEW_VENDOR}
                    </Button>
                </div>
            </div>
        </Overlay>,
        document.body
    );
};

export default VendorSuccessPopup;