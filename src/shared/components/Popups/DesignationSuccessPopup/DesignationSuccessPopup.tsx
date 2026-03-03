import React, { useEffect } from "react";
import ReactDOM from "react-dom";
import "./DesignationSuccessPopup.css";
import Overlay from "../../Overlay/Overlay";
import Button from "../../Buttons/Button";
import {
  PaymentStatus,
  GrayProfile,
} from "../../../utilities/assets/shared.assets";
import { useNavigate } from "react-router-dom";
import {
  getInitials,
  getNameColor,
} from "../../../../core/utilities/constants/core.constant";
import { STRINGS } from "../../../../core/utilities/constants/strings";

type DesignationSuccessPopupProps = {
  isActive: boolean;
  onClose: () => void;
  onAddDesignation: () => void;
  designationData: {
    code: string;
    name: string;
    id?: string;
    parentDepartmentId?: string;
    parentDesignationId?: string;
    reportingId?: string;
    rolesResponsibilities?: string;
    salaryCode?: string;
    workingFromTime?: string;
    workingToTime?: string;
  };
};

const DesignationSuccessPopup: React.FC<DesignationSuccessPopupProps> = ({
  isActive,
  onClose,
  onAddDesignation,
  designationData,
}) => {
  const navigate = useNavigate();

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

  const handleViewDetails = () => {
    navigate("/department-setup");
  };

  const handleClose = () => {
    onAddDesignation();
    navigate("/department-setup/create-designation");
    onClose();
  };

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
    <Overlay isActive={isActive} dismisable={() => {}} escapeClickDisabled={true} onEnterClick={handleViewDetails}>
      <div
        className="designation-success-popup"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="designation-success-title"
        aria-modal="true"
      >
        <div className="designation-success-elipsis" />

        <div className="designation-success-content">
          <div className="designation-success-header">
            <img src={PaymentStatus} height={100} />
            <div className="designation-success-right">
              <h3
                id="designation-success-title"
                className="designation-success-title"
              >
                {STRINGS.DESIGNATION_ADDED_MSG}
              </h3>
              <p className="designation-success-message">
                {STRINGS.DESIGNATION_ADDED_MSG_DESC}
              </p>
            </div>
          </div>
          <div className="designation-info">
            <div className="designation-header">
              <div
                className="designation-avatar"
                style={{
                  backgroundColor: getNameColor(designationData?.name ?? ""),
                }}
              >
                {getInitials(designationData?.name ?? "")}
              </div>

              <div className="designation-details">
                <h4 className="designation-name">
                  {designationData?.name || ""}
                </h4>
                <p className="designation-code">{designationData?.code || ""}</p>
              </div>
            </div>
            <div className="designation-contact">
              <div className="designation-contacts">
                {designationData?.salaryCode && (
                  <p className="designation-contact-field">
                    {/* <img src={DollarSign} height={20} />{" "} */}
                    <p className="designation-contact-label">Salary Code:</p>
                    {designationData?.salaryCode || ""}
                  </p>
                )}
                {designationData?.workingFromTime && designationData?.workingToTime && (
                  <p className="designation-contact-field">
                       <p className="designation-contact-label">Working Time:</p>
                    {formatTime(designationData?.workingFromTime)} - {formatTime(designationData?.workingToTime)}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="designation-success-action">
          <Button
            variant="tertiary"
            onClick={handleViewDetails}
            onKeyDown={(e) => handleKeyDown(e, handleViewDetails)}
          >
            {STRINGS.VIEW_DESIGNATION_DETAILS}
          </Button>
          <Button
            variant="primary"
            onClick={handleClose}
            onKeyDown={(e) => handleKeyDown(e, handleClose)}
          >
            {STRINGS.ADD_NEW_DESIGNATION}
          </Button>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default DesignationSuccessPopup;