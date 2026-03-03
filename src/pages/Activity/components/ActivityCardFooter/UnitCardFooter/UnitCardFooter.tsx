import moment from 'moment'
import './UnitCardFooter.css'
import React from "react";

interface UnitCardFooterProps {
    activity: any; // You can replace 'any' with your proper type if you have one
    onClickTo?: () => void;
}

const UnitCardFooter: React.FC<UnitCardFooterProps> = ({ activity, onClickTo }) => {
    return (
        <div className="activities-footer">
            <div >
                {activity.resourceInfoForCard.unitName && <div className="activities-footer-user" onClick={onClickTo}>{activity.resourceInfoForCard.unitName}</div>}
                {activity.resourceInfoForCard.description && <div className="activities-meta"> {activity.resourceInfoForCard.description}</div>}
            </div>
            <div className="activities-pan-wrapper">
                <span className="">
                    { `${moment(activity.createdAt).format('DD MMM YYYY')} | ${moment(activity.createdAt).format('hh:mm A')}`}
                </span>

            </div>
        </div>
    )

}

export default UnitCardFooter