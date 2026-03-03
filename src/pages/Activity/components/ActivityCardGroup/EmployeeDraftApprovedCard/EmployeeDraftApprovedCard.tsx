import React from 'react';
import './EmployeeDraftApprovedCard.css';
import { AddSquareDefault, PencilOutline, DeleteOutline } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardFooter from '../../ActivityCardFooter/ActivityCardFooter';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../../../core/utilities/constants/routes';
import { TabName } from '../../../../../core/utilities/enums/core.enum';
import EmployeeCardFooter from '../../ActivityCardFooter/EmployeeCardFooter/EmployeeCardFooter';

const EmployeeDraftApprovedCard = ({ activity }:any) => {
   const navigate = useNavigate();
    const navigateToViewProfileDetail = async () => {
        navigate(`${ROUTES.EMPLOYEE_DETAILS_FORM}?mainTab=${TabName.EMPLOYEE_LIST}&approvedId=${activity.resourceId}`);
    };

  return (
    <div className="activities-item-container">
      <div className="activities-item-icon">
        <span>
          <img src={AddSquareDefault} />
        </span>
      </div>
      <div className="activities-item">
        <div className="activities-content">
          <ActivityCardHeader activity={activity} />
          <EmployeeCardFooter activity={activity} onClickTo={navigateToViewProfileDetail}/>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDraftApprovedCard;
