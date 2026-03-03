import React, { useState } from 'react';
import './SystemUserImportanceChangedCard.css';
import { AddSquareDefault, PencilOutline, DeleteOutline, Phone, Mail } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardFooter from '../../ActivityCardFooter/ActivityCardFooter';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import ChangesSummaryCard from '../../PopUpDetails/ChangesSummaryCard/ChangesSummaryCard';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../../../core/utilities/constants/routes';
import { TabName } from '../../../../../core/utilities/enums/core.enum';

const SystemUserImportanceChangedCard = ({ activity }: any) => {
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);
    const navigate = useNavigate();
    const navigateToViewProfileDetail = async () => {
        navigate(`${ROUTES.SYSTEM_USER_DETAILS}?mainTab=${TabName.DASHBOARD}&systemUserId=${activity.resourceInfoForCard.resourceId}`);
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
                        {activity?.resourceInfoForCard?.isImportant && (
                            <span >
                                System user importance changed to {activity.resourceInfoForCard.isImportant}
                            </span>
                        )}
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

export default SystemUserImportanceChangedCard;
