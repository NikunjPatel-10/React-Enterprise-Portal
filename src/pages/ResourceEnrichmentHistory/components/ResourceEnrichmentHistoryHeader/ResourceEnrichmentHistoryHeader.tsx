import React from "react";
import "./ResourceEnrichmentHistoryHeader";
import { Mail, Phone } from "../../../../shared/utilities/assets/shared.assets";
import {
  getInitials,
  getNameColor,
} from "../../../../core/utilities/constants/core.constant.ts";

interface NotesHeaderProps {
  name: string;
  code: string;
  gstNumber: string;
  panNumber: string;
  phone: string;
  email: string;

}

const ResourceEnrichmentHistoryHeader: React.FC<NotesHeaderProps> = ({
  name,
  code,
  gstNumber,
  panNumber,
  phone,
  email,
 
}) => {
  return (
    <div className="notes-header">
      <div className="notes-header-left">
        { (
          <div
            className="notes-header-avatar"
            style={{ backgroundColor: getNameColor(name ?? "") }}
          >
            {getInitials(name ?? "")}
          </div>
        )}
       
        <div className="notes-header-info">
          <div className="notes-header-name">{name ? name : "-"}</div>
          {gstNumber && (
            <div className="notes-header-gst">
              GST Number <span>{gstNumber ?? ""}</span>
            </div>
          )}
         
          {panNumber && (
            <div className="notes-header-gst">
              PAN Number <span>{panNumber ?? ""}</span>
            </div>
          )}
         
        </div>
      </div>

      <div className="notes-header-right">
        {phone && (
          <div className="notes-header-contact">
            <img src={Phone} alt="phone" />
            <span>{phone ?? ""}</span>
          </div>
        )}
        {email && (
          <div className="notes-header-contact">
            <img src={Mail} alt="email" />
            <span>{email ?? ""}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResourceEnrichmentHistoryHeader;
