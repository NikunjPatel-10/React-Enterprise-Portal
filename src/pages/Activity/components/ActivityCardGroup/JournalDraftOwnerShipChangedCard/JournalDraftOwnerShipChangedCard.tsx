import './JournalDraftOwnerShipChangedCard.css';
import { AddSquareDefault, PencilOutline, DeleteOutline, Phone, Mail, PROFILE } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import { useState } from 'react';
import ChangesSummaryCard from '../../PopUpDetails/ChangesSummaryCard/ChangesSummaryCard';
import { useNavigate } from 'react-router-dom';
import { TabName } from '../../../../../core/utilities/enums/core.enum';
import { ROUTES } from '../../../../../core/utilities/constants/routes';
import JournalCardFooter from '../../ActivityCardFooter/JournalCardFooter/JournalCardFooter';


interface JournalDraftOwnerShipChangedCardProps {
    activity: any
}

const JournalDraftOwnerShipChangedCard = ({ activity }: JournalDraftOwnerShipChangedCardProps) => {
 const [isPopoverOpen, setIsPopoverOpen] = useState(false);

  const navigate = useNavigate();
    const navigateToViewProfileDetail = async () => {
        navigate(`${ROUTES.JV_FORM}?mainTab=${TabName.Jv_LIST}&approvedId=${activity.resourceId}`);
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
              <JournalCardFooter activity={activity} onClickTo={navigateToViewProfileDetail} />
            </div>
          </div>
          <ChangesSummaryCard
            isActive={isPopoverOpen}
            activity={activity}
            onClose={() => setIsPopoverOpen(false)}
          />
        </div>
      );
};

export default JournalDraftOwnerShipChangedCard;
