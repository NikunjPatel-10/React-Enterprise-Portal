import moment from 'moment'
import './DynamicFormCardFooter.css'
import React from "react";

interface DynamicFormCardFooterProps {
    activity: any; // You can replace 'any' with your proper type if you have one
    onClickTo?: () => void;
}

const DynamicFormCardFooter: React.FC<DynamicFormCardFooterProps> = ({ activity, onClickTo }) => {
    return (
        <div className="activities-footer">
            <div >
                {activity.resourceInfoForCard.screenName && <div className="activities-footer-user" onClick={onClickTo}>{activity.resourceInfoForCard.screenName}</div>}
                {activity.resourceInfoForCard.version && <div className="activities-meta">{activity.resourceInfoForCard.version}</div>}
            </div>
            <div className="activities-pan-wrapper">
                <span className="">
                    { `${moment(activity.createdAt).format('DD MMM YYYY')} | ${moment(activity.createdAt).format('hh:mm A')}`}
                </span>

            </div>
        </div>
    )

}

export default DynamicFormCardFooter