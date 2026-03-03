import {useEffect, useState} from "react";
import "../../../../shared/components/Cards/CustomerDetailCard/CustomerDetailCard.css";

import {
    AddDocument, CallCalling,
    edit,
    Eye,
    InfoCircle, LocationPin,
    MenuTable,
    Pencil,
    RefreshCircle, Sms,
    StarFilled,
    StarOutline,
} from "../../../../shared/utilities/assets/shared.assets.ts";
import PopoverMenu from "../../../../shared/components/Popover/Popover.tsx";
import {useNavigate, useSearchParams} from "react-router-dom";
import styles from "./EmployeeDetailCard.module.css";
import {getStatusLabel} from "../../../Branch-Form/utilities/services/branch-form.service.ts";
import axiosInstance, {endpoints} from "../../../../utils/axios.ts";

import Tooltip from "../../../../shared/components/Tooltip/Tooltip.tsx";
import StatusTag from "../../../../shared/components/StatusTag/StatusTag.tsx";
import {
    formatAmount,
    getInitials,
    getNameColor,
} from "../../../../core/utilities/constants/core.constant.ts";
import {EmployeeData} from "../../models/employee.model.ts";
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";
import {
    EntityJsonKey,
    EntityType,
    WorkflowStatus,
    EntityState,
    NotesDocText,
    WorkflowStatusText,
    CommonFlag,
    UserRole, UiLabel,
} from "../../../../core/utilities/enums/core.enum.ts";
import {COLORS} from "../../../../core/utilities/constants/colors.tsx";
import {getFilteredStatusOptions} from "../../../../shared/utilities/functions/getFilteredStatusOptions.ts";
import {PopupFormModal} from "../../../../shared/components/Popups/Popups.ts";
import {getOwnershipCode} from "../../../../core/utilities/constants/CheckOwnership.tsx";
import CheckboxButton from "../../../../shared/components/CheckBox/CheckBox.tsx";
import moment from "moment";
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";
import { CheckRolesAccessForLoggedInUser, DOCUMENT_ADD_ROLE, NOTE_ADD_ROLE, ORG_ADMIN_ROLE } from "../../../../core/components/routes/RoleConstants.ts";
import TableActionsPopoverMenu from "../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";

interface EmployeeDetailProps {
    data: EmployeeData;
    onRefreshApi?: () => void;
}
 const submitColorMap = {
  [WorkflowStatus.APPROVED]: COLORS.APPROVE_COLOR,
  [WorkflowStatus.LOOKING_FOR_MORE]: COLORS.LOOKING_FOR_MORE_COLOR,
  [WorkflowStatus.CANCELLED]: COLORS.CANCEL_COLOR,
  [WorkflowStatus.REJECTED]: COLORS.REJECT_COLOR,
}; 

