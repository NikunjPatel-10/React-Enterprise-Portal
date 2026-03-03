import React from "react";
import "./NotesHeader.css";
import { Mail, Phone } from "../../../../shared/utilities/assets/shared.assets";
import {
  getInitials,
  getNameColor,
} from "../../../../core/utilities/constants/core.constant.ts";

interface NotesHeaderProps {
  avatar?: string;
  name: string;
  code: string;
  gstNumber: string;
  panNumber: string;
  phone: string;
  email: string;
  bookName: string;
  openBalance: string;
  openBalanceType: string;
  invoiceNumber: string;
  invoiceDate: string;
  invoiceAmount: string;
}

const NotesHeader: React.FC<NotesHeaderProps> = ({
  name,
  code,
  gstNumber,
  panNumber,
  phone,
  email,
  bookName,
  openBalance,
  openBalanceType,
  invoiceNumber,
  invoiceDate,
  invoiceAmount,
}) => {
  return (
    <div className="notes-header">
      <div className="notes-header-left">
        {name && (
          <div
            className="notes-header-avatar"
            style={{ backgroundColor: getNameColor(name ?? "") }}
          >
            {getInitials(name ?? "")}
          </div>
        )}
        {bookName && (
          <div
            className="notes-header-avatar"
            style={{ backgroundColor: getNameColor(bookName ?? "") }}
          >
            {getInitials(bookName ?? "")}
          </div>
        )}
        <div className="notes-header-info">
          <div className="notes-header-name">{name === ""?bookName ?? "-": name ?? "-"}</div>
          {gstNumber && (
            <div className="notes-header-gst">
                GST Number <span>{gstNumber === "" ? "-" : gstNumber}</span>
            </div>
          )}
          {code && (
            <div className="notes-header-gst">
              Product Code:<span>{code}</span>
            </div>
          )}
          {openBalance && (
            <div className="notes-header-gst">
              <span>{openBalance}</span>
            </div>
          )}
          {panNumber && (<div className="notes-header-gst">
            PAN Number <span>{panNumber === "" ? "-" : panNumber}</span>
          </div>)}
          {openBalanceType && (
            <div className="notes-header-gst">
              <span>{openBalanceType}</span>
            </div>
          )}
        </div>
      </div>

      <div className="notes-header-right">
        {phone && (
          <div className="notes-header-contact">
            <img src={Phone} alt="phone" />
            <span>{phone}</span>
          </div>
        )}
        {email && (
          <div className="notes-header-contact">
            <img src={Mail} alt="email" />
            <span>{email}</span>
          </div>
        )}
         {invoiceNumber && (
              <div className="notes-header-invoice">
                Invoice No: <span>{invoiceNumber}</span>
              </div>
            )}

            {invoiceDate && (
              <div className="notes-header-invoice">
                Invoice Date: <span>{invoiceDate}</span>
              </div>
            )}

            {invoiceAmount && (
              <div className="notes-header-invoice">
                Invoice Amount: <span>{invoiceAmount}</span>
              </div>
            )}


      </div>
    </div>
  );
};

export default NotesHeader;
