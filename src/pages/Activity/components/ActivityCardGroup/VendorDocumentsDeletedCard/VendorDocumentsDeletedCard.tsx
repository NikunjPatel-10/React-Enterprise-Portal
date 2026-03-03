import './VendorDocumentsDeletedCard.css';
import { AddSquareDefault, PencilOutline, DeleteOutline, Phone, Mail } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardFooter from '../../ActivityCardFooter/ActivityCardFooter';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import { useNavigate } from "react-router-dom";
import { ROUTES } from "../../../../../core/utilities/constants/routes.tsx";
import { EntityState, EntityType, TabName, UiLabel } from "../../../../../core/utilities/enums/core.enum.ts";
import { useState } from 'react';
import ChangesSummaryCard from '../../PopUpDetails/ChangesSummaryCard/ChangesSummaryCard.tsx';


interface VendorDraftDocumentDeletedCardProps {
    activity: any
}

const VendorDocumentsDeletedCard = ({ activity }: VendorDraftDocumentDeletedCardProps) => {
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);
    const navigate = useNavigate();
    const navigateToViewProfileDetail = async () => {
        navigate(`${ROUTES.VENDOR_NOTES_DOCUMENT}?mainTab=Dashboard&screenName=${EntityState.VENDOR_APPROVED}&approvedId=${activity.resourceInfoForCard.resourceId}&documentsId=${activity.resourceInfoForCard.documentId}&resourceType=${activity.resourceInfoForCard.resourceType}&resourceId=${activity.resourceInfoForCard.resourceId}&entityType=${EntityType.VENDOR_ENTITY_TYPE}&notesOrDoc=${UiLabel.DOCUMENTS}`)
    };

    return (
        <div className="activities-item-container">
            <div className="activities-item-icon">
                <span>
                    <img src={DeleteOutline} alt="Add" />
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
                    <ActivityCardFooter activity={activity} onClickTo={navigateToViewProfileDetail} />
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

export default VendorDocumentsDeletedCard;
