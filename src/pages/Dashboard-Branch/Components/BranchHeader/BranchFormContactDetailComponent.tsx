import React from "react";
import {getInitials, getNameColor} from "../../../../core/utilities/constants/core.constant.ts";
import {Mail, Phone} from "../../../../shared/utilities/assets/shared.assets.ts";

interface BranchFormContactDetailComponentProps {
    formDataValue: string;
}

const BranchFormContactDetailComponent: React.FC<BranchFormContactDetailComponentProps> = ({formDataValue}) => {
    return (
        <div style={{paddingBottom: '16px'}}>
            <div className="notes-header">
                <div className="notes-header-left">
                    <div className="notes-header-avatar"
                         style={{backgroundColor: getNameColor(formDataValue?.branchTitle ?? '')}}>{getInitials(formDataValue?.branchTitle ?? '')}</div>
                    <div className="notes-header-info">
                        <div className="notes-header-name">{formDataValue?.branchTitle}</div>
                        <div className="notes-header-gst">
                            GST Number <span>{formDataValue?.gstNumber === "" ?"-":formDataValue?.gstNumber ?? '-'}</span>
                        </div>
                        <div className="notes-header-gst">
                            PAN Number <span>{formDataValue?.panNumber === "" ?"-":formDataValue?.panNumber ?? '-'}</span>
                        </div>
                    </div>
                </div>

                <div className="notes-header-right">
                    <div className="notes-header-contact">
                        <img src={Phone} alt="phone"/>
                        <span>{formDataValue?.phoneNumber ?? '-'}</span>
                    </div>
                    <div className="notes-header-contact">
                        <img src={Mail} alt="email"/>
                        <span>{formDataValue?.emailAddress ?? '-'}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BranchFormContactDetailComponent;