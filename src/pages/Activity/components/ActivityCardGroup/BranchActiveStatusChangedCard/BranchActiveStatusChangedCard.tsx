import './BranchActiveStatusChangedCard.css';
import Tooltip from '../../../../../shared/components/Tooltip/Tooltip';
import { AddSquareDefault, PencilOutline, DeleteOutline, Phone, Mail } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardFooter from '../../ActivityCardFooter/ActivityCardFooter';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../../../core/utilities/constants/routes';
import { TabName } from '../../../../../core/utilities/enums/core.enum';


interface BranchActiveStatusChangedCardProps {
    activity: any
}

const BranchActiveStatusChangedCard = ({ activity }: BranchActiveStatusChangedCardProps) => {
    
    const navigate = useNavigate();
    const navigateToViewProfileDetail = async () => {
        navigate(`${ROUTES.BRANCH_DETAILS_FORM}?mainTab=${TabName.BRANCH_LIST}&approvedId=${activity.resourceId}`);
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
                                Branch  active status changed to {activity.resourceInfoForCard.activeStatus}
                            </span>
                        )}

                    </div>
                    <ActivityCardFooter activity={activity} onClickTo={navigateToViewProfileDetail} />
                </div>
            </div>
        </div>
    );
};

export default BranchActiveStatusChangedCard;