const titleMap = {
  [WorkflowStatus.APPROVED]: WorkflowStatusText.APPROVE,
  [WorkflowStatus.LOOKING_FOR_MORE]: WorkflowStatusText.LOOKING_FOR_MORE,
  [WorkflowStatus.CANCELLED]: WorkflowStatusText.CANCEL,
  [WorkflowStatus.REJECTED]: WorkflowStatusText.REJECT,
};
  const submitTextMap = {
  [WorkflowStatus.APPROVED]: WorkflowStatusText.APPROVE,
  [WorkflowStatus.LOOKING_FOR_MORE]: WorkflowStatusText.LOOKING_FOR_MORE,
  [WorkflowStatus.CANCELLED]: WorkflowStatusText.CANCEL,
  [WorkflowStatus.REJECTED]: WorkflowStatusText.REJECT,
};
const EmployeeDetailCard = ({data, onRefreshApi}: EmployeeDetailProps) => {
    const [isHovered, setIsHovered] = useState<boolean>(false);
    const [popoverOpen, setPopoverOpen] = useState<boolean>(false);
    const [modalType, setModalType] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const ownershipCode = getOwnershipCode(data?.resourceOwnershipResponseDtos);
    const navigate = useNavigate();
    const [isChecked, setIsChecked] = useState<boolean>(false);
    const [searchParams] = useSearchParams();
    const activeTab = searchParams.get("mainTab") || "Dashboard";

    // Close popover if it's open and card loses hover
    useEffect(() => {
        if (!isHovered && popoverOpen) {
            setPopoverOpen(false);
        }
    }, [isHovered, popoverOpen]);

    const handleModalOpen = (type: any) => {
        console.log(type);
        setModalType(type);
        setIsModalOpen(true);
    };

    const handleModalFormSubmit = (e: any) => {
        if (
            (data.status === WorkflowStatus.LOOKING_FOR_MORE || data.status === WorkflowStatus.REJECTED) &&
            e !== ""
        ) {
            changeStatusApi(data.id, modalType, e);
        } else {
            changeStatusApi(data.id, modalType, e);
        }
    };
    const handleModalCancel = () => {
        setIsModalOpen(false);
        setModalType(null);
    };

   

    const changeStatusApi = async (draftId: any, status: any, comment: any) => {
        try {
            const response = await axiosInstance.post<any>(
                endpoints.dashboardEmployee.dashboardEmployeeStatusChange,
                {
                    status: status,
                    draftId: draftId,
                    comment: comment,
                }
            );
            const res = response.data;
            if (res.rcode === 200) {
                handleModalCancel();
                if (onRefreshApi) {
                    onRefreshApi({});
                }
            }

        } catch (error) {
            console.log(error);
        }
    };

    const dashboardEmployeeUpdateActiveStatusApi = async (
        employeeId: any,
        status: any
    ) => {
        try {
            const response = await axiosInstance.post<any>(
                endpoints.dashboardEmployee.dashboardEmployeeUpdateActiveStatus,
                {
                    status: status,
                    employeeId: employeeId,
                }
            );
            const res = response.data;
            if (res.rcode === 200) {
                if (onRefreshApi) {
                    onRefreshApi({});
                }
            }

        } catch (error) {
            console.log(error);
        }
    };

    const setIsImportantApi = async (
        resourceId: any,
        isImportantStatus: any,
        resourceStatus: any
    ) => {
        try {
            const response = await axiosInstance.post<any>(
                endpoints.dashboardEmployee.dashboardEmployeeIsImportant,
                {
                    isImportantStatus: isImportantStatus === CommonFlag.YES ? CommonFlag.NO : CommonFlag.YES,
                    resourceId: resourceId,
                    resourceStatus: resourceStatus,
                }
            );
            const res = response.data;
            if (res.rcode === 200) {
                if (onRefreshApi) {
                    onRefreshApi({});
                }
            }

        } catch (error) {
            console.log(error);
        }
    };

    const navigateToEmployeeForm = async () => {
        if(data.status === WorkflowStatus.APPROVED){
            navigate(`${ROUTES.EMPLOYEE_FORM}?mainTab=${activeTab}&approvedId=${data.id}`);
        }else{
            navigate(`${ROUTES.EMPLOYEE_FORM}?mainTab=${activeTab}&draftId=${data.id}`);
        }
    }

    const navigateToEmployeeDetail = async () => {
        if(data.status === WorkflowStatus.APPROVED){
            navigate(`${ROUTES.EMPLOYEE_DETAILS}?mainTab=${activeTab}&screenName=${EntityState.EMPLOYEE_APPROVED}&draftId=${data.id}&approvedId=${data.id}`);
        }else{
            navigate(`${ROUTES.EMPLOYEE_DETAILS_FORM}?mainTab=${activeTab}&draftId=${data.id}`);
        }
    }

    const navigateToNotes = async () => {
        navigate(`${ROUTES.EMPLOYEE_NOTES_DOCUMENT}?mainTab=${activeTab}&screenName=${EntityState.EMPLOYEE_APPROVED}&approvedId=${data.id}&entityType=${EntityType.EMPLOYEE_ENTITY_TYPE}&notesOrDoc=${UiLabel.NOTES}`)
    }

    const navigateToDocuments = async () => {
        navigate(`${ROUTES.EMPLOYEE_NOTES_DOCUMENT}?mainTab=${activeTab}&screenName=${EntityState.EMPLOYEE_APPROVED}&approvedId=${data.id}&entityType=${EntityType.EMPLOYEE_ENTITY_TYPE}&notesOrDoc=${UiLabel.DOCUMENTS}`)
    }

    const navigateToActivity = async () => {
        if(data.status === WorkflowStatus.APPROVED){
            navigate(`${ROUTES.RESOURCE_ENRICHMENT_ACTIVITY}?mainTab=${activeTab}&resourceType=${EntityState.EMPLOYEE_APPROVED}&resourceId=${data.id}`)
        }else{
            navigate(`${ROUTES.RESOURCE_ENRICHMENT_ACTIVITY}?mainTab=${activeTab}&resourceType=${EntityState.EMPLOYEE_DRAFT}&resourceId=${data.id}`)
        }
    }

    return (
        <div
            className={`customer-card ${isHovered ? "hovered" : ""}`}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => {
                setTimeout(() => {
                    if (!popoverOpen) {
                        setIsHovered(false);
                    }
                }, 100);
            }}
        >
            <div
                style={{
                    justifyContent: "space-between",
                    display: "flex",
                    alignItems: "center",
                    gap: "16px",
                }}
            >
                <CheckboxButton
                    value="1"
                    name="cardcheckbox"
                    checked={isChecked}
                    onChange={(value, checked) => setIsChecked(checked)}
                />
                <div className="top-row">
          <span
              className={styles.starIcon}
              onClick={(e) => {
                  e.stopPropagation();

                  setIsImportantApi(data.id, data.isImportant, data.status).then(
                      (r) => console.log(r)
                  );
              }}
          >
          {data.isImportant === CommonFlag.YES ? (
              <img src={StarFilled} alt="Starred" className={styles.tableStarRefreshIcon} />
          ) : (
              <img src={StarOutline} alt="Not Starred" className={styles.tableStarRefreshIcon}/>
          )}
        </span>
                    {data.status !== WorkflowStatus.CANCELLED && data.status !== WorkflowStatus.REJECTED&& data.status !== WorkflowStatus.APPROVED &&(
                        <TableActionsPopoverMenu
                        position="left"
                        trigger={
                            <div className={styles.starIcon}>
                                <img
                                    src={RefreshCircle}
                                    alt="More"
                                    className={styles.tableStarRefreshIcon}
                                />
                            </div>
                        }
                        onOpenChange={(open: boolean) => {
                            setPopoverOpen(open);
                            if (!open) {
                                setIsHovered(false);
                            } else {
                                setIsHovered(true);
                            }
                        }}
                    >
                        {getFilteredStatusOptions(data).map((val: any) => (
                            <div
                                onClick={(e) => {
                                    handleModalOpen(val.value)
                                }}
                            >
                                <div style={{justifyContent: "center"}}>{val.label}</div>
                            </div>
                        ))}
                    </TableActionsPopoverMenu>)}
                    <TableActionsPopoverMenu
                        position="left"
                        trigger={
                            <div className={styles.tableMenuIcon}>
                                <img src={MenuTable} alt="More" className={styles.tableMenuIcon} />
                            </div>
                        }
                        onOpenChange={(open) => {
                            setPopoverOpen(open);
                            if (!open) {
                                setIsHovered(false);
                            } else {
                                setIsHovered(true);
                            }
                        }}
                    >
                        {
                            (ownershipCode === UserRole.OWNER ||
                                ownershipCode === UserRole.EDITOR) &&
                            ![
                                WorkflowStatus.PENDING_FOR_APPROVAL,
                                WorkflowStatus.REJECTED,
                                WorkflowStatus.CANCELLED,
                            ].includes(data.status as WorkflowStatus) && (
                                <div onClick={navigateToEmployeeForm}>
                                    <img src={Pencil} alt="Edit" className="table-menu-icon" /> Edit
                                </div>
                            )
                        }
                        <div
                            onClick={navigateToEmployeeDetail}
                        >
                            <img src={Eye} alt="View" className="table-menu-icon" /> View
                        </div>
                        {
                                CheckRolesAccessForLoggedInUser([
                                                    NOTE_ADD_ROLE,
                                                ORG_ADMIN_ROLE,
                                            ]) &&
                        data.status === WorkflowStatus.APPROVED && (<div
                            onClick={navigateToNotes}
                        >
                            <img src={edit} alt="Delete" className="table-menu-icon"/> Add
                            Notes
                        </div>)}
                        {
                               CheckRolesAccessForLoggedInUser([
                                DOCUMENT_ADD_ROLE,
                                ORG_ADMIN_ROLE,
                            ]) &&
                        data.status === WorkflowStatus.APPROVED && (<div
                            onClick={navigateToDocuments}
                        >
                            <img src={AddDocument} alt="Delete" className="table-menu-icon"/> Add
                            Document
                        </div>)}
                        <div
                            onClick={navigateToActivity}
                        >
                            <img src={Eye} alt="Activities" className={styles.tableMenuIcon} />{" "}
                            Activities
                        </div>
                        {data.status === "APPROVED" && (
                            <div
                                onClick={() => {
                                    dashboardEmployeeUpdateActiveStatusApi(data.id, data?.isActive === WorkflowStatus.ACTIVE ? WorkflowStatus.INACTIVE : WorkflowStatus.ACTIVE);
                                }}
                            >
                                <div alt="View" className={styles.tableMenuIcon} />
                                {data?.isActive === WorkflowStatus.ACTIVE ? WorkflowStatusText.INACTIVE : WorkflowStatusText.ACTIVE}
                            </div>
                        )}
                    </TableActionsPopoverMenu>
                </div>
            </div>

            <div className="name-section">
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <div
                        className={styles.avatar}
                        style={{ backgroundColor: getNameColor(data.employeeName ?? "") }}
                    >
                        {getInitials(data.employeeName ?? "")}
                    </div>
                    <div className="info">
                        <div className="title">{data?.employeeName}</div>
                        <div className="title-container">
                            <div className="userId">{data.nickName}</div>
                        </div>
                    </div>
                </div>

                <StatusTag status={getStatusLabel(data.status) ?? "-"}>
                    {data.comment && (
                        <Tooltip content={data.comment} position="top">
                            <img src={InfoCircle} alt="Info" style={{ height: "15px" }} />
                        </Tooltip>
                    )}
                </StatusTag>
            </div>
            <div className="location-line">
                <div className="location">
                    <img src={LocationPin} alt="location" />
                    <div className="address">{data.registeredAddress ?? "-"}</div>
                </div>
                <div className="contactInfo-line">
                    {data?.phoneNumber && (
                        <Tooltip content={data?.phoneNumber} position="top">
                            <img src={CallCalling} alt="Info" className={styles.tableMenuIcon} />
                        </Tooltip>
                    )}
                    {data?.emailAddress && (
                        <Tooltip content={data?.emailAddress} position="top">
                            <img src={Sms} alt="Info" className={styles.tableMenuIcon} />
                        </Tooltip>
                    )}
                </div>
            </div>
            <div className="bottom-row">
                <div className="bottom-left">
                    <div className="userId">Aadhar Number</div>

                    <div className="gst">{data.aadharNumber === "" ?'-':data.aadharNumber}</div>
                </div>
                <div className="bottom-right">
                    <div className="userId">{STRINGS.PAN_NUMBER}</div>
                    <div className="gst">{data.panNumber === "" ?'-':data.panNumber}</div>
                </div>
            </div>
            <div className="bottom-row">
                <div className="bottom-left">
                    <div className="userId">Created Date</div>
                    <div className="gst">{moment(data.createdAt).format("DD MMM YYYY")}</div>
                </div>
                <div className="bottom-right">
                    <div className="userId">Balance</div>
                    <div className="gst">{formatAmount(data.openingBalance ?? 0) + ` ${data.openingBalanceType === "DEBIT" ?"DR": "CR"}` + "."}</div>
                </div>
            </div>
            {
                <PopupFormModal
                    title={titleMap[modalType]}
                    isActive={isModalOpen}
                    onCancel={() => {
                        handleModalCancel();
                    }}
                    onSubmit={handleModalFormSubmit}
                    submitText={submitTextMap[modalType]}
                    cancelText={WorkflowStatusText.BACK}
                    submitColor={submitColorMap[modalType]}
                    cancelColor={COLORS.CANCEL_BUTTON_COLOR}
                    maxLength={200}
                />
            }
        </div>
    );
};

export default EmployeeDetailCard;
