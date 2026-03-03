import './VendorApprovedCard.css';
import { AddSquareDefault, PencilOutline, DeleteOutline, Phone, Mail } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardFooter from '../../ActivityCardFooter/ActivityCardFooter';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import {useNavigate} from "react-router-dom";
import { ROUTES } from '../../../../../core/utilities/constants/routes';
import {TabName} from "../../../../../core/utilities/enums/core.enum.ts";


interface VendorApprovedCardProps {
    activity: any
}

const VendorApprovedCard = ({ activity }: VendorApprovedCardProps) => {
    const navigate = useNavigate();
    const navigateToViewProfileDetail = async () => {
        navigate(`${ROUTES.VENDOR_DETAILS_FORM}?mainTab=${TabName.Vendor_LIST}&approvedId=${activity.resourceId}`);
    };

    return (
        <div className="activities-item-container">
            <div className="activities-item-icon">
                <span>
                    <img src={ AddSquareDefault } alt="Add" />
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

export default VendorApprovedCard;
