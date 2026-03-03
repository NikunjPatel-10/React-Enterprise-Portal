import React from 'react';
import './BankDetailsCard.css';
import { Delete, Home, Pencil } from '../../../utilities/assets/shared.assets';

interface AddressCardProps {
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  micrNumber: string;
  onEdit?: () => void;
  onDelete?: () => void;
  bankDetailsSectionFieldValues:any
}

const BankDetailsCard: React.FC<AddressCardProps> = ({
  bankDetailsSectionFieldValues,
  bankName,
  accountNumber,
  ifscCode,
  micrNumber,
  onEdit,
  onDelete,
}) => {
  return (
    <div className="address-card">
      <div className="address-left">
        <div className="home-icon">
          <img src={Home} alt="home" />
        </div>
        <div className="address-text">
          <div className="address-title">{bankDetailsSectionFieldValues.bankName.value || '-'}</div>
          <div className="address-details">
            <span>{bankDetailsSectionFieldValues.accountNumber.value || '-'}</span>
            <span className="divider" />
            <span>{bankDetailsSectionFieldValues.ifscCode.value || '-'}</span>
            <span className="divider" />
            <span>{bankDetailsSectionFieldValues.micrNumber.value || '-'}</span>
          </div>
        </div>
      </div>
      <div className="address-actions">
        <img
          src={Pencil}
          alt="edit"
          className="icon edit"
          onClick={onEdit}
          style={{ cursor: 'pointer' }}
        />
        <img
          src={Delete}
          alt="delete"
          className="icon delete"
          onClick={onDelete}
          style={{ cursor: 'pointer' }}
        />
      </div>
    </div>
  );
};

export default BankDetailsCard;
