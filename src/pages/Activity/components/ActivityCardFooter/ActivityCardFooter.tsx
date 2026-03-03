import moment from 'moment'
import './ActivityCardFooter.css'
import React from "react";

interface ActivityCardFooterProps {
    activity: any; // You can replace 'any' with your proper type if you have one
    onClickTo?: () => void;
}

const ActivityCardFooter: React.FC<ActivityCardFooterProps> = ({ activity, onClickTo }) => {
    return (
        <div className="activities-footer">
            <div >
                {activity.resourceInfoForCard.legalName && <div className="activities-footer-user" onClick={onClickTo}>{activity.resourceInfoForCard.legalName}</div>}
                {activity.resourceInfoForCard.branchTitle && <div className="activities-footer-user" onClick={onClickTo}>{activity.resourceInfoForCard.branchTitle}</div>}
                {activity.resourceInfoForCard.gst && <div className="activities-meta">GST {activity.resourceInfoForCard.gst}</div>}
            </div>
            <div className="activities-pan-wrapper">
                {activity.resourceInfoForCard.pan && <span className="">PAN {activity.resourceInfoForCard.pan}</span>}
                <span className="">
                    { `${moment(activity.createdAt).format('DD MMM YYYY')} | ${moment(activity.createdAt).format('hh:mm A')}`}
                </span>

            </div>
        </div>
    )

}

export default ActivityCardFooter