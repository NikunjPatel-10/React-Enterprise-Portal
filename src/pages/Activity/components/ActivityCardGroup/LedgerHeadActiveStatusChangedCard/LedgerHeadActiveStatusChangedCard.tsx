import React, { useState } from 'react';
import './LedgerHeadActiveStatusChangedCard.css';
import { AddSquareDefault, PencilOutline, DeleteOutline, Phone, Mail } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../../../core/utilities/constants/routes';
import { TabName } from '../../../../../core/utilities/enums/core.enum';
import LedgerHeadCardFooter from '../../ActivityCardFooter/LedgerHeadCardFooter/LedgerHeadCardFooter';

const LedgerHeadActiveStatusChangedCard = ({ activity }: any) => {
     const navigate = useNavigate();
    const navigateToViewProfileDetail = async () => {
        navigate(`${ROUTES.LEDGER_HEAD_SETUP}?mainTab=${TabName.DASHBOARD}&ledgerHeadId=${activity.resourceId}`);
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
                 
                    <LedgerHeadCardFooter activity={activity} onClickTo={navigateToViewProfileDetail} />
                </div>
            </div>
       
        </div>
    );
};

export default LedgerHeadActiveStatusChangedCard;
