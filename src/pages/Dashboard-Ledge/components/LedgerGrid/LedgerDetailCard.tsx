import React, { useEffect, useState } from "react";
import './LedgerDetailCard.css'
import {
    AddDocument,
    CheckedBox,
    Delete, edit,
    Eye,
    LocationPin,
    MenuTable,
    Pencil,
    RefreshCircle,
    StarFilled,
    StarOutline,
} from "../../../../shared/utilities/assets/shared.assets.ts";
import CheckboxButton from "../../../../shared/components/CheckBox/CheckBox.tsx";

import SelectPopover from "../../../../shared/components/Popover/SelectPopover.tsx";
import { useNavigate, useSearchParams } from "react-router-dom";
import axiosInstance, { endpoints } from "../../../../utils/axios.ts";
import moment from "moment";
import { ILedgerAccount } from "../../models/ledger.model.ts";
import { getStatusLabel } from "../LedgerTable/LedgerTableRow.tsx";
import StatusTag from "../../../../shared/components/StatusTag/StatusTag.tsx";
import { PopupFormModal } from "../../../../shared/components/Popups/Popups.ts";
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";
import {CommonFlag, WorkflowStatus, WorkflowStatusText} from "../../../../core/utilities/enums/core.enum.ts";
import styles from "../LedgerTable/LedgerTableRow.module.css";
import {getInitials, getNameColor} from "../../../../core/utilities/constants/core.constant.ts";
import TableActionsPopoverMenu from "../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";

interface LedgerDetailProps {
    data: ILedgerAccount;
    onRefreshApi?: () => void;
}

const changeStatusOptions = [
    { value: 'ACTIVE', label: 'Active' },
    { value: 'INACTIVE', label: 'In Active' },
];

