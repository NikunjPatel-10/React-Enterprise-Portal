import moment from 'moment'
import './ProductCardFooter.css'
import React from "react";

interface ProductCardFooterProps {
    activity: any; // You can replace 'any' with your proper type if you have one
    onClickTo?: () => void;
}

const ProductCardFooter: React.FC<ProductCardFooterProps> = ({ activity, onClickTo }) => {
    return (
        <div className="activities-footer">
            <div >
                {activity.resourceInfoForCard.productName && <div className="activities-footer-user" onClick={onClickTo}>{activity.resourceInfoForCard.productName}</div>}
                {activity.resourceInfoForCard.productCode && <div className="activities-meta"> {activity.resourceInfoForCard.productCode}</div>}
            </div>
            <div className="activities-pan-wrapper">
                <span className="">
                    {`${moment(activity.createdAt).format('DD MMM YYYY')} | ${moment(activity.createdAt).format('hh:mm A')}`}
                </span>

            </div>
        </div>
    )

}

export default ProductCardFooter