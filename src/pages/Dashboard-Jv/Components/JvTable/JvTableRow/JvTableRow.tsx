
import { useState } from "react";
import styles from "./JvTableRow.module.css";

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
    CommonFlag, EntityState, EntityType, UiLabel,
    UserRole,
    WorkflowStatus, WorkflowStatusText,
} from "../../../../../core/utilities/enums/core.enum.ts";
import { COLORS } from "../../../../../core/utilities/constants/colors.tsx";
import { ROUTES } from "../../../../../core/utilities/constants/routes.tsx";
import { getFilteredStatusOptions } from "../../../../../shared/utilities/functions/getFilteredStatusOptions.ts";
import { PopupFormModal } from "../../../../../shared/components/Popups/Popups.ts";
import Tooltip from "../../../../../shared/components/Tooltip/Tooltip.tsx";
import {
    CheckRolesAccessForLoggedInUser,
    DOCUMENT_ADD_ROLE,
    NOTE_ADD_ROLE,
    ORG_ADMIN_ROLE
} from "../../../../../core/components/routes/RoleConstants.ts";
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

const JvTableRow = ({
    jvData,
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
    const ownershipCode = getOwnershipCode(jvData?.resourceOwnershipResponseDtos);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const activeTab = searchParams.get("mainTab") || "Dashboard";
    const toggleStar = () => {
        const updatedCustomers = [
            ...rowRefs.current.map((_, i) => ({
                ...(rowRefs.current[i]?.dataset.customer
                    ? JSON.parse(rowRefs.current[i]?.dataset.customer)
                    : jvData),
            })),
        ];
        updatedCustomers[index].Important = !updatedCustomers[index].Important;
        setCustomers(updatedCustomers);
    };

    const changeStatusApi = async (draftId: any, status: any, e: any) => {
        try {
            const response = await axiosInstance.post<any>(
                endpoints.jvFormApis.journalChangeStatus,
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
                endpoints.jvFormApis.jvUpdateActiveStatus,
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
        if ((jvData.status === WorkflowStatus.LOOKING_FOR_MORE || jvData.status === WorkflowStatus.REJECTED) && e !== "") {
            changeStatusApi(jvData.id, modalType, e);
        } else {
            changeStatusApi(jvData.id, modalType, e);
        }

    };

    const handleModalCancel = () => {
        setIsModalOpen(false);
    };


    const navigateToCustomerForm = async () => {
        if(jvData.status === WorkflowStatus.APPROVED){
            navigate(`${ROUTES.JV_FORM}?mainTab=${activeTab}&approvedId=${jvData.id}`);
        }else{
            navigate(`${ROUTES.JV_FORM}?mainTab=${activeTab}&draftId=${jvData.id}`);
        }
    }

    const navigateToCustomerDetail = async () => {
        if(jvData.status === WorkflowStatus.APPROVED){
            navigate(`${ROUTES.jv_DETAILS}?mainTab=${activeTab}&screenName=${EntityState.JOURNAL_APPROVED}&draftId=${jvData.id}&approvedId=${jvData.id}`);
        }else{
            navigate(`${ROUTES.jv_DETAILS_FORM}?mainTab=${activeTab}&draftId=${jvData.id}`);
        }
    }

    const navigateToNotes = async () => {
        navigate(`${ROUTES.jv_NOTES_DOCUMENT}?mainTab=${activeTab}&screenName=${EntityState.JOURNAL_APPROVED}&approvedId=${jvData.id}&notesOrDoc=${UiLabel.NOTES}`)
    }

    const navigateToDocuments = async () => {
        navigate(`${ROUTES.jv_NOTES_DOCUMENT}?mainTab=${activeTab}&screenName=${EntityState.JOURNAL_APPROVED}&approvedId=${jvData.id}&notesOrDoc=${UiLabel.DOCUMENTS}`)
    }

    const navigateToActivity = async () => {
        if(jvData.status === WorkflowStatus.APPROVED){
            navigate(`${ROUTES.RESOURCE_ENRICHMENT_ACTIVITY}?mainTab=${activeTab}&resourceType=${EntityState.JOURNAL_APPROVED}&resourceId=${jvData.id}`)
        }else{
            navigate(`${ROUTES.RESOURCE_ENRICHMENT_ACTIVITY}?mainTab=${activeTab}&resourceType=${EntityState.JOURNAL_DRAFT}&resourceId=${jvData.id}`)
        }
    }

    const renderActionIcons = () => {
        return (
            <div>
                {jvData.status !== WorkflowStatus.CANCELLED && jvData.status !== WorkflowStatus.REJECTED && jvData.status !== "APPROVED" && (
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
                        {getFilteredStatusOptions(jvData).map((data: any) => (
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
                    {
                        (ownershipCode === UserRole.OWNER ||
                            ownershipCode === UserRole.EDITOR) &&
                        ![
                            WorkflowStatus.PENDING_FOR_APPROVAL,
                            WorkflowStatus.REJECTED,
                            WorkflowStatus.CANCELLED,
                        ].includes(jvData.status as WorkflowStatus) && (
                            <div onClick={navigateToCustomerForm}>
                                <img src={Pencil} alt="Edit" className={styles.tableMenuIcon} />
                                Edit
                            </div>
                        )
                    }

                    <div
                        onClick={navigateToCustomerForm}
                    >
                        <img src={Eye} alt="View" className={styles.tableMenuIcon} />
                        View
                    </div>
                    {
                        CheckRolesAccessForLoggedInUser([
                            NOTE_ADD_ROLE,
                            ORG_ADMIN_ROLE,
                        ]) &&
                        jvData.status === WorkflowStatus.APPROVED && (<div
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
                        jvData.status === WorkflowStatus.APPROVED && (<div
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
                    {jvData.status === WorkflowStatus.APPROVED && (
                        <div
                            onClick={() => {
                                dashboardCustomerUpdateActiveStatusApi(jvData.id, jvData?.isActive === WorkflowStatus.ACTIVE ? WorkflowStatus.INACTIVE : WorkflowStatus.ACTIVE);
                            }}
                        >
                            <div alt="View" className={styles.tableMenuIcon} />
                            {jvData?.isActive === WorkflowStatus.ACTIVE ? WorkflowStatusText.INACTIVE : WorkflowStatusText.ACTIVE}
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
                endpoints.jvFormApis.jvIsImportant,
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
                data-customer={JSON.stringify(jvData)}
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
                                    jvData.id,
                                    jvData.isImportant,
                                    jvData.status
                                ).then((r) => console.log(r));
                            }}
                        >
                            {jvData.isImportant === CommonFlag.YES ? (
                                <img src={StarFilled} alt="Starred" />
                            ) : (
                                <img src={StarOutline} alt="Not Starred" />
                            )}
                        </span>
                    </span>
                </td>
                <td className={styles.dashboardTableCell}>
                    {moment(jvData.journalDate).format("DD MMM YYYY") ?? "-"}
                </td>
                <td className={styles.dashboardTableCell}>
                    {jvData.narration === '' ?'-':jvData.narration ?? "-"}
                </td>
                <td className={styles.dashboardTableCell}>
                    {jvData.amount === "" ? '-' : jvData.amount ?? "-"}
                </td>
                <td className={styles.dashboardTableCell}>
                    {jvData.voucherType === "" ? '-' : jvData.voucherType ?? "-"}
                </td>
                <td className={styles.dashboardTableCell}>
                    {jvData.voucherNumber === "" ? '-' : jvData.voucherNumber ?? "-"}
                </td>
                <td className={styles.dashboardTableCell}>
                    <StatusTag status={getStatusLabel(jvData.status) ?? "-"}>
                        {jvData.comment && (
                            <Tooltip content={[jvData.comment]} >
                                <img src={InfoCircle} alt="Info" style={{ height: "15px" }} />
                            </Tooltip>
                        )}
                    </StatusTag>
                </td>
                <td className={styles.dashboardTableCell}>
                    {jvData.isActive === "" ? '-' : jvData.isActive ?? "-"}
                </td>
                <td className={styles.dashboardTableCell}>
                    <div>
                        <div>{moment(jvData.createdAt).format("DD MMM YYYY")}</div>
                        <div>{moment(jvData.createdAt).format("hh:mm A")}</div>
                    </div>
                </td>
                <td className={styles.dashboardTableCell}>
                    {jvData.createdBy ?? "-"}
                </td>
                <td className={styles.dashboardTableCell}>
                    <div>
                        <div>{moment(jvData.updatedAt).format("DD MMM YYYY")}</div>
                        <div>{moment(jvData.updatedAt).format("hh:mm A")}</div>
                    </div>
                </td>
                <td className={styles.dashboardTableCell}>
                    {jvData.updatedBy ?? "-"}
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

export default JvTableRow;
