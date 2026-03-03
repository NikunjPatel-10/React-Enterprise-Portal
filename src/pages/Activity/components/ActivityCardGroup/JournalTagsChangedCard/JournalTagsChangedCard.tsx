import './JournalTagsChangedCard.css';
import { AddSquareDefault, PencilOutline, DeleteOutline, Phone, Mail } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import {useNavigate} from "react-router-dom";
import {ROUTES} from "../../../../../core/utilities/constants/routes.tsx";
import {TabName} from "../../../../../core/utilities/enums/core.enum.ts";
import ChangesSummaryCard from '../../PopUpDetails/ChangesSummaryCard/ChangesSummaryCard.tsx';
import { useState } from 'react';
import JournalCardFooter from '../../ActivityCardFooter/JournalCardFooter/JournalCardFooter.tsx';


interface JournalTagsChangedCardProps {
    activity: any
}

const JournalTagsChangedCard = ({ activity }: JournalTagsChangedCardProps) => {
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);
    const navigate = useNavigate();
    const navigateToViewProfileDetail = async () => {
        navigate(`${ROUTES.JV_FORM}?mainTab=${TabName.Jv_LIST}&approvedId=${activity.resourceInfoForCard.resourceId}`);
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

export default JournalTagsChangedCard;
