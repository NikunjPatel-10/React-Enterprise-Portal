import React, { useState } from 'react';
import './LedgerOpeningBalanceChangedCard.css';
import { AddSquareDefault, PencilOutline, DeleteOutline, Phone, Mail } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../../../core/utilities/constants/routes';
import { TabName } from '../../../../../core/utilities/enums/core.enum';
import ChangesSummaryCard from '../../PopUpDetails/ChangesSummaryCard/ChangesSummaryCard';
import LedgerCardFooter from '../../ActivityCardFooter/LedgerCardFooter/LedgerCardFooter';

const LedgerOpeningBalanceChangedCard = ({ activity }: any) => {
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);
     const navigate = useNavigate();
    const navigateToViewProfileDetail = async () => {
        navigate(`${ROUTES.OPENING_BALANCE_SETUP}?accountName=${activity.resourceInfoForCard.accountName}`);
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
                    <LedgerCardFooter activity={activity} onClickTo={navigateToViewProfileDetail} />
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

export default LedgerOpeningBalanceChangedCard;
