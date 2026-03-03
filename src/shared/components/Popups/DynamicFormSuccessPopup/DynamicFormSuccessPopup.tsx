import React from "react";
import ReactDOM from "react-dom";
import Overlay from "../../Overlay/Overlay";
import Button from "../../Buttons/Button";
import {
  LocationPin,
  Mail,
  Phone,
} from "../../../utilities/assets/shared.assets";
import {
  getInitials,
  getNameColor,
} from "../../../../core/utilities/constants/core.constant";
import {
  findPrimaryAddress,
  findPrimaryContact,
} from "../../../utilities/helpers/contactHelpers";
import "./DynamicFormSuccessPopup.css";
import { STRINGS } from "../../../../core/utilities/constants/strings";
import { EntityType } from "../../../../core/utilities/enums/core.enum";

type SuccessPopupProps = {
  isActive: boolean;
  onClose: () => void;
  onGoHome: () => void;
  onAddNew: () => void;
  viewProfileDetail: () => void;

  data?: any;
  title?: string;
  desc?: string;
  addNewLabel?: string;
  dataMode: "customer" | "branch" | "vendor" | "employee";
};

  // Derive values based on dataMode
let name: string | undefined;
let nickName: string | undefined;
let phone: string | undefined;
let email: string | undefined;
let address: string | undefined;


const DynamicFormSuccessPopup: React.FC<SuccessPopupProps> = ({
  isActive,
  onClose,
  onGoHome,
  onAddNew,
  viewProfileDetail,
  data,
  title,
  desc,
  addNewLabel = "Add New",
  dataMode,
}) => {
  // Extract contact & address depending on mode
  const primaryContact =
    dataMode === EntityType.CUSTOMER_ENTITY_TYPE || dataMode === EntityType.VENDOR_ENTITY_TYPE || dataMode === EntityType.EMPLOYEE_ENTITY_TYPE
      ? findPrimaryContact(data?.repeatableContactSection)
      : {
          contactPersonName: data?.contactPersonName,
          phoneNumber: data?.phoneNumber,
          emailAddress: data?.emailAddress,
        };
  const primaryAddress =
      dataMode === EntityType.CUSTOMER_ENTITY_TYPE || dataMode === EntityType.VENDOR_ENTITY_TYPE || dataMode === EntityType.EMPLOYEE_ENTITY_TYPE
      ? findPrimaryAddress(data?.repeatablePrimaryAddressSection)
      : {
          registeredAddress: data?.registeredAddress,
          addressName: data?.addressName,
        };
;

if (dataMode === EntityType.EMPLOYEE_ENTITY_TYPE) {
  name = data?.employeeName; 
  nickName = data?.nickName;
  phone = primaryContact?.phoneNumber;
  email = primaryContact?.emailAddress;
  address =
    primaryAddress?.registeredAddress || primaryAddress?.addressName
      ? `${primaryAddress?.addressName ?? ""} ,${primaryAddress?.registeredAddress ?? ""}`.trim()
      : undefined;
} else if (dataMode === EntityType.VENDOR_ENTITY_TYPE) {
  name = data?.legalName;
  nickName = data?.nickName;
  phone = primaryContact?.phoneNumber;
  email = primaryContact?.emailAddress;
  console.log("primaryContact", primaryAddress)
  address =
    primaryAddress?.registeredAddress || primaryAddress?.addressName
      ? `${primaryAddress?.addressName ?? ""}, ${primaryAddress?.registeredAddress ?? ""}`.trim()
      : undefined;
} else if (dataMode === EntityType.BRANCH_ENTITY_TYPE) {
  name = data?.branchTitle;
  nickName = data?.contactPersonName; // show contact person separately
  phone = data?.phoneNumber ?? primaryContact?.phoneNumber;
  email = data?.emailAddress ?? primaryContact?.emailAddress;
  address =
    data?.registeredAddress || primaryAddress?.registeredAddress
      ? `${data?.addressName ?? ""} ${data?.registeredAddress ?? primaryAddress?.registeredAddress ?? ""}`.trim()
      : undefined;
} else {
  // Default: customer
  name = data?.legalName;
  nickName = data?.nickName;
  phone = primaryContact?.phoneNumber;
  email = primaryContact?.emailAddress;
  address =
    primaryAddress?.registeredAddress || primaryAddress?.addressName
      ? `${primaryAddress?.addressName ?? ""}, ${primaryAddress?.registeredAddress ?? ""}`.trim()
      : undefined;
}
;

  return ReactDOM.createPortal(
    <Overlay isActive={isActive}
    
      onEnterClick={onGoHome}>
      <div
        className="dynamic-form-success-popup"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dynamic-form-success-elipsis"  />
        <div className="empty-layer"></div>
     

        {/* Header */}
        <div className="dynamic-form-success-content">
          <div className="dynamic-form-success-header">
            <div className="dynamic-form-success-right">
              <h3 className="dynamic-form-success-title">
                {title || "Added Successfully"}
              </h3>
              {desc && <p className="dynamic-form-success-message">{desc}</p>}
            </div>
          </div>

          {/* Contact details */}
            <div className="dynamic-form-info">
              <div className="dynamic-form-header">
                {name && (
                  <div
                    className="dynamic-form-avatar"
                    style={{ backgroundColor: getNameColor(name) }}
                  >
                    {getInitials(name)}
                  </div>
                )}

                { (
                  <div className="dynamic-form-details">
                    <div>
                      {name && (
                          <h4 className="dynamic-form-name" title={name}>
                            {name}
                          </h4>
                      )}
                      {nickName && (
                          <h4 className="dynamic-form-nickName" title={nickName}>
                            {nickName}
                          </h4>
                      )}
                    </div>

                    <Button
                      variant="tertiary"
                      className="dynamic-form-link"
                      onClick={viewProfileDetail}
                    >
                      {STRINGS.VIEW_PROFILE_DETAILS}
                    </Button>
                  </div>
                )}
              </div>

              <div className="dynamic-form-contact">
                <div className="dynamic-form-contacts">
                  {phone && (
                    <p className="dynamic-form-contact-field">
                      <img src={Phone} height={20} /> {phone}
                    </p>
                  )}
                  {email && (
                    <p className="dynamic-form-contact-field">
                      <img src={Mail} height={20} /> {email}
                    </p>
                  )}
                </div>
                {address && (
                  <p className="dynamic-form-contact-field">
                    <img src={LocationPin} height={20} /> {address}
                  </p>
                )}
              </div>
            </div>
        
        </div>

        {/* Actions */}
        <div className="dynamic-form-success-action">
          <Button variant="tertiary" onClick={onGoHome}>
            {STRINGS.GO_TO_HOME}
          </Button>
          <Button variant="primary" onClick={onAddNew}>
            {addNewLabel}
          </Button>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default DynamicFormSuccessPopup;
