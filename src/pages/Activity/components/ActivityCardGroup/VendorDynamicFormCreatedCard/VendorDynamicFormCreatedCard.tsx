import './VendorDynamicFormCreatedCard.css';
import { AddSquareDefault, PencilOutline, DeleteOutline, Phone, Mail } from '../../../../../shared/utilities/assets/shared.assets.ts';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader.tsx';
import { useNavigate } from "react-router-dom";
import { ROUTES } from "../../../../../core/utilities/constants/routes.tsx";
import { TabName } from "../../../../../core/utilities/enums/core.enum.ts";
import ChangesSummaryCard from '../../PopUpDetails/ChangesSummaryCard/ChangesSummaryCard.tsx';
import { useState } from 'react';
import DynamicFormCardFooter from '../../ActivityCardFooter/DynamicFormCardFooter/DynamicFormCardFooter.tsx';


interface VendorDynamicFormCreatedCardProps {
    activity: any
}

const VendorDynamicFormCreatedCard = ({ activity }: VendorDynamicFormCreatedCardProps) => {
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);
    const navigate = useNavigate();
    const navigateToViewProfileDetail = async () => {
        navigate(`${ROUTES.VENDOR_DETAILS_FORM}?mainTab=${TabName.VENDOR_SCREEN_CONFIG}&approvedId=${activity.resourceInfoForCard.resourceId}`);
    };

    return (
        <div className="activities-item-container">
            <div className="activities-item-icon">
                <span>
                    <img src={AddSquareDefault} alt="Add" />
                </span>
            </div>

            <div className="activities-item">
                <div className="activities-content">
                    <ActivityCardHeader activity={activity} />
                    <div className="activities-description">
                        {"See updated details here"}
                        <button className="activities-view" onClick={() => setIsPopoverOpen(true)}>
                            View Details
                        </button>
                    </div>
                    <DynamicFormCardFooter activity={activity} onClickTo={navigateToViewProfileDetail} />
                </div>
            </div>
            <ChangesSummaryCard
                isActive={isPopoverOpen}
                activity={activity}
                onClose={() => setIsPopoverOpen(false)}

            />
        </div>
    );
};

export default VendorDynamicFormCreatedCard;
