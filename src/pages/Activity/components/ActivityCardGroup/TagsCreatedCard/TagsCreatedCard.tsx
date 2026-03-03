// src/components/common/ActivityCommonCard.tsx
import React from "react";
import ActivityCardFooter from "../../ActivityCardFooter/ActivityCardFooter";
import ActivityCardHeader from "../../ActivityCardHeader/ActivityCardHeader";
import './TagsCreatedCard.css'
import { AddSquareDefault, PencilOutline, DeleteOutline } from "../../../../../shared/utilities/assets/shared.assets";

const TagsCreatedCard = ({ activity }: any) => {
    return (
        <div className="activities-item-container">
            <div className="activities-item-icon">
                <span>
            <img src={activity.type === "add" ? AddSquareDefault : activity.type === "edit" ? PencilOutline : activity.type === "delete" ? DeleteOutline : AddSquareDefault} alt="Add" />
        </span>
            </div>


            <div className="activities-item">
                <div className="activities-content">
                    <ActivityCardHeader activity={activity} />
                    <ActivityCardFooter activity={activity} />
                </div>
            </div>
        </div>
    );
};

export default TagsCreatedCard;
