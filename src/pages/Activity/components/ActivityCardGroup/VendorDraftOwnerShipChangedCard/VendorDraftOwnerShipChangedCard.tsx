import './VendorDraftOwnerShipChangedCard.css';
import { AddSquareDefault, PencilOutline, DeleteOutline, Phone, Mail } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardFooter from '../../ActivityCardFooter/ActivityCardFooter';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import {useNavigate} from "react-router-dom";
import {ROUTES} from "../../../../../core/utilities/constants/routes.tsx";
import {TabName} from "../../../../../core/utilities/enums/core.enum.ts";


interface VendorDraftOwnerShipChangedCardProps {
    activity: any
}

const VendorDraftOwnerShipChangedCard = ({ activity }: VendorDraftOwnerShipChangedCardProps) => {
    const navigate = useNavigate();
    const navigateToViewProfileDetail = async () => {
        navigate(`${ROUTES.VENDOR_DETAILS_FORM}?mainTab=${TabName.Vendor_LIST}&draftId=${activity.resourceId}`);
    };

    return (
        <div className="activities-item-container">
            <div className="activities-item-icon">
                <span>
                    <img src={ PencilOutline } alt="Add" />
                </span>
            </div>

            <div className="activities-item">
                <div className="activities-content">
                    <ActivityCardHeader activity={activity} />
                    <div className="activities-description">
                        {activity?.resourceInfoForCard?.ownershipChangeLogs?.length > 0 &&
                            activity.resourceInfoForCard.ownershipChangeLogs.map((log, index) => (
                                <span key={index}>
                                    {log.userName} changed ownership to {log.ownershipName}
                                </span>
                            ))
                        }

                    </div>
                    <ActivityCardFooter activity={activity} onClickTo={navigateToViewProfileDetail}/>
                </div>
            </div>
        </div>
    );
};

export default VendorDraftOwnerShipChangedCard;
