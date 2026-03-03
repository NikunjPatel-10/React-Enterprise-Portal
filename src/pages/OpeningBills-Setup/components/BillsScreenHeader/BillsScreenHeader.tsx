// ScreenHeader.tsx
import React from "react";
import styles from "./BillsScreenHeader.module.css";
import {
  getInitials,
  getNameColor,
} from "../../../../core/utilities/constants/core.constant";
import StatusTag from "../../../../shared/components/StatusTag/StatusTag";
import { Mail, Phone } from "../../../../shared/utilities/assets/shared.assets";
import Button from "../../../../shared/components/Buttons/Button";

interface ScreenHeaderProps {
  screenName: string;
  itemName?: string;
  GST?: string;
  panNumber?: string;
  contact?: string;
  email?: string;
  code?: string;
  status?: string;
  onEdit?: () => void;
  editButtonText?: string;
  disabled?: boolean;
  hasUnsavedChanges?: boolean;
}

const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  screenName,
  itemName,
  GST,
  panNumber,
  contact,
  email,
  code,
  status,
  onEdit,
  editButtonText = "Edit Details",
  disabled,
  hasUnsavedChanges = false,
}) => {
  return (
    <div className={styles.screenHeader}>
      <div className={styles.headerContent}>
        <div className={styles.headerWrapper}>
          <div
            className={styles.avatar}
            style={{ backgroundColor: getNameColor(screenName ?? "") }}
          >
            {getInitials(screenName ?? "")}
          </div>
          <div className={styles.headerInfo}>
            <h1 className={styles.screenName}>
              {screenName}{" "}
              {status && (
                <span className={styles.statusInfo}>
                  <StatusTag status={status} />
                </span>
              )}
            </h1>
            {itemName && (
              <div className={styles.itemInfo}>
                <span className={styles.itemName}>{itemName}</span>
                {code && <span className={styles.itemName}>({code})</span>}
                {GST && (
                  <>
                    <span className="divider"></span>
                    <span className={styles.itemName}>
                      <span className={styles.itemCode}>GST IN : </span>
                      {GST}
                    </span>{" "}
                  </>
                )}
                {panNumber && (
                  <>
                    {" "}
                    <span className="divider"></span>
                    <span className={styles.itemName}>
                      <span className={styles.itemCode}>PAN : </span>
                      {panNumber}
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {!onEdit && (
          <div className="">
            {GST && (
              <span className={styles.itemName}>
                <span className={styles.itemCode}>GST Number : </span>
                {GST}
              </span>
            )}
            {panNumber && (
              <div className={styles.itemInfo}>
                <span className={styles.itemName}>
                  <span className={styles.itemCode}>PAN Number : </span>
                  {panNumber}
                </span>
              </div>
            )}
            {contact && (
              <span className={styles.contactInfo}>
                <span className={styles.itemCode}>
                  <img src={Phone} alt="Phone" />
                </span>
                {contact}
              </span>
            )}
            {email && (
              <span className={styles.contactInfo}>
                <span className={styles.itemCode}>
                  <img src={Mail} alt="Email" />
                </span>
                {email}
              </span>
            )}
          </div>
        )}

        {onEdit && (
          <div className={styles.editButtonWrapper}>

            {hasUnsavedChanges && (
              <span
                className={`${styles.unsavedBadge} ${
                  hasUnsavedChanges ? styles.pulse : ""
                }`}
              >
                Unsaved Changes
              </span>
            )}

            <Button disabled={disabled} onClick={onEdit}>
              {editButtonText}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScreenHeader;
