import React, { useState } from 'react';
import './SystemUserActiveStatusChangedCard.css';
import { AddSquareDefault, PencilOutline, DeleteOutline, Phone, Mail } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardFooter from '../../ActivityCardFooter/ActivityCardFooter';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import ChangesSummaryCard from '../../PopUpDetails/ChangesSummaryCard/ChangesSummaryCard';


const SystemUserActiveStatusChangedCard = ({ activity }: any) => {
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);
   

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
                                System user active status changed to {activity.resourceInfoForCard.activeStatus}
                            </span>
                        )}
                    </div>
                    <ActivityCardFooter activity={activity}  />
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

export default SystemUserActiveStatusChangedCard;
