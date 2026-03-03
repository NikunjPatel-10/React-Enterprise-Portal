import React from 'react';
import {getInitials, getNameColor} from "../../../../core/utilities/constants/core.constant.ts";
import Button from '../../../../shared/components/Buttons/Button.tsx';
import {useLocation, useNavigate, useSearchParams} from 'react-router-dom';
import {getOwnershipCode} from "../../../../core/utilities/constants/CheckOwnership.tsx";
import {EntityJsonKey, EntityType, UserRole, WorkflowStatus} from "../../../../core/utilities/enums/core.enum.ts";
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";
import { CheckRolesAccessForLoggedInUser, OWNERSHIP_ADD_ROLE, ORG_ADMIN_ROLE } from '../../../../core/components/routes/RoleConstants.ts';

interface VendorHeaderProps {
    avatar?: string;
    name: string;
    gstNumber: string;
    panNumber: string;
    phone: string;
    email: string;
    onclick: any;
    vendor: any;
    draftId: any;
    approvedId: any;
    setShowShareEntry: any;
    isShowOwnerShipButton: boolean;
}

const VendorHeader: React.FC<VendorHeaderProps> = ({
                                                     name,
                                                     gstNumber,
                                                     panNumber,
                                                     phone,
                                                     email,
                                                           onclick,
                                                           vendor,
                                                       draftId,
                                                       approvedId,
                                                           setShowShareEntry,
                                                           isShowOwnerShipButton=false
                                                 }) => {
                                                    
    const navigate = useNavigate();
    const ownershipCode = vendor?.ownership ? getOwnershipCode(vendor?.ownership) : '';
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const activeTab = searchParams.get("mainTab") || "Dashboard";
    const navigateToVendorForm  = async () => {
        if(vendor.status === WorkflowStatus.APPROVED){
            navigate(`${ROUTES.VENDOR_FORM}?mainTab=${activeTab}&approvedId=${approvedId}`,{
                state: {
                    from: location.state?.from,
                }
            });
        }else{
            navigate(`${ROUTES.VENDOR_FORM}?mainTab=${activeTab}&draftId=${draftId}`,{
                state: {
                    from: 'detailPage',
                }
            });
        }
    }
    return (
        <div className="customer-header-wrapper">
            <div className="customer-header-container">
            <div className="notes-header-left">
                    <div className="notes-header-avatar"
                         style={{backgroundColor: getNameColor(name ?? '')}}>{getInitials(name ?? '')}</div>
                    <div className="notes-header-info">
                        <button onClick={ onclick} className="notes-header-name">{name}</button>
                        <div className="notes-header-gst">
                            GST Number <span>{gstNumber === '' ?'-':gstNumber ?? '-'}</span>
                        </div>
                        <div className="notes-header-gst">
                            PAN Number <span>{panNumber === '' ?'-':panNumber ?? '-'}</span>
                        </div>
                    </div>
                </div>
                 {isShowOwnerShipButton && (
                     <div className="customer-header-actions">
                        {
                            (ownershipCode === UserRole.OWNER || ownershipCode === UserRole.EDITOR) &&
                            ![
                                WorkflowStatus.PENDING_FOR_APPROVAL,
                                WorkflowStatus.REJECTED,
                                WorkflowStatus.CANCELLED,
                            ].includes(vendor?.status as WorkflowStatus) && (
                                <Button
                                    type="button"
                                    variant="secondary"
                                    className="customer-header-btn"
                                    onClick={navigateToVendorForm}
                                >
                                    Edit Details
                                </Button>
                            )
                        }
                        {
                             CheckRolesAccessForLoggedInUser([
                                                OWNERSHIP_ADD_ROLE,
                                                ORG_ADMIN_ROLE,
                                            ]) &&
                        vendor?.status === WorkflowStatus.APPROVED && (<Button
                                className="customer-header-btn"
                                onClick={() => setShowShareEntry(true)}
                        >
                            View Ownership
                        </Button>)}
                    </div>
                )}
            </div>
        </div>
    );
};

export default VendorHeader;