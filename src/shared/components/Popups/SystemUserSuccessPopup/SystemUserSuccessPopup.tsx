import React, { useEffect } from "react";
import ReactDOM from "react-dom";
import "./SystemUserSuccessPopup.css";
import Overlay from "../../Overlay/Overlay";
import Button from "../../Buttons/Button";
import {
  PaymentStatus,
  Phone,
  Mail,
} from "../../../utilities/assets/shared.assets";
import {
  getInitials,
  getNameColor,
} from "../../../../core/utilities/constants/core.constant";
import { STRINGS } from "../../../../core/utilities/constants/strings";
import {useNavigate, useSearchParams} from "react-router-dom";
import { ROUTES } from "../../../../core/utilities/constants/routes";

type SystemUserSuccessPopupProps = {
  isActive: boolean;
  onAddSystemUser: () => void;
  onViewDetails: () => void;
  systemUserData: any;
};

const SystemUserSuccessPopup: React.FC<SystemUserSuccessPopupProps> = ({
  isActive,
  onAddSystemUser,
  onViewDetails,
  systemUserData,
}) => {

  const navigate = useNavigate();
  const  [searchParams] = useSearchParams();
  const tab = searchParams.get("mainTab");
  useEffect(() => {
    if (isActive) {
      const firstButton = document.querySelector(
        ".button.button-tertiary"
      ) as HTMLButtonElement;
      if (firstButton) {
        firstButton.focus();
      }
    }
  }, [isActive]);

  const handleKeyDown = (event: React.KeyboardEvent, callback: () => void) => {
    if (event.key === "Enter") {
      callback();
    }
  };

  const formatTime = (time: string) => {
    if (!time) return "";
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };


  return ReactDOM.createPortal(
    <Overlay
      isActive={isActive}
      dismisable={() => {}}
      escapeClickDisabled={true}
      onEnterClick={onViewDetails}
    >
      <div
        className="systemUser-success-popup"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="systemUser-success-title"
        aria-modal="true"
      >
        <div className="systemUser-success-elipsis" />

        <div className="systemUser-success-content">
          <div className="systemUser-success-header">
            <img src={PaymentStatus} height={100} />
            <div className="systemUser-success-right">
              <h3
                id="systemUser-success-title"
                className="systemUser-success-title"
              >
                {STRINGS.NEW_SYSTEM_USER_ADDED}
              </h3>
              <p className="systemUser-success-message">
                {STRINGS.NEW_SYSTEM_USER_ADDED_DESC}
              </p>
            </div>
          </div>
          <div className="systemUser-info">
            <div className="systemUser-header">
              <div
                className="systemUser-avatar"
                style={{
                  backgroundColor: getNameColor(
                    systemUserData?.firstName ?? ""
                  ),
                }}
              >
                {getInitials(systemUserData?.firstName ?? "")}
              </div>

              <div className="systemUser-details">
                <div>

              
                <h4 className="systemUser-name">
                  {systemUserData?.firstName || ""}
                </h4>
                <p className="systemUser-code">
                  {systemUserData?.firstName || ""}
                </p>
                  </div>
              </div>
            </div>
            <div className="systemUser-contact">
              <div className="systemUser-contacts">
                {systemUserData?.contactNumber && (
                  <p className="systemUser-contact-field">
                    
                    <p className="systemUser-contact-label">
                      {" "}
                      <img src={Phone} height={20} />
                      {systemUserData?.contactNumber || ""}
                    </p>
                  </p>
                )}
                {systemUserData?.email && (
                  <p className="systemUser-contact-field">
                    <p className="systemUser-contact-label">
                      {" "}
                      <img src={Mail} height={20} />
                      {systemUserData?.email || ""}
                    </p>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="systemUser-success-action">
          <Button
            variant="tertiary"
            onClick={() => {
              navigate(`${ROUTES.SYSTEM_USER_DASHBOARD}?mainTab=${tab}`, {
                replace: true,
              });
            }}
            onKeyDown={(e) => handleKeyDown(e, onViewDetails)}
          >
            {STRINGS.GO_TO_HOME}
          </Button>

          <Button
            variant="primary"
            onClick={onAddSystemUser}
            onKeyDown={(e) => handleKeyDown(e, onAddSystemUser)}
          >
            {STRINGS.ADD_NEW_SYSTEM_USER}
          </Button>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default SystemUserSuccessPopup;
