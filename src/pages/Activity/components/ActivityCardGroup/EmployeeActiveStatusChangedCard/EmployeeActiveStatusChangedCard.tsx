import React from 'react';
import './EmployeeActiveStatusChangedCard.css';
import Tooltip from '../../../../../shared/components/Tooltip/Tooltip';
import { AddSquareDefault, PencilOutline, DeleteOutline, Phone, Mail } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import { useNavigate } from "react-router-dom";
import { ROUTES } from "../../../../../core/utilities/constants/routes.tsx";
import { TabName } from "../../../../../core/utilities/enums/core.enum.ts";
import EmployeeCardFooter from '../../ActivityCardFooter/EmployeeCardFooter/EmployeeCardFooter.tsx';


interface EmployeeActiveStatusChangedCardProps {
    activity: any
}

const EmployeeActiveStatusChangedCard = ({ activity }: EmployeeActiveStatusChangedCardProps) => {

    const navigate = useNavigate();
    const navigateToViewProfileDetail = async () => {
        navigate(`${ROUTES.EMPLOYEE_DETAILS_FORM}?mainTab=${TabName.EMPLOYEE_LIST}&approvedId=${activity.resourceId}`);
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
                        {activity?.resourceInfoForCard?.activeStatus && (
                            <span >
                                Employee  active status changed to {activity.resourceInfoForCard.activeStatus}
                            </span>
                        )}

                    </div>
                    <EmployeeCardFooter activity={activity} onClickTo={navigateToViewProfileDetail} />
                </div>
            </div>
        </div>
    );
};

export default EmployeeActiveStatusChangedCard;
