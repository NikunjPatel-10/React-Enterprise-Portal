import './BranchDraftTagsRemovedCard.css';
import { AddSquareDefault, PencilOutline, DeleteOutline, Phone, Mail } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardFooter from '../../ActivityCardFooter/ActivityCardFooter';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../../../core/utilities/constants/routes';
import { TabName } from '../../../../../core/utilities/enums/core.enum';


interface BranchDraftTagsRemovedCardProps {
    activity: any
}

const BranchDraftTagsRemovedCard = ({ activity }: BranchDraftTagsRemovedCardProps) => {
       const navigate = useNavigate();

    const navigateToViewProfileDetail = async () => {
        navigate(`${ROUTES.BRANCH_DETAILS_FORM}?mainTab=${TabName.DASHBOARD}&approvedId=${activity.resourceInfoForCard.resourceId}`);
    };

    return (
        <div className="activities-item-container">
            <div className="activities-item-icon">
                <span>
                    <img src={ DeleteOutline} alt="Add" />
                </span>
            </div>

            <div className="activities-item">
                <div className="activities-content">
                    <ActivityCardHeader activity={activity} />
                    <ActivityCardFooter activity={activity} onClickTo={navigateToViewProfileDetail} />
                </div>
            </div>
        </div>
    );
};

export default BranchDraftTagsRemovedCard;
