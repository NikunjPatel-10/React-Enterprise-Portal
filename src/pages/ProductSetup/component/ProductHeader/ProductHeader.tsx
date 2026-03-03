import React from 'react';
import {getInitials, getNameColor} from "../../../../core/utilities/constants/core.constant.ts";
import Button from "../../../../shared/components/Buttons/Button.tsx";
import {useLocation, useNavigate, useSearchParams} from "react-router-dom";
import {UserRole, WorkflowStatus} from "../../../../core/utilities/enums/core.enum.ts";
import {getOwnershipCode} from "../../../../core/utilities/constants/CheckOwnership.tsx";
import { ROUTES } from '../../../../core/utilities/constants/routes.tsx';
import { CheckRolesAccessForLoggedInUser, OWNERSHIP_ADD_ROLE, ORG_ADMIN_ROLE } from '../../../../core/components/routes/RoleConstants.ts';

interface ProductHeaderProps {
    avatar: string;
    name: string;
    gstNumber: string;
    panNumber: string;
    phone: string;
    email: string;
    onclick: any;
    setShowShareEntry: any;
    isShowOwnerShipButton: boolean;
    branch: any;
    draftId: any;
    approvedId: any;
}

const ProductHeader: React.FC<ProductHeaderProps> = ({
                                                       name,
                                                       gstNumber,
                                                       panNumber,
                                                       phone,
                                                       email,
                                                       onclick,
                                                       setShowShareEntry,
                                                       branch,
                                                       draftId,
                                                       approvedId,
                                                       isShowOwnerShipButton = false,
                                                   }) => {
    const navigate = useNavigate();
    const ownershipCode = branch?.ownership ? getOwnershipCode(branch?.ownership) : '';
    const [searchParams] = useSearchParams();
    const activeTab = searchParams.get("mainTab") || "Dashboard";
    const location = useLocation();
    const navigateToBranchForm  = async () => {
        if(branch?.status === WorkflowStatus.APPROVED){
            navigate(`${ROUTES.BRANCH_FORM}?mainTab=${activeTab}&approvedId=${approvedId}`,{
                state: {
                    from: location.state?.from,
                }
            });
        }else{
            navigate(`${ROUTES.BRANCH_FORM}?mainTab=${activeTab}&draftId=${draftId}`,{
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
                        <button onClick={onclick} className="notes-header-name">{name}</button>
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
                            ].includes(branch?.status as WorkflowStatus) && (
                                <Button
                                    type="button"
                                    variant="secondary"
                                    className="customer-header-btn"
                                    onClick={navigateToBranchForm}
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
                        branch?.status === WorkflowStatus.APPROVED && (<Button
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

export default ProductHeader;