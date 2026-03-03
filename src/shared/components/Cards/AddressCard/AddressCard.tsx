import React from 'react';
import './AddressCard.css';
import { Delete, Home, Pencil } from '../../../utilities/assets/shared.assets';

interface AddressCardProps {
  title: string;
  address: string;
  country: string;
  pincode: string;
  onEdit?: any;
  onDelete?: () => void;
  addressSectionFieldValues: { [key: string]: { field: any; value: string } };

}

const AddressCard: React.FC<AddressCardProps> = ({
  addressSectionFieldValues,
  title,
  address,
  country,
  pincode,
  onEdit,
  onDelete,
}) => {
  const handleEditClick = () => {
    // Call the parent's onEditClick function and pass the address data
    onEdit(addressSectionFieldValues)
  };


  return (
    <div className="address-card">
      <div className="address-left">
        <div className="home-icon">
          <img src={Home} alt="home" />
        </div>
        <div className="address-text">
          <div className="address-title">{addressSectionFieldValues?.addressName?.value || '-'}</div>
          <div className="address-details">
            <span>{addressSectionFieldValues?.registeredAddress?.value || '-'}</span>
            <span className="divider" />
            <span>{addressSectionFieldValues?.country?.value || '-'}</span>
            <span className="divider" />
            <span>{addressSectionFieldValues?.zidCode?.value || '-'}</span>
          </div>
        </div>
      </div>
      <div className="address-actions">
        <img
          src={Pencil}
          alt="edit"
          className="icon edit"
          onClick={handleEditClick}          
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

export default AddressCard;
