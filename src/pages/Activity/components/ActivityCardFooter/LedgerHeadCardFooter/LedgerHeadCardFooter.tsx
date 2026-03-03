import moment from 'moment'
import './LedgerHeadCardFooter.css'
import React from "react";

interface LedgerHeadCardFooterProps {
    activity: any; // You can replace 'any' with your proper type if you have one
    onClickTo?: () => void;
}

const LedgerHeadCardFooter: React.FC<LedgerHeadCardFooterProps> = ({ activity, onClickTo }) => {
    return (
        <div className="activities-footer">
                <div >
                    {activity.resourceInfoForCard.ledgerHeadName && <div className="activities-footer-user" onClick={onClickTo}>{activity.resourceInfoForCard.ledgerHeadName}</div>}
                    {activity.resourceInfoForCard.ledgerHeadCode && <div className="activities-meta"> {activity.resourceInfoForCard.ledgerHeadCode}</div>}
                </div>
                <div className="activities-pan-wrapper">
                    {activity.resourceInfoForCard.category && <span className="">Category : {activity.resourceInfoForCard.category}</span>}
                    {activity.resourceInfoForCard.accountNature && <span className="">{activity.resourceInfoForCard.accountNature}</span>}
                    <span className="">
                        { `${moment(activity.createdAt).format('DD MMM YYYY')} | ${moment(activity.createdAt).format('hh:mm A')}`}
                    </span>
    
                </div>
            </div>
    )

}

export default LedgerHeadCardFooter