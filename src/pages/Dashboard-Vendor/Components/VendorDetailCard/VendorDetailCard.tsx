import  {useEffect, useState} from "react";
import "../../../../shared/components/Cards/CustomerDetailCard/CustomerDetailCard.css";

import {
    AddDocument, CallCalling, edit,
    Eye, InfoCircle, LocationPin,
    MenuTable,
    Pencil,
    RefreshCircle, Sms,
    StarFilled,
    StarOutline,
} from "../../../../shared/utilities/assets/shared.assets.ts";
import PopoverMenu from "../../../../shared/components/Popover/Popover.tsx";
import {useNavigate, useSearchParams} from "react-router-dom";
import axiosInstance, {endpoints} from "../../../../utils/axios.ts";
import styles from "./VendorDetailCard.module.css";
import {getStatusLabel} from "../../../Branch-Form/utilities/services/branch-form.service.ts";
import { VendorData} from "./../../models/vendor.model.ts";
import Tooltip from "../../../../shared/components/Tooltip/Tooltip.tsx";
import StatusTag from "../../../../shared/components/StatusTag/StatusTag.tsx";
import {formatAmount, getInitials, getNameColor} from "../../../../core/utilities/constants/core.constant.ts";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";
import {
    EntityJsonKey,
    EntityType,
    WorkflowStatus,
    EntityState,
    NotesDocText,
    WorkflowStatusText,
    UserRole,
    CommonFlag, UiLabel
} from "../../../../core/utilities/enums/core.enum.ts";
import { COLORS } from "../../../../core/utilities/constants/colors.tsx";
import { getOwnershipCode } from "../../../../core/utilities/constants/CheckOwnership.tsx";
import { getFilteredStatusOptions } from "../../../../shared/utilities/functions/getFilteredStatusOptions.ts";
import { PopupFormModal } from "../../../../shared/components/Popups/Popups.ts";
import moment from "moment";
import CheckboxButton from "../../../../shared/components/CheckBox/CheckBox.tsx";
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";
import { CheckRolesAccessForLoggedInUser, DOCUMENT_ADD_ROLE, NOTE_ADD_ROLE, ORG_ADMIN_ROLE } from "../../../../core/components/routes/RoleConstants.ts";
import TableActionsPopoverMenu from "../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";

