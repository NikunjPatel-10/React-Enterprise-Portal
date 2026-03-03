
import { useState } from "react";
import { AddSquareDefault,  DeleteOutline, Document, Mail, PencilOutline, Phone, PROFILE } from "../../../../shared/utilities/assets/shared.assets";

import "./Activities.css"
import ChangesSummaryCard from "../PopUpDetails/ChangesSummaryCard/ChangesSummaryCard";
import Tooltip from "../../../../shared/components/Tooltip/Tooltip";
import DocumentView from "../PopUpDetails/DocumentViewPopup/DocumentViewPopup";

interface Activity {
  type: string;
  user: string;
  action: string;
  tag: string;
  email?:string;
  phone?:string;
 document?: {
  name?: string;
  description?: string;
 }
  description?: string;
  footer: {
    user: string;
    id: string;
  };
  time: {
    gst: string;
    date: string;
  };
}
const ActivityItem: React.FC<{ activity: Activity }> = ({ activity }) => {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isDocumentOpen, setIsDocumentOpen] = useState(false);
  return (

    <div className="activities-item-container">
    <div className="activities-item-icon">
    <span>
             <img src={ activity.type === "add" ? AddSquareDefault : activity.type === "edit" ? PencilOutline : activity.type === "delete" ? DeleteOutline : AddSquareDefault } alt="Add"/>
          </span>
    </div>
          <div className="activities-item">
      <div className="activities-content">
        <div className="activities-header">
          <div>
          <span className="activities-user">{activity.user}</span>
          <span className="activities-action">{activity.action}</span>
          </div>
          <span className="activities-tag">{activity.tag}</span>
        </div>
       {activity.document && <div className="activities-document">
        <span className="activities-document-name">{activity.document.name}
          <button className="document-icon" onClick={() => setIsDocumentOpen(true)}>
            <img width={24} height={24}  src={Document} />
          </button>
        </span>
        <span className="activities-document-description">{activity.document.description}</span>
        </div>}
       {activity.description && <div className="activities-description">
          {activity.description && activity.description}
          <button className="activities-view" onClick={() => setIsPopoverOpen(true)}>
            View Details
          </button>
        </div>}
       
        <div className="activities-footer">
          <div>
          <span className="activities-footer-user">{activity.footer.user}</span>
          <span className="activities-id">{activity.footer.id}</span>
          </div>
         <div className="activities-icons">

          <button>
            <Tooltip content={activity.phone} position="bottom-left">
            <img src={Phone} alt="phone" />
            </Tooltip>
            
          </button>
          <button>
            <Tooltip content={activity.email} position="bottom-left">

            <img src={Mail} alt="mail" />
            </Tooltip>
          </button>
          </div>
        </div>

        <div className="activities-meta">
          <span className="activities-gst">{activity.time.gst}</span>
         
        
          <span className="activities-date">{activity.time.date}</span>
        </div>
      </div>
    </div>
    <ChangesSummaryCard
  isActive={isPopoverOpen}
  onClose={() => setIsPopoverOpen(false)}
  author={{
    name: 'Anthony Fernandes',
    id: 'C101',
    imageUrl: PROFILE
  }}
  timestamp="10:39:20 AM"
  daysAgoLabel="7 days ago"
  changes={[
    { fieldName: 'City Name', oldValue: 'Mumbai', newValue: 'Pune' },
    { fieldName: 'Address-Line', oldValue: '123 Main Street', newValue: '125 Local Street' }
  ]}
/>

<DocumentView
        isActive={isDocumentOpen}
        onClose={() => setIsDocumentOpen(false)}
        fileName="File_Name.pdf"
        // Optional: You can pass a PDF viewer component or embed here
        // fileContent={<embed src="path/to/your/file.pdf" type="application/pdf" width="100%" height="100%" />}
      />
    </div>
    
  );
};

export default ActivityItem;
