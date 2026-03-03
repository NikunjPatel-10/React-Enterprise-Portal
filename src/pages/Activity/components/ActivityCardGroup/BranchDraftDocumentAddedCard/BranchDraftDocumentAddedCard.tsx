import './BranchDraftDocumentAddedCard.css';
import { AddSquareDefault, PencilOutline, DeleteOutline, Phone, Mail } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardFooter from '../../ActivityCardFooter/ActivityCardFooter';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../../../core/utilities/constants/routes';
import { EntityState, EntityType, TabName, UiLabel } from '../../../../../core/utilities/enums/core.enum';


interface BranchDraftDocumentAddedCardProps {
    activity: any
}

const BranchDraftDocumentAddedCard = ({ activity }: BranchDraftDocumentAddedCardProps) => {
  
       const navigate = useNavigate();

    const navigateToViewProfileDetail = async () => {
          navigate(`${ROUTES.BRANCH_NOTES_DOCUMENT}?mainTab=Dashboard&screenName=${EntityState.BRANCH_DRAFT}&approvedId=${activity.resourceInfoForCard.resourceId}&documentsId=${activity.resourceInfoForCard.documentId}&resourceType=${activity.resourceInfoForCard.resourceType}&resourceId=${activity.resourceInfoForCard.resourceId}&entityType=${EntityType.BRANCH_ENTITY_TYPE}&notesOrDoc=${UiLabel.DOCUMENTS}`)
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
                    <ActivityCardFooter activity={activity} onClickTo={navigateToViewProfileDetail} />
                </div>
            </div>
        </div>
    );
};

export default BranchDraftDocumentAddedCard;
