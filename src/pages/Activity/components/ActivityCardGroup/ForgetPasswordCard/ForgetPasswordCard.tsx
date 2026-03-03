import React from 'react';
import './ForgetPasswordCard.css';
import { AddSquareDefault, PencilOutline, DeleteOutline, Phone, Mail } from '../../../../../shared/utilities/assets/shared.assets';
import ActivityCardFooter from '../../ActivityCardFooter/ActivityCardFooter';
import ActivityCardHeader from '../../ActivityCardHeader/ActivityCardHeader';

const ForgetPasswordCard = ({ activity }: any) => {

    return (
        <div className="activities-item-container">
            <div className="activities-item-icon">
                <span>
                    <img src={AddSquareDefault} alt="Add" />
                </span>
            </div>

            <div className="activities-item">
                <div className="activities-content">
                    <ActivityCardHeader activity={activity} />
                    
                    <ActivityCardFooter activity={activity} />
                </div>
            </div>
        </div>
    );
};

export default ForgetPasswordCard;
