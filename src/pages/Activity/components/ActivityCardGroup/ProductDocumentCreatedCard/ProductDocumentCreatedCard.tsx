import React, { useState } from 'react';
import './ProductDocumentCreatedCard.css';
import { AddSquareDefault, PencilOutline, DeleteOutline, Phone, Mail } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../../../core/utilities/constants/routes';
import { EntityState, EntityType, TabName, UiLabel } from '../../../../../core/utilities/enums/core.enum';
import ChangesSummaryCard from '../../PopUpDetails/ChangesSummaryCard/ChangesSummaryCard';
import ProductCardFooter from '../../ActivityCardFooter/ProductCardFooter/ProductCardFooter';

const ProductDocumentCreatedCard = ({ activity }: any) => {
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);
     const navigate = useNavigate();
    const navigateToViewProfileDetail = async () => {
         navigate(`${ROUTES.PRODUCT_NOTES_DOCUMENT}?mainTab=Dashboard&screenName=${EntityState.PRODUCT_APPROVED}&approvedId=${activity.resourceInfoForCard.resourceId}&documentsId=${activity.resourceInfoForCard.documentId}&resourceType=${activity.resourceInfoForCard.resourceType}&resourceId=${activity.resourceInfoForCard.resourceId}&entityType=${EntityType.PRODUCT_ENTITY_TYPE}&notesOrDoc=${UiLabel.DOCUMENTS}`)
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
                    <ProductCardFooter activity={activity} onClickTo={navigateToViewProfileDetail} />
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

export default ProductDocumentCreatedCard;
