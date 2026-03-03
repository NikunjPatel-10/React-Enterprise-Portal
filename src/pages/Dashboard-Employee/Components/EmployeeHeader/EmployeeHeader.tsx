import React from 'react';
import {getInitials, getNameColor} from "../../../../core/utilities/constants/core.constant.ts";
import {useLocation, useNavigate, useSearchParams} from 'react-router-dom';
import Button from '../../../../shared/components/Buttons/Button.tsx';
import {EntityJsonKey, EntityType, UserRole, WorkflowStatus} from "../../../../core/utilities/enums/core.enum.ts";
import {getOwnershipCode} from "../../../../core/utilities/constants/CheckOwnership.tsx";
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";
import { CheckRolesAccessForLoggedInUser, OWNERSHIP_ADD_ROLE, ORG_ADMIN_ROLE } from '../../../../core/components/routes/RoleConstants.ts';

interface EmployeeHeaderProps {
    avatar?: string;
    name: string;
    aadharNumber: string;
    panNumber: string;
    phone: string;
    email: string;
    onclick: any;
    employee: any;
    draftId: any;
    approvedId: any;
    setShowShareEntry: any;
    isShowOwnerShipButton: boolean;
}

const EmployeeHeader: React.FC<EmployeeHeaderProps> = ({
                                                     name,
                                                     aadharNumber,
                                                     panNumber,
                                                     phone,
                                                     email,
                                                           onclick,
                                                           employee,
                                                           draftId,
                                                           approvedId,
                                                           setShowShareEntry,
                                                           isShowOwnerShipButton=false
                                                 }) => {

    const navigate = useNavigate();
    const ownershipCode = employee?.ownership ? getOwnershipCode(employee?.ownership) : '';
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const activeTab = searchParams.get("mainTab") || "Dashboard";
    const navigateToEmployeeForm  = async () => {
        if(employee.status === WorkflowStatus.APPROVED){
            navigate(`${ROUTES.EMPLOYEE_FORM}?mainTab=${activeTab}&approvedId=${approvedId}`,{
                state: {
                    from: location.state?.from,
                }
            });
        }else{
            navigate(`${ROUTES.EMPLOYEE_FORM}?mainTab=${activeTab}&draftId=${draftId}`,{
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
                            Aadhar Number <span>{aadharNumber ?? '-'}</span>
                        </div>
                        <div className="notes-header-gst">
                            PAN Number <span>{panNumber ?? '-'}</span>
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
                            ].includes(employee?.status as WorkflowStatus) && (
                                <Button
                                    type="button"
                                    variant="secondary"
                                    className="customer-header-btn"
                                    onClick={navigateToEmployeeForm}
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
                        employee?.status === WorkflowStatus.APPROVED && (<Button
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

export default EmployeeHeader;