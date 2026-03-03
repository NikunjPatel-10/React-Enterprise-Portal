import './CustomerDraftImportanceChangedCard.css';
import { AddSquareDefault, PencilOutline, DeleteOutline, Phone, Mail } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardFooter from '../../ActivityCardFooter/ActivityCardFooter';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import {ROUTES} from "../../../../../core/utilities/constants/routes.tsx";
import {TabName} from "../../../../../core/utilities/enums/core.enum.ts";
import {useNavigate} from "react-router-dom";


interface CustomerDraftImportanceChangedCardProps {
    activity: any
}

const CustomerDraftImportanceChangedCard = ({ activity }: CustomerDraftImportanceChangedCardProps) => {
    const navigate = useNavigate();
    const navigateToViewProfileDetail = async () => {
        navigate(`${ROUTES.CUSTOMER_DETAILS_FORM}?mainTab=${TabName.CUSTOMER_LIST}&draftId=${activity.resourceId}`);
    };

    return (
        <div className="activities-item-container">
            <div className="activities-item-icon">
                <span>
                    <img src={ PencilOutline} alt="Add" />
                </span>
            </div>

            <div className="activities-item">
                <div className="activities-content">
                    <ActivityCardHeader activity={activity} />
                    <div className="activities-description">
                    {activity?.resourceInfoForCard?.isImportant && (
                            <span >
                                Customer draft importance changed to {activity.resourceInfoForCard.isImportant}
                            </span>
                        )}

                    </div>
                    <ActivityCardFooter activity={activity} onClickTo={navigateToViewProfileDetail}/>
                </div>
            </div>
        </div>
    );
};

export default CustomerDraftImportanceChangedCard;
