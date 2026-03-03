import React, { useState } from 'react';
import './UnitImportantChangedCard.css';
import { AddSquareDefault, PencilOutline, DeleteOutline, Phone, Mail } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../../../core/utilities/constants/routes';
import { TabName } from '../../../../../core/utilities/enums/core.enum';
import UnitCardFooter from '../../ActivityCardFooter/UnitCardFooter/UnitCardFooter';

const UnitImportantChangedCard = ({ activity }: any) => {
     const navigate = useNavigate();
    const navigateToViewProfileDetail = async () => {
        navigate(`${ROUTES.CREATE_CATEGORY}?mainTab=${TabName.DASHBOARD}&approvedId=${activity.resourceId}`);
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
                                Unit importance changed to {activity.resourceInfoForCard.isImportant}
                            </span>
                        )}
                    </div>
                    <UnitCardFooter activity={activity} onClickTo={navigateToViewProfileDetail} />
                </div>
            </div>
         
        </div>
    );
};

export default UnitImportantChangedCard;
