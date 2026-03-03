"use client";

import { useState } from "react";
import styles from './LedgerTableRow.module.css'
import PopoverMenu from "../../../../shared/components/Popover/Popover.tsx";
import { Eye, MenuTable, Pencil, RefreshCircle, StarFilled, StarOutline } from "../../../../shared/utilities/assets/shared.assets.ts";
import {useNavigate, useSearchParams} from "react-router-dom";
import moment from "moment";
import axiosInstance, { endpoints } from "../../../../utils/axios.ts";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";
import {CommonFlag, WorkflowStatus, WorkflowStatusText} from "../../../../core/utilities/enums/core.enum.ts";
import TableActionsPopoverMenu from "../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";

const statusOptions = [
    { value: 'ACTIVE', label: 'Active' },
    { value: 'INACTIVE', label: 'In Active' },
];

export function getStatusLabel(value: string): string {
    const option = statusOptions.find(opt => opt.value === value);
    return option ? option.label : value;
}

const LedgerTableRow = ({
    ledger,
    index,
    rowRefs,
    rowHeights,
    onRowClick,
    popoverOpenRow,
    setPopoverOpenRow,
    onRefreshApi,
}:any) => {
    const [hoveredRow, setHoveredRow] = useState<number | null>(null);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const activeTab = searchParams.get("mainTab") || "Dashboard";

    const toggleStar = () => {
        const updatedCustomers = [...rowRefs.current.map((_, i) => ({
            ...rowRefs.current[i]?.dataset.ledger
                ? JSON.parse(rowRefs.current[i]?.dataset.ledger)
                : ledger,
        }))];
        updatedCustomers[index].isImportant = !updatedCustomers[index].isImportant;
    };

    const dashboardLedgerUpdateActiveStatusApi = async (ledgerAccountId: any, status: any) => {
        try {
            const response = await axiosInstance.post<any>(endpoints.dashboardLedger.dashboardLedgerUpdateActiveStatus, {
                "status": status,
                "ledgerAccountId": ledgerAccountId,
            });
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

    const setIsImportantApi = async (ledgerAccountId: any, isImportantStatus: any) => {
        try {
            const response = await axiosInstance.post<any>(endpoints.dashboardLedger.dashboardLedgerIsImportant, {
                "isImportantStatus": isImportantStatus === CommonFlag.YES ? CommonFlag.NO : CommonFlag.YES,
               "ledgerAccountId": ledgerAccountId,
            });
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


    const goToLedgerPage = () => {
        navigate(`${ROUTES.CREATE_LEDGER}?mainTab=${activeTab}&ledgerId=${ledger.ledgerAccountId}`)
    };

    const navigateToLedgerDetail = async () => {
        navigate(`${ROUTES.VIEW_LEDGER}?mainTab=${activeTab}&ledgerId=${ledger.ledgerAccountId}`)
    };

    const renderActionIcons = () => {
        return (
            <div>
                <TableActionsPopoverMenu
                    position="left"
                    index={index}
                    trigger={
                        <div className={styles.menuButton}>
                            <img src={RefreshCircle} alt="More" className={styles.tableMenuIcon}/>
                        </div>
                    }
                    onOpenChange={(isOpen: boolean, id: number) => {
                        setPopoverOpenRow(isOpen ? id : null);
                       
                    }}
                >
                    {statusOptions.map((data: any) => (
                        <div
                            key={data.value}
                            onClick={() => {
                                dashboardLedgerUpdateActiveStatusApi(ledger.ledgerAccountId, data.value);
                            }}
                        >
                            <div style={{justifyContent: 'center'}}>{data.label}</div>
                        </div>
                    ))}
                </TableActionsPopoverMenu>
                <TableActionsPopoverMenu
                    position="left"
                    index={index}
                    trigger={
                        <div className={styles.menuButton}>
                            <img src={MenuTable} alt="More" className={styles.tableMenuIcon}/>
                        </div>
                    }
                    onOpenChange={(isOpen: boolean, id: number) => {
                        setPopoverOpenRow(isOpen ? id : null);
                       
                    }}
                >
                    <div
                        onClick={goToLedgerPage}
                    >
                        <img src={Pencil} alt="Edit" className={styles.tableMenuIcon}/>Edit
                    </div>
                    <div
                        onClick={navigateToLedgerDetail}
                    >
                        <img src={Eye} alt="View" className={styles.tableMenuIcon}/>View
                    </div>
                    <div
                        onClick={() => {
                            dashboardLedgerUpdateActiveStatusApi(ledger.ledgerAccountId, ledger?.isActive === WorkflowStatus.ACTIVE ? WorkflowStatus.INACTIVE : WorkflowStatus.ACTIVE);
                        }}
                    >
                        <div alt="View" className={styles.tableMenuIcon}/>
                        {ledger?.isActive === WorkflowStatus.ACTIVE ? WorkflowStatusText.INACTIVE : WorkflowStatusText.ACTIVE}
                    </div>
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

    return (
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
                if (popoverOpenRow === null) {
                    setHoveredRow(null);
                }
            }}
            onClick={handleRowClick}
            className={isRowActive() ? styles.hovered : ""}
            data-ledger={JSON.stringify(ledger)}
        >
            <td className={styles.starColumn}>
                <span
                    className={styles.starIcon}
                    onClick={(e) => {
                        e.stopPropagation();
                        toggleStar();
                        setIsImportantApi(ledger.ledgerAccountId, ledger.isImportant);
                    }}
                >
                    {ledger.isImportant === CommonFlag.YES ? (
                        <img src={StarFilled} alt="Starred"/>
                    ) : (
                        <img src={StarOutline} alt="Not Starred"/>
                    )}
                </span>
            </td>
            <td className={styles.dashboardTableCell}>{ledger.accountName ?? '-'}</td>
            <td className={styles.dashboardTableCell}>{ledger.accountCode ?? '-'}</td>
            <td className={styles.dashboardTableCell}>{ledger.openingBalance ?? '-'}</td>
            <td className={styles.dashboardTableCell}>{ledger.currentBalance ?? '-'}</td>
            <td className={styles.dashboardTableCell}>{ledger.accountType ?? '-'}</td>
            <td className={styles.dashboardTableCell}>{getStatusLabel(ledger.activeStatus) ?? '-'}</td>
            <td className={styles.dashboardTableCell}>
                <div>
                    <div>{moment(ledger.createdAt).format("DD MMM YYYY")}</div>
                    <div>{moment(ledger.createdAt).format("hh:mm A")}</div>
                </div>
            </td>
            <td className={styles.dashboardTableCell}>{ledger.createdBy ?? '-'}
            </td><td className={styles.dashboardTableCell}>
                <div>
                    <div>{moment(ledger.updatedAt).format("DD MMM YYYY")}</div>
                    <div>{moment(ledger.updatedAt).format("hh:mm A")}</div>
                </div>
            </td>
            <td className={styles.dashboardTableCell}>{ledger.updatedBy ?? '-'}</td>
            <div
                className={`${styles.menuOption} ${isRowActive() ? styles.visible : ""}`}
                style={{height: rowHeights[index] || "100%"}}>
                {renderActionIcons()}
            </div>
        </tr>
    );
};

export default LedgerTableRow;