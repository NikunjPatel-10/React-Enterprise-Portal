import React from "react";
import {getInitials, getNameColor} from "../../../../core/utilities/constants/core.constant.ts";
import {Mail, Phone} from "../../../../shared/utilities/assets/shared.assets.ts";
import {findPrimaryContact} from "../../../../shared/utilities/helpers/contactHelpers.ts";

interface EmployeeFormContactDetailComponentProps {
    formDataValue: string;
}

const EmployeeFormContactDetailComponent: React.FC<EmployeeFormContactDetailComponentProps> = ({formDataValue}) => {
    const primaryContact = findPrimaryContact(formDataValue?.repeatableContactSection);
    return (
        <div style={{paddingBottom: '24px'}}>
            <div className="notes-header">
                <div className="notes-header-left">
                    <div className="notes-header-avatar"
                         style={{backgroundColor: getNameColor(formDataValue?.employeeName ?? '')}}>{getInitials(formDataValue?.employeeName ?? '')}</div>
                    <div className="notes-header-info">
                        <div className="notes-header-name">{formDataValue?.employeeName}</div>
                        <div className="notes-header-gst">
                            ADHAR Number <span>{formDataValue?.aadharNumber ?? '-'}</span>
                        </div>
                        <div className="notes-header-gst">
                            PAN Number <span>{formDataValue?.panNumber ?? '-'}</span>
                        </div>
                    </div>
                </div>

                <div className="notes-header-right">
                    <div className="notes-header-contact">
                        <img src={Phone} alt="phone"/>
                        <span>{primaryContact?.phoneNumber ?? '-'}</span>
                    </div>
                    <div className="notes-header-contact">
                        <img src={Mail} alt="email"/>
                        <span>{primaryContact?.emailAddress ?? '-'}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EmployeeFormContactDetailComponent;