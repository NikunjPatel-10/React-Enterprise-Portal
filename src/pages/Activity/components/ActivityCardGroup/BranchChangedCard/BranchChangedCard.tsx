import React, { useState } from 'react';
import './BranchChangedCard.css';
import { PencilOutline, PROFILE } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardFooter from '../../ActivityCardFooter/ActivityCardFooter';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../../../core/utilities/constants/routes';
import { TabName } from '../../../../../core/utilities/enums/core.enum';
import ChangesSummaryCard from '../../PopUpDetails/ChangesSummaryCard/ChangesSummaryCard';

const BranchChangedCard = ({ activity }: any) => {
    const navigate = useNavigate();
 const [isPopoverOpen, setIsPopoverOpen] = useState(false);
    const navigateToViewProfileDetail = async () => {
        navigate(`${ROUTES.BRANCH_DETAILS_FORM}?mainTab=${TabName.BRANCH_LIST}&draftId=${activity.resourceId}`);
    };

    return (
        <div className="activities-item-container">
            <div className="activities-item-icon">
                <span>
                    <img src={PencilOutline} alt="Add" />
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
                    <ActivityCardFooter activity={activity} onClickTo={navigateToViewProfileDetail} />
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

export default BranchChangedCard;