interface VendorDetailProps {
    data: VendorData;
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


const VendorDetailCard = ({data, onRefreshApi}: VendorDetailProps) => {
    const [isHovered, setIsHovered] = useState<boolean>(false);
    const [popoverOpen, setPopoverOpen] = useState<boolean>(false);
    const ownershipCode = getOwnershipCode(data?.resourceOwnershipResponseDtos);
    const navigate = useNavigate();
    const [isChecked, setIsChecked] = useState<boolean>(false);
    const [searchParams] = useSearchParams();
    const activeTab = searchParams.get("mainTab") || "Dashboard";
    const [modalType, setModalType] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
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
        if ((data.status === WorkflowStatus.LOOKING_FOR_MORE || data.status === WorkflowStatus.REJECTED) && e !== "") {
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
                endpoints.dashboardVendor.dashboardVendorStatusChange,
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

    const dashboardVendorUpdateActiveStatusApi = async (
        vendorId: any,
        status: any
    ) => {
        try {
            const response = await axiosInstance.post<any>(
                endpoints.dashboardVendor.dashboardVendorUpdateActiveStatus,
                {
                    status: status,
                    vendorId: vendorId,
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
                endpoints.dashboardVendor.dashboardVendorIsImportant,
                {
                    isImportantStatus: isImportantStatus === "YES" ? "NO" : "YES",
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


    const navigateToVendorForm = async () => {
        if(data.status === WorkflowStatus.APPROVED){
            navigate(`${ROUTES.VENDOR_FORM}?mainTab=${activeTab}&approvedId=${data.id}`);
        }else{
            navigate(`${ROUTES.VENDOR_FORM}?mainTab=${activeTab}&draftId=${data.id}`);
        }
    }

    const navigateToVendorDetail = async () => {
        if(data.status === WorkflowStatus.APPROVED){
            navigate(`${ROUTES.VENDOR_DETAILS}?mainTab=${activeTab}&screenName=${EntityState.VENDOR_APPROVED}&draftId=${data.id}&approvedId=${data.id}`);
        }else{
            navigate(`${ROUTES.VENDOR_DETAILS_FORM}?mainTab=${activeTab}&draftId=${data.id}`);
        }
    }

    const navigateToNotes = async () => {
        navigate(`${ROUTES.VENDOR_NOTES_DOCUMENT}?mainTab=${activeTab}&screenName=${EntityState.VENDOR_APPROVED}&approvedId=${data.id}&entityType=${EntityType.VENDOR_ENTITY_TYPE}&notesOrDoc=${UiLabel.NOTES}`)
    }

    const navigateToDocuments = async () => {
        navigate(`${ROUTES.VENDOR_NOTES_DOCUMENT}?mainTab=${activeTab}&screenName=${EntityState.VENDOR_APPROVED}&approvedId=${data.id}&entityType=${EntityType.VENDOR_ENTITY_TYPE}&notesOrDoc=${UiLabel.DOCUMENTS}`)
    }

    const navigateToActivity = async () => {
        if(data.status === WorkflowStatus.APPROVED){
            navigate(`${ROUTES.RESOURCE_ENRICHMENT_ACTIVITY}?mainTab=${activeTab}&resourceType=${EntityState.VENDOR_APPROVED}&resourceId=${data.id}`)
        }else{
            navigate(`${ROUTES.RESOURCE_ENRICHMENT_ACTIVITY}?mainTab=${activeTab}&resourceType=${EntityState.VENDOR_DRAFT}&resourceId=${data.id}`)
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
                    {data.status !== WorkflowStatus.CANCELLED && data.status !== WorkflowStatus.REJECTED && data.status !== WorkflowStatus.APPROVED && (
                        <TableActionsPopoverMenu
                            position="left"
                            trigger={
                                <div className={styles.tableStarRefreshIcon}>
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
                            <button className="menu-button">
                                <img src={MenuTable} alt="More" className={styles.tableMenuIcon} />
                            </button>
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
                                <div onClick={navigateToVendorForm}>
                                    <img src={Pencil} alt="Edit" className="table-menu-icon" /> Edit
                                </div>
                            )
                        }
                        <div
                            onClick={navigateToVendorDetail}
                        >
                            <img src={Eye} alt="View" className="table-menu-icon"/> View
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
                        <img src={Eye} alt="Activities" className={styles.tableMenuIcon}/>{" "}
                        Activities
                    </div>
                    {data.status === WorkflowStatus.APPROVED && (
                            <div
                                onClick={() => {
                                    dashboardVendorUpdateActiveStatusApi(data.id, data?.isActive === WorkflowStatus.ACTIVE ? WorkflowStatus.INACTIVE : WorkflowStatus.ACTIVE);
                                }}
                            >
                                <div alt="View" className={styles.tableMenuIcon}/>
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
                        style={{ backgroundColor: getNameColor(data.legalName ?? "") }}
                    >
                        {getInitials(data.legalName ?? "")}
                    </div>
                    <div className="info">
                        <div className="userId">{data.nickName}</div>
                        <div className="title-container">
                            <div className="title">{data.legalName}</div>
                        </div>
                    </div>
                </div>
                <StatusTag status={getStatusLabel(data.status) ?? "-"}>
                    {data.comment && (
                        <Tooltip content={data.comment} position="top">
                            <img src={InfoCircle} alt="Info" style={{height: "15px"}}/>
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
                    {data.phoneNumber && (
                        <Tooltip content={data.phoneNumber} position="top">
                            <img src={CallCalling} alt="Info" className={styles.tableMenuIcon} />
                        </Tooltip>
                    )}
                    {data.emailAddress && (
                        <Tooltip content={data.emailAddress} position="top">
                            <img src={Sms} alt="Info" className={styles.tableMenuIcon} />
                        </Tooltip>
                    )}
                </div>
            </div>
            <div className="bottom-row">
                <div className="bottom-left">
                    <div className="userId">{STRINGS.GST_NUMBER}</div>

                    <div className="gst">{data.gstNumber === "" ?'-':data.gstNumber}</div>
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
            {(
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
            )}

        </div>
    );
};

export default VendorDetailCard;