const LedgerDetailCard: React.FC<LedgerDetailProps> = ({ data, onRefreshApi }) => {
    const [isChecked, setIsChecked] = useState<boolean>(false);
    const [isHovered, setIsHovered] = useState<boolean>(false);
    const [popoverOpen, setPopoverOpen] = useState<boolean>(false);
    const [modalType, setModalType] = useState<"accept" | "reject" | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const activeTab = searchParams.get("mainTab") || "Dashboard";
    const handleModalOpen = (type: "accept" | "reject") => {
        setModalType(type);
        setIsModalOpen(true);
    };

    const handleModalCancel = () => {
        setIsModalOpen(false);
        setModalType(null);
    };

    const handleModalFormSubmit = (reason: string) => {
        console.log(`${modalType?.toUpperCase()} Reason:`, reason);
        setIsModalOpen(false);
        setModalType(null);
    };

    const handleStatusSelect = (value: string) => {
        dashboardLedgerUpdateActiveStatusApi(data.ledgerAccountId, value);
    };


    const dashboardLedgerUpdateActiveStatusApi = async (ledgerAccountId: any, status: any) => {
        try {
            const response = await axiosInstance.post<any>(
                endpoints.dashboardLedger.dashboardLedgerUpdateActiveStatus,
                {
                    status: status,
                    ledgerAccountId: ledgerAccountId,
                }
            );
            const res = response.data;
            if (res.rcode === 200 && onRefreshApi) {
                onRefreshApi();
            }
        } catch (error) {
            console.log(error);
        }
    };

    const setIsImportantApi = async (ledgerAccountId: any, isImportantStatus: any) => {
        try {
            const response = await axiosInstance.post<any>(endpoints.dashboardLedger.dashboardLedgerIsImportant, {
                "isImportantStatus": isImportantStatus === CommonFlag.YES ? CommonFlag.NO : CommonFlag.YES,
                "ledgerAccountId": ledgerAccountId,
            });
            const res = response.data;
            if (res.rcode === 200 && onRefreshApi) {
                onRefreshApi();
            }
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        if (!isHovered && popoverOpen) {
            setPopoverOpen(false);
        }
    }, [isHovered, popoverOpen]);

    const balanceFormatted = (balance: number | undefined) =>
        balance !== undefined
            ? `₹ ${Math.abs(balance).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
              })} ${balance < 0 ? "Dr." : "Cr."}`
            : "-";

    const [date] = moment(data.createdAt).format("DD MMM YYY");

    const goToLedgerPage = () => {
        navigate(`${ROUTES.CREATE_LEDGER}?mainTab=${activeTab}&ledgerId=${data.ledgerAccountId}`)
    };

    const navigateToLedgerDetail = async () => {
        navigate(`${ROUTES.VIEW_LEDGER}?mainTab=${activeTab}&ledgerId=${data.ledgerAccountId}`)
    };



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
            <div className="top-row">
                <CheckboxButton
                    value="1"
                    name="cardcheckbox"
                    checked={isChecked}
                    onChange={(value, checked) => setIsChecked(checked)}
                />

                <div style={{
                    justifyContent: "space-between",
                    display: "flex",
                    alignItems: "center",
                    gap: "16px",
                }}>
                    <span
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsImportantApi(data.ledgerAccountId, data.isImportant);
                        }}
                    >
                        {data.isImportant === "YES" ? (
                            <img src={StarFilled} alt="Starred" className="important-icon" width={24} height={24} />
                        ) : (
                            <img src={StarOutline} alt="Not Starred" className="important-icon" width={24} height={24} />
                        )}
                    </span>

                    <SelectPopover
                        border={true}
                        trigger={
                            <button className="menu-button">
                                <img src={RefreshCircle} alt="More" className="table-menu-icon" />
                            </button>
                        }
                        position="left"
                        options={changeStatusOptions}
                        onSelect={(value) => handleStatusSelect(value)}
                    />

                    <TableActionsPopoverMenu
                        position="left"
                        trigger={
                            <button className="menu-button">
                                <img src={MenuTable} alt="More" className="table-menu-icon" />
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
                        <div
                            onClick={goToLedgerPage}
                        >
                            <img src={Pencil} alt="Edit" className="table-menu-icon" /> Edit
                        </div>
                        <div
                            onClick={navigateToLedgerDetail}
                        >
                            <img src={Eye} alt="View" className="table-menu-icon" /> View
                        </div>
                        <div
                            onClick={() => {
                                dashboardLedgerUpdateActiveStatusApi(data.ledgerAccountId, data?.isActive === WorkflowStatus.ACTIVE ? WorkflowStatus.INACTIVE : WorkflowStatus.ACTIVE);
                            }}
                        >
                            <div alt="View" className={styles.tableMenuIcon}/>
                            {data?.isActive === WorkflowStatus.ACTIVE ? WorkflowStatusText.INACTIVE : WorkflowStatusText.ACTIVE}
                        </div>
                    </TableActionsPopoverMenu>
                </div>
            </div>

            <div className="name-section">
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <div
                        className='avatar'
                        style={{ backgroundColor: getNameColor(data.accountName ?? "") }}
                    >
                        {getInitials(data.accountName ?? "")}
                    </div>
                    <div className="info">
                        <div className="title">{data?.accountName}</div>
                    </div>
                </div>
                <div className="">
                    <StatusTag status={data.activeStatus} />
                    </div>
            </div>

            <div className="location-line">
                <div className="account-type">
               
                    <span style={{display: "inline-block"}}>Type: </span> {data.accountType ?? "-"}
                </div>
            </div>

            <div className="bottom-row">
                <div className="bottom-left">
                    <div className="gst">Code: {data.accountCode ?? "-"}</div>
                    <div className="date">Created: {moment(data.createdAt).format("DD MMM YYYY")}</div>
                    <div className="gst">By: {data.createdBy ?? "-"}</div>
                </div>
                <div className="bottom-right">
                    <p>Opening Balance</p>
                    <span>{balanceFormatted(data.openingBalance)}</span>
                    <p>Current Balance</p>
                    <span>{balanceFormatted(data.currentBalance)}</span>
                </div>
            </div>

            <PopupFormModal
                title={modalType === "accept" ? "Approve Ledger" : "Reject Ledger"}
                isActive={isModalOpen}
                onCancel={handleModalCancel}
                onSubmit={handleModalFormSubmit}
                submitText={modalType === "accept" ? "Approve" : "Reject"}
                cancelText="Cancel"
                submitColor={modalType === "accept" ? "#3AA76D" : "#EF4444"}
                cancelColor="#7E22CE"
                maxLength={200}
            />
        </div>
    );
};

export default LedgerDetailCard;