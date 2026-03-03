import moment from 'moment'
import './LedgerCardFooter.css'
import React from "react";

interface LedgerCardFooterProps {
    activity: any; // You can replace 'any' with your proper type if you have one
    onClickTo?: () => void;
}

const LedgerCardFooter: React.FC<LedgerCardFooterProps> = ({ activity, onClickTo }) => {
    return (
        <div className="activities-footer">
                <div >
                    {activity.resourceInfoForCard.accountName && <div className="activities-footer-user" onClick={onClickTo}>{activity.resourceInfoForCard.accountName}</div>}
                    {activity.resourceInfoForCard.accountCode && <div className="activities-meta"> {activity.resourceInfoForCard.accountCode}</div>}
                    {activity.resourceInfoForCard.gstNumber && <div className="activities-meta">GST {activity.resourceInfoForCard.gstNumber}</div>}
                </div>
                <div className="activities-pan-wrapper">
                    {activity.resourceInfoForCard.panNumber && <span className="">PAN {activity.resourceInfoForCard.panNumber}</span>}
                    {activity.resourceInfoForCard.accountType && <span className="">{activity.resourceInfoForCard.accountType}</span>}
                    <span className="">
                        { `${moment(activity.createdAt).format('DD MMM YYYY')} | ${moment(activity.createdAt).format('hh:mm A')}`}
                    </span>
    
                </div>
            </div>
    )

}

export default LedgerCardFooter