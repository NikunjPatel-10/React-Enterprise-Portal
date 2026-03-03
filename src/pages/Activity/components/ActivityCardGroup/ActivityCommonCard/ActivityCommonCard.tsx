// src/components/common/ActivityCommonCard.tsx
import React from "react";
import ActivityCardFooter from "../../ActivityCardFooter/ActivityCardFooter";
import ActivityCardHeader from "../../ActivityCardHeader/ActivityCardHeader";
import { AddSquareDefault, PencilOutline, DeleteOutline } from "../../../../../shared/utilities/assets/shared.assets";

const ActivityCommonCard = ({ activity }: any) => {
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
                    <p style={{ marginTop: 6 }}>
                        The event type <b>{activity?.eventType}</b> does not have a UI card yet.
                    </p>
                    <ActivityCardFooter activity={activity} />
                </div>
            </div>
        </div>
    );
};

export default ActivityCommonCard;
