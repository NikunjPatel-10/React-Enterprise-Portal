import React from 'react';
import {getInitials, getNameColor} from "../../../../core/utilities/constants/core.constant.ts";
import Button from "../../../../shared/components/Buttons/Button.tsx";
import {useLocation, useNavigate, useSearchParams} from "react-router-dom";
import {EntityJsonKey, EntityType, UserRole, WorkflowStatus} from "../../../../core/utilities/enums/core.enum.ts";
import {getOwnershipCode} from "../../../../core/utilities/constants/CheckOwnership.tsx";
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";
import { CheckRolesAccessForLoggedInUser, OWNERSHIP_ADD_ROLE, ORG_ADMIN_ROLE } from '../../../../core/components/routes/RoleConstants.ts';

interface CustomerHeaderProps {
    avatar: string;
    name: string;
    gstNumber: string;
    panNumber: string;
    phone: string;
    email: string;
    onclick: any;
    customer: any;
    draftId: any;
    approvedId: any;
    setShowShareEntry: any;
    isShowOwnerShipButton: boolean;
}

const JvHeader: React.FC<CustomerHeaderProps> = ({
                                                     name,
                                                     gstNumber,
                                                     panNumber,
                                                     phone,
                                                     email,
                                                           onclick,
                                                           customer,
                                                           draftId,
                                                           approvedId,
                                                           setShowShareEntry,
                                                           isShowOwnerShipButton=false
                                                 }) => {
    const navigate = useNavigate();
    const ownershipCode = customer?.ownership ? getOwnershipCode(customer?.ownership) : '';
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const activeTab = searchParams.get("mainTab") || "Dashboard";
    const navigateToCustomerForm  = async () => {
        if(customer.status === WorkflowStatus.APPROVED){
            navigate(`${ROUTES.CUSTOMER_FORM}?mainTab=${activeTab}&approvedId=${approvedId}`,{
                state: {
                    from: location.state?.from,
                }
            });
        }else{
            navigate(`${ROUTES.CUSTOMER_FORM}?mainTab=${activeTab}&draftId=${draftId}`,{
                state: {
                    from: 'detailPage',
                }
            });
        }
    }
    return (

        <div className="customer-header-wrapper">
            <div className="customer-header-container">
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'var(--offWhite)',
                border: '1px solid var(--white)',
                borderRadius: '8px',
                padding: '16px 0px',
                width: '100%',
                maxWidth: "1920px",
                margin: '0 auto'}}>
                <div className="notes-header-left">
                    <div className="notes-header-avatar"
                         style={{backgroundColor: getNameColor(name ?? '')}}>{getInitials(name ?? '')}</div>
                    <div className="notes-header-info">
                        <button onClick={onclick} className="notes-header-name">{name}</button>
                        <div className="notes-header-gst">
                            GST Number <span>{gstNumber === ''?'-':gstNumber ?? '-'}</span>
                        </div>
                        <div className="notes-header-gst">
                            PAN Number <span>{panNumber === ''?'-':panNumber ?? '-'}</span>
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
                            ].includes(customer?.status as WorkflowStatus) && (
                                <Button
                                    type="button"
                                    variant="secondary"
                                    className="customer-header-btn"
                                    onClick={navigateToCustomerForm}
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
                        customer?.status === WorkflowStatus.APPROVED && (<Button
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

export default JvHeader;