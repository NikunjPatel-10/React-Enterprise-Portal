import './CustomerOwnerShipChangedCard.css';
import { AddSquareDefault, PencilOutline, DeleteOutline, Phone, Mail, PROFILE } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardFooter from '../../ActivityCardFooter/ActivityCardFooter';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import { useState } from 'react';
import ChangesSummaryCard from '../../PopUpDetails/ChangesSummaryCard/ChangesSummaryCard';
import {useNavigate} from "react-router-dom";
import {ROUTES} from "../../../../../core/utilities/constants/routes.tsx";
import {TabName} from "../../../../../core/utilities/enums/core.enum.ts";


interface CustomerOwnerShipChangedCardProps {
    activity: any
}

const CustomerOwnerShipChangedCard = ({ activity }: CustomerOwnerShipChangedCardProps) => {
 const [isPopoverOpen, setIsPopoverOpen] = useState(false);
    const navigate = useNavigate();
    const navigateToViewProfileDetail = async () => {
        navigate(`${ROUTES.CUSTOMER_DETAILS_FORM}?mainTab=${TabName.CUSTOMER_LIST}&approvedId=${activity.resourceId}`);
    };
    return (
        <div className="activities-item-container">
          <div className="activities-item-icon">
            <span>
              <img src={PencilOutline} />
            </span>
          </div>
          <div className="activities-item">
            <div className="activities-content">
              <ActivityCardHeader activity={activity} />
    
              <div className="activities-description">
                {"See updated details here"}
                <button className="activities-view" onClick={() => setIsPopoverOpen(true)}>
                  View Details
                </button>
              </div>
                <ActivityCardFooter activity={activity} onClickTo={navigateToViewProfileDetail}/>
            </div>
          </div>
          <ChangesSummaryCard
            isActive={isPopoverOpen}
            activity={activity}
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
        </div>
      );
};

export default CustomerOwnerShipChangedCard;
