// ScreenHeader.tsx
import React from "react";
import styles from "./ScreenHeader.module.css";
import Button from "../Buttons/Button";
import StatusTag from "../StatusTag/StatusTag";
import { Mail, Phone } from "../../utilities/assets/shared.assets";
import { getInitials, getNameColor } from "../../../core/utilities/constants/core.constant";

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
  hasUnsavedChanges?: boolean;   // ← NEW PROP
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
  hasUnsavedChanges = false,   // ← Default false
}) => {
  return (
    <div className={styles.screenHeader}>
      <div className={styles.headerContent}>
        <div className={styles.headerWrapper}>
          <div
            className={styles.avatar}
            style={{ backgroundColor: getNameColor(itemName ?? "") }}
          >
            {getInitials(itemName ?? "")}
          </div>
          <div className={styles.headerInfo}>
            <h1 className={styles.screenName}>
              {itemName}{" "}
              {status && (
                <span className={styles.statusInfo}>
                  <StatusTag status={status} />
                </span>
              )}
            </h1>
           
              <div className={styles.itemInfo}>
                {code && <span className={styles.itemName}>({code})</span>}
              </div>
            {onEdit && GST && (
              <div className={styles.itemInfo}>
                <span className={styles.itemName}>
                  <span className={styles.itemCode}>GST Number : </span>
                  {GST}
                </span>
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
            {/* ← UNSAVED CHANGES BADGE */}
            {hasUnsavedChanges && (
              <span className={`${styles.unsavedBadge} ${hasUnsavedChanges ? styles.pulse : ''}`}>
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