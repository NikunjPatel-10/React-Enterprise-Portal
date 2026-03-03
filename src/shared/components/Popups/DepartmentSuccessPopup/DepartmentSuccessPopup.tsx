import React, { useEffect } from "react";
import ReactDOM from "react-dom";
import "./DepartmentSuccessPopup.css";
import {
  CloseCircle,
  Mail,
  Phone,
  PaymentStatus,
  PROFILE,
  Profile,
  GrayProfile,
} from "../../../../shared/utilities/assets/shared.assets";
import { useNavigate } from "react-router-dom";
import {
  getInitials,
  getNameColor,
} from "../../../../core/utilities/constants/core.constant";
import Button from "../../Buttons/Button";
import Overlay from "../../Overlay/Overlay";
import { STRINGS } from "../../../../core/utilities/constants/strings";
type DepartmentSuccessPopupProps = {
  isActive: boolean;
  onClose: () => void;
  onAddDepartment: () => void;
  departmentData: {
    code: string;
    title: string;
    contactEmail?: string;
    contactPersonName?: string;
    contactPhone?: string;
    id?: string;
    parentDepartmentId?: string;
    rolesResponsibilities?: string;
    workingFromTime?: string;
    workingToTime?: string;
  };
};

const DepartmentSuccessPopup: React.FC<DepartmentSuccessPopupProps> = ({
  isActive,
  onClose,
  onAddDepartment,
  departmentData,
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
    onAddDepartment();
    navigate("/department-setup/create-department");
    onClose();
  };

  const handleKeyDown = (event: React.KeyboardEvent, callback: () => void) => {
    if (event.key === "Enter") {
      callback();
    }
  };


  return ReactDOM.createPortal(
    <Overlay isActive={isActive} dismisable={() => {}} escapeClickDisabled={true} onEnterClick={handleViewDetails}   >
      <div
        className="department-success-popup"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="department-success-title"
        aria-modal="true"
      >
        <div className="department-success-elipsis" />

        <div className="department-success-content">
          <div className="department-success-header">
            <img src={PaymentStatus} height={100} />
            <div className="department-success-right">
              <h3
                id="department-success-title"
                className="department-success-title"
              >
                {STRINGS.DEPARTMENT_ADDED_MSG}
              </h3>
              <p className="department-success-message">
                {STRINGS.DEPARTMENT_ADDED_MSG_DESC}
              </p>
            </div>
          </div>
          <div className="department-info">
            <div className="department-header">
             { departmentData?.title && <div
                className="department-avatar"
                style={{
                  backgroundColor: getNameColor(departmentData?.title ?? ""),
                }}
              >
                {getInitials(departmentData?.title ?? "")}
              </div>}

              <div className="department-details">
                <h4 className="department-name">
                  {departmentData?.title || ""}
                </h4>
                <p className="department-code">{departmentData?.code || ""}</p>
              </div>
            </div>
            <div className="department-contact">
              <div className="department-contacts">
                {departmentData?.contactPersonName && (
                  <p className="department-contact-field">
                    <img src={GrayProfile} height={20} />{" "}
                    {departmentData?.contactPersonName || ""}
                  </p>
                )}
                {departmentData?.contactPhone && (
                  <p className="department-contact-field">
                    <img src={Phone} height={20} />{" "}
                    {departmentData?.contactPhone || ""}
                  </p>
                )}
                {departmentData?.contactEmail && (
                  <p className="department-contact-field">
                    <img src={Mail} height={20} />{" "}
                    {departmentData?.contactEmail || ""}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="department-success-action">
          <Button
            variant="tertiary"
            onClick={handleViewDetails}
            onKeyDown={(e) => handleKeyDown(e, handleViewDetails)}
          >
            {STRINGS.VIEW_DEPARTMENT_DETAILS}
          </Button>
          <Button
            variant="primary"
            onClick={handleClose}
            onKeyDown={(e) => handleKeyDown(e, handleClose)}
          >
            {STRINGS.ADD_NEW_DEPARTMENT}
          </Button>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default DepartmentSuccessPopup;
