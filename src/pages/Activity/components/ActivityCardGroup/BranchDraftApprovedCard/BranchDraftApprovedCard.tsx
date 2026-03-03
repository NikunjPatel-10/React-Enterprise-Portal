import React from 'react';
import './BranchDraftApprovedCard.css';
import { AddSquareDefault, PencilOutline, DeleteOutline } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardFooter from '../../ActivityCardFooter/ActivityCardFooter';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../../../core/utilities/constants/routes';
import { TabName } from '../../../../../core/utilities/enums/core.enum';

const BranchDraftApprovedCard = ({ activity }:any) => {
   const navigate = useNavigate();
    const navigateToViewProfileDetail = async () => {
        navigate(`${ROUTES.BRANCH_DETAILS_FORM}?mainTab=${TabName.BRANCH_LIST}&draftId=${activity.resourceId}`);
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
          <ActivityCardFooter activity={activity} onClickTo={navigateToViewProfileDetail}/>
        </div>
      </div>
    </div>
  );
};

export default BranchDraftApprovedCard;
