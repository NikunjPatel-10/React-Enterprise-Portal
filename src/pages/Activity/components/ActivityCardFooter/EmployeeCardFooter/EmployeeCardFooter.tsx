import moment from 'moment'
import './EmployeeCardFooter.css'
import React from "react";

interface ActivityCardFooterProps {
    activity: any; // You can replace 'any' with your proper type if you have one
    onClickTo?: () => void;
}

const EmployeeCardFooter: React.FC<ActivityCardFooterProps> = ({ activity, onClickTo }) => {
    return (
        <div className="activities-footer">
            <div >
                {activity.resourceInfoForCard.employeeName && <div className="activities-footer-user" onClick={onClickTo}>{activity.resourceInfoForCard.employeeName}</div>}
                {activity.resourceInfoForCard.aadharNumber && <div className="activities-meta">Aadhar Number {activity.resourceInfoForCard.aadharNumber}</div>}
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

export default EmployeeCardFooter