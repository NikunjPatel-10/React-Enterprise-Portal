import  { useState } from 'react';
import './DesignationChangedCard.css';
import { AddSquareDefault, PROFILE } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardFooter from '../../ActivityCardFooter/ActivityCardFooter';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../../../core/utilities/constants/routes';
import ChangesSummaryCard from '../../PopUpDetails/ChangesSummaryCard/ChangesSummaryCard';
import DesignationCardFooter from '../../DesignationCardFooter/DesignationCardFooter';

const DesignationChangedCard = ({ activity }: any) => {
     const [isPopoverOpen, setIsPopoverOpen] = useState(false);
     const navigate = useNavigate();
    const navigateToViewProfileDetail = async () => {
        navigate(`${ROUTES.DEPARTMENT_SETUP}?&designationId=${activity.resourceId}`);
    };

    return (
        <div className="activities-item-container">
            <div className="activities-item-icon">
                <span>
                    <img src={ AddSquareDefault } alt="Add" />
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
                    <DesignationCardFooter activity={activity} onClickTo={navigateToViewProfileDetail} />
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

export default DesignationChangedCard;


