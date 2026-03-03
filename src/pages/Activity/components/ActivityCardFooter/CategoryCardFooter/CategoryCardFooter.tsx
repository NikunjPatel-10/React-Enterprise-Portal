import moment from 'moment'
import './CategoryCardFooter.css'
import React from "react";

interface CategoryCardFooterProps {
    activity: any; // You can replace 'any' with your proper type if you have one
    onClickTo?: () => void;
}

const CategoryCardFooter: React.FC<CategoryCardFooterProps> = ({ activity, onClickTo }) => {
    return (
        <div className="activities-footer">
            <div >
                {activity.resourceInfoForCard.categoryName && <div className="activities-footer-user" onClick={onClickTo}>{activity.resourceInfoForCard.categoryName}</div>}
                {activity.resourceInfoForCard.categoryCode && <div className="activities-meta">Amount {activity.resourceInfoForCard.categoryCode}</div>}
            </div>
            <div className="activities-pan-wrapper">
                {activity.resourceInfoForCard.parentCategoryName && <span className="">ParentCategory Name {activity.resourceInfoForCard.parentCategoryName}</span>}
                <span className="">
                    { `${moment(activity.createdAt).format('DD MMM YYYY')} | ${moment(activity.createdAt).format('hh:mm A')}`}
                </span>

            </div>
        </div>
    )

}

export default CategoryCardFooter