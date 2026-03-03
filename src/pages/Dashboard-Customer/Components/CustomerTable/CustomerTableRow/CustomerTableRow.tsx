
import { useState } from "react";
import styles from "./CustomerTableRow.module.css";

import {useNavigate, useSearchParams} from "react-router-dom";
import moment from "moment";
import PopoverMenu from "../../../../../shared/components/Popover/Popover.tsx";
import axiosInstance, { endpoints } from "../../../../../utils/axios.ts";
import {
    RefreshCircle,
    MenuTable,
    Pencil,
    Eye,
    StarFilled,
    StarOutline, InfoCircle, AddDocument, edit,
} from "../../../../../shared/utilities/assets/shared.assets.ts";
import StatusTag from "../../../../../shared/components/StatusTag/StatusTag.tsx";
import { getStatusLabel } from "../../../../Branch-Form/utilities/services/branch-form.service.ts";
import { getOwnershipCode } from "../../../../../core/utilities/constants/CheckOwnership.tsx";
import {
    CommonFlag, EntityJsonKey, EntityState, EntityType, TabName, UiLabel,
    UserRole,
    WorkflowStatus, WorkflowStatusText,
} from "../../../../../core/utilities/enums/core.enum.ts";
import { COLORS } from "../../../../../core/utilities/constants/colors.tsx";
import { ROUTES } from "../../../../../core/utilities/constants/routes.tsx";
import { getFilteredStatusOptions } from "../../../../../shared/utilities/functions/getFilteredStatusOptions.ts";
import { PopupFormModal } from "../../../../../shared/components/Popups/Popups.ts";
import Tooltip from "../../../../../shared/components/Tooltip/Tooltip.tsx";
import { CheckRolesAccessForLoggedInUser, DOCUMENT_ADD_ROLE, NOTE_ADD_ROLE, ORG_ADMIN_ROLE } from "../../../../../core/components/routes/RoleConstants.ts";
import NewTooltip from "../../../../../shared/components/Tooltip/NewToolTip/NewTooltip.tsx";
import TableActionsPopoverMenu from "../../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";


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

const CustomerTableRow = ({
    customer,
    index,
    rowRefs,
    rowHeights,
    onRowClick,
    setCustomers,
    popoverOpenRow,
    setPopoverOpenRow,
    onRefreshApi,
}: any) => {
    const [hoveredRow, setHoveredRow] = useState<number | null>(null);
    const [modalType, setModalType] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const ownershipCode = getOwnershipCode(customer?.resourceOwnershipResponseDtos);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const activeTab = searchParams.get("mainTab") || "Dashboard";
    const toggleStar = () => {
        const updatedCustomers = [
            ...rowRefs.current.map((_, i) => ({
                ...(rowRefs.current[i]?.dataset.customer
                    ? JSON.parse(rowRefs.current[i]?.dataset.customer)
                    : customer),
            })),
        ];
        updatedCustomers[index].Important = !updatedCustomers[index].Important;
        setCustomers(updatedCustomers);
    };

    const changeStatusApi = async (draftId: any, status: any, e: any) => {
        try {
            const response = await axiosInstance.post<any>(
                endpoints.dashboardCustomer.dashboardCustomerStatusChange,
                {
                    status: status,
                    draftId: draftId,
                    comment: e,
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

    const dashboardCustomerUpdateActiveStatusApi = async (
        customerId: any,
        status: any
    ) => {
        try {
            const response = await axiosInstance.post<any>(
                endpoints.dashboardCustomer.dashboardCustomerUpdateActiveStatus,
                {
                    status: status,
                    customerId: customerId,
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



    const handleModalOpen = (type: any) => {
        if (type) {
            setModalType(type);
            setIsModalOpen(true);
            setPopoverOpenRow(null);
        }
    };

    const handleModalFormSubmit = (e: any) => {
        if ((customer.status === WorkflowStatus.LOOKING_FOR_MORE || customer.status === WorkflowStatus.REJECTED) && e !== "") {
            changeStatusApi(customer.id, modalType, e);
        } else {
            changeStatusApi(customer.id, modalType, e);
        }

    };

    const handleModalCancel = () => {
        setIsModalOpen(false);
    };


    const navigateToCustomerForm = async () => {
        if(customer.status === WorkflowStatus.APPROVED){
            navigate(`${ROUTES.CUSTOMER_FORM}?mainTab=${activeTab}&approvedId=${customer.id}`);
        }else{
            navigate(`${ROUTES.CUSTOMER_FORM}?mainTab=${activeTab}&draftId=${customer.id}`);
        }
    }

    const navigateToCustomerDetail = async () => {
        if(customer.status === WorkflowStatus.APPROVED){
            navigate(`${ROUTES.CUSTOMER_DETAILS}?mainTab=${activeTab}&screenName=${EntityState.CUSTOMER_APPROVED}&draftId=${customer.id}&approvedId=${customer.id}`);
        }else{
            navigate(`${ROUTES.CUSTOMER_DETAILS_FORM}?mainTab=${activeTab}&draftId=${customer.id}`);
        }
    }

    const navigateToNotes = async () => {
        navigate(`${ROUTES.CUSTOMER_NOTES_DOCUMENT}?mainTab=${activeTab}&screenName=${EntityState.CUSTOMER_APPROVED}&approvedId=${customer.id}&entityType=${EntityType.CUSTOMER_ENTITY_TYPE}&notesOrDoc=${UiLabel.NOTES}`)
    }

    const navigateToDocuments = async () => {
        navigate(`${ROUTES.CUSTOMER_NOTES_DOCUMENT}?mainTab=${activeTab}&screenName=${EntityState.CUSTOMER_APPROVED}&approvedId=${customer.id}&entityType=${EntityType.CUSTOMER_ENTITY_TYPE}&notesOrDoc=${UiLabel.DOCUMENTS}`)
    }

    const navigateToActivity = async () => {
        if(customer.status === WorkflowStatus.APPROVED){
            navigate(`${ROUTES.RESOURCE_ENRICHMENT_ACTIVITY}?mainTab=${activeTab}&resourceType=${EntityState.CUSTOMER_APPROVED}&resourceId=${customer.id}`)
        }else{
            navigate(`${ROUTES.RESOURCE_ENRICHMENT_ACTIVITY}?mainTab=${activeTab}&resourceType=${EntityState.CUSTOMER_DRAFT}&resourceId=${customer.id}`)
        }
    }

    const renderActionIcons = () => {
        return (
            <div>
                {customer.status !== WorkflowStatus.CANCELLED && customer.status !== WorkflowStatus.REJECTED && customer.status !== "APPROVED" && (
                    <TableActionsPopoverMenu
                        position="left"
                        index={index}
                        trigger={
                            <div className={styles.menuButton}>
                                <img
                                    src={RefreshCircle}
                                    alt="More"
                                    className={styles.tableMenuIcon}
                                />
                            </div>
                        }
                        onOpenChange={(isOpen: boolean, id: number) => {
                            setPopoverOpenRow(isOpen ? id : null);

                        }}
                    >
                        {getFilteredStatusOptions(customer).map((data: any) => (
                            <div
                                key={data.value}
                                onClick={(e) => {
                                    handleModalOpen(data.value);
                                }}
                            >
                                <div style={{ justifyContent: "center" }}>{data.label}</div>
                            </div>
                        ))}
                    </TableActionsPopoverMenu>)}
                <TableActionsPopoverMenu
                    position="left"
                    index={index}
                    trigger={
                        <div className={styles.menuButton}>
                            <img
                                src={MenuTable}
                                alt="More"
                                className={styles.tableMenuIcon}
                            />
                        </div>
                    }
                    onOpenChange={(isOpen: boolean, id: number) => {
                        setPopoverOpenRow(isOpen ? id : null);
                       
                    }}
                >
                    {(ownershipCode === UserRole.OWNER ||
                            ownershipCode === UserRole.EDITOR) &&
                        ![
                            WorkflowStatus.PENDING_FOR_APPROVAL,
                            WorkflowStatus.REJECTED,
                            WorkflowStatus.CANCELLED,
                        ].includes(customer.status as WorkflowStatus) && (
                            <div onClick={navigateToCustomerForm}>
                                <img src={Pencil} alt="Edit" className={styles.tableMenuIcon} />
                                Edit
                            </div>
                        )}

                    <div
                        onClick={navigateToCustomerDetail}
                    >
                        <img src={Eye} alt="View" className={styles.tableMenuIcon} />
                        View
                    </div>
                    { 
                     CheckRolesAccessForLoggedInUser([
                        NOTE_ADD_ROLE,
                    ORG_ADMIN_ROLE,
                ]) &&
                     customer.status === WorkflowStatus.APPROVED && (<div
                        onClick={navigateToNotes}
                    >
                        <img src={edit} alt="Delete" className={styles.tableMenuIcon} />{" "}
                        Add Notes
                    </div>)}
                    {
                           CheckRolesAccessForLoggedInUser([
                    DOCUMENT_ADD_ROLE,
                    ORG_ADMIN_ROLE,
                ]) &&
                    customer.status === WorkflowStatus.APPROVED && (<div
                        onClick={navigateToDocuments}
                    >
                        <img src={AddDocument} alt="Delete" className={styles.tableMenuIcon} />{" "}
                        Add Document
                    </div>)}
                    <div
                        onClick={navigateToActivity}
                    >
                        <img src={Eye} alt="Activities" className={styles.tableMenuIcon} />{" "}
                        Activities
                    </div>
                    {customer.status === WorkflowStatus.APPROVED && (
                        <div
                            onClick={() => {
                                dashboardCustomerUpdateActiveStatusApi(customer.id, customer?.isActive === WorkflowStatus.ACTIVE ? WorkflowStatus.INACTIVE : WorkflowStatus.ACTIVE);
                            }}
                        >
                            <div alt="View" className={styles.tableMenuIcon} />
                            {customer?.isActive === WorkflowStatus.ACTIVE ? WorkflowStatusText.INACTIVE : WorkflowStatusText.ACTIVE}
                        </div>
                    )}
                </TableActionsPopoverMenu>
            </div>
        );
    };

    const handleRowClick = () => {
        if (onRowClick) {
            onRowClick({});
        }
    };

    const isRowActive = () => {
        const active = popoverOpenRow === index || hoveredRow === index;
        return active;
    };

    const setIsImportantApi = async (
        resourceId: any,
        isImportantStatus: any,
        resourceStatus: any
    ) => {
        try {
            const response = await axiosInstance.post<any>(
                endpoints.dashboardCustomer.dashboardCustomerIsImportant,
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

    return (
        <>
            <tr
                ref={(el) => (rowRefs.current[index] = el)}
                onMouseEnter={(e) => {
                    e.stopPropagation();
                    if (popoverOpenRow === null) {
                        setHoveredRow(index);
                    }
                }}
                onMouseLeave={(e) => {
                    e.stopPropagation();
                    setHoveredRow(null);
                }}
                onClick={handleRowClick}
                className={isRowActive() ? styles.hovered : ""}
                data-customer={JSON.stringify(customer)}
            >
                <td className={styles.starColumn}>
                    <span
                        className={styles.starIcon}
                        onClick={(e) => {
                            e.stopPropagation();
                            toggleStar();
                        }}
                    >
                        <span
                            className={styles.starIcon}
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsImportantApi(
                                    customer.id,
                                    customer.isImportant,
                                    customer.status
                                ).then((r) => console.log(r));
                            }}
                        >
                            {customer.isImportant === CommonFlag.YES ? (
                                <img src={StarFilled} alt="Starred" />
                            ) : (
                                <img src={StarOutline} alt="Not Starred" />
                            )}
                        </span>
                    </span>
                </td>
                <td className={styles.dashboardTableCell}>
                    {customer.nickName ?? "-"}
                </td>
                <td className={styles.dashboardTableCell}>
                    {customer.legalName ?? "-"}
                </td>
                <td className={styles.dashboardTableCell}>
                    {customer.gstNumber === "" ? '-' : customer.gstNumber ?? "-"}
                </td>
                <td className={styles.dashboardTableCell}>
                    {customer.panNumber === "" ? '-' : customer.panNumber ?? "-"}
                </td>
                <td className={styles.dashboardTableCell}>
                    {customer.businessNature === "" ? '-' : customer.businessNature ?? "-"}
                </td>
                <td className={styles.dashboardTableCell}>
                    <StatusTag status={getStatusLabel(customer.status) ?? "-"}>
                        {customer.comment && (
                            <Tooltip content={[customer.comment]} position="top" >
                                <img src={InfoCircle} alt="Info" style={{ height: "15px" }} />
                            </Tooltip>
                        )}
                    </StatusTag>
                </td>
                <td className="dashboard-table-cell">
                    <div>
                        <div>{moment(customer.createdAt).format("DD MMM YYYY")}</div>
                        <div>{moment(customer.createdAt).format("hh:mm A")}</div>
                    </div>
                </td>
                <td className={styles.dashboardTableCell}>
                    {customer.createdBy ?? "-"}
                </td>
                <td className="dashboard-table-cell">
                    <div>
                        <div>{moment(customer.updatedAt).format("DD MMM YYYY")}</div>
                        <div>{moment(customer.updatedAt).format("hh:mm A")}</div>
                    </div>
                </td>
                <td className={styles.dashboardTableCell}>
                    {customer.updatedBy ?? "-"}
                </td>
                <div
                    className={`${styles.menuOption} ${isRowActive() ? styles.visible : ""
                        }`}
                    style={{ height: rowHeights[index] - 1 || "100%" }}
                    title='Actions'
                >
                    {renderActionIcons()}
                </div>
            </tr>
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
        </>
    );
};

export default CustomerTableRow;
