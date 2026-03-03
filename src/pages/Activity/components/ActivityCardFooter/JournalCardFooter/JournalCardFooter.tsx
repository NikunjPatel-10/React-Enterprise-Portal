import moment from 'moment'
import './JournalCardFooter.css'
import React from "react";

interface JournalCardFooterProps {
    activity: any; // You can replace 'any' with your proper type if you have one
    onClickTo?: () => void;
}

const JournalCardFooter: React.FC<JournalCardFooterProps> = ({ activity, onClickTo }) => {
    return (
        <div className="activities-footer">
            <div >
                {activity.resourceInfoForCard.narration && <div className="activities-footer-user" onClick={onClickTo}>{activity.resourceInfoForCard.narration}</div>}
                {activity.resourceInfoForCard.amount && <div className="activities-meta">Amount {activity.resourceInfoForCard.amount}</div>}
            </div>
            <div className="activities-pan-wrapper">
                {activity.resourceInfoForCard.financialYear && <span className="">Financial Year {activity.resourceInfoForCard.financialYear}</span>}
                <span className="">
                    { `${moment(activity.createdAt).format('DD MMM YYYY')} | ${moment(activity.createdAt).format('hh:mm A')}`}
                </span>

            </div>
        </div>
    )

}

export default JournalCardFooter