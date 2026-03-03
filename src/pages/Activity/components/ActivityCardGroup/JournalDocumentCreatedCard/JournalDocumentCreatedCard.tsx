import './JournalDocumentCreatedCard.css';
import { AddSquareDefault, PencilOutline, DeleteOutline, Phone, Mail } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import {useNavigate} from "react-router-dom";
import {ROUTES} from "../../../../../core/utilities/constants/routes.tsx";
import {EntityState, EntityType, TabName, UiLabel} from "../../../../../core/utilities/enums/core.enum.ts";
import ChangesSummaryCard from '../../PopUpDetails/ChangesSummaryCard/ChangesSummaryCard.tsx';
import { useState } from 'react';
import JournalCardFooter from '../../ActivityCardFooter/JournalCardFooter/JournalCardFooter.tsx';


interface JournalDocumentCreatedCardProps {
    activity: any
}

const JournalDocumentCreatedCard = ({ activity }: JournalDocumentCreatedCardProps) => {
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);
    const navigate = useNavigate();
    const navigateToViewProfileDetail = async () => {
        navigate(`${ROUTES.jv_NOTES_DOCUMENT}?mainTab=Dashboard&screenName=${EntityState.JOURNAL_APPROVED}&approvedId=${activity.resourceInfoForCard.resourceId}&documentsId=${activity.resourceInfoForCard.documentId}&resourceType=${activity.resourceInfoForCard.resourceType}&resourceId=${activity.resourceInfoForCard.resourceId}&entityType=${EntityType.JOURNAL_ENTITY_TYPE}&notesOrDoc=${UiLabel.DOCUMENTS}`)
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
                    <JournalCardFooter activity={activity} onClickTo={navigateToViewProfileDetail}/>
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

export default JournalDocumentCreatedCard;
