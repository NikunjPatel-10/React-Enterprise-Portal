import './EmployeeOwnerShipChangedCard.css';
import { AddSquareDefault, PencilOutline, DeleteOutline, Phone, Mail, PROFILE } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardFooter from '../../ActivityCardFooter/ActivityCardFooter';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import { useState } from 'react';
import ChangesSummaryCard from '../../PopUpDetails/ChangesSummaryCard/ChangesSummaryCard';
import { useNavigate } from 'react-router-dom';
import { TabName } from '../../../../../core/utilities/enums/core.enum';
import { ROUTES } from '../../../../../core/utilities/constants/routes';
import EmployeeCardFooter from '../../ActivityCardFooter/EmployeeCardFooter/EmployeeCardFooter';


interface EmployeeOwnerShipChangedCardProps {
    activity: any
}

const EmployeeOwnerShipChangedCard = ({ activity }: EmployeeOwnerShipChangedCardProps) => {
 const [isPopoverOpen, setIsPopoverOpen] = useState(false);

  const navigate = useNavigate();
    const navigateToViewProfileDetail = async () => {
        navigate(`${ROUTES.EMPLOYEE_DETAILS_FORM}?mainTab=${TabName.EMPLOYEE_LIST}&approvedId=${activity.resourceId}`);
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
              <EmployeeCardFooter activity={activity} onClickTo={navigateToViewProfileDetail} />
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

export default EmployeeOwnerShipChangedCard;
