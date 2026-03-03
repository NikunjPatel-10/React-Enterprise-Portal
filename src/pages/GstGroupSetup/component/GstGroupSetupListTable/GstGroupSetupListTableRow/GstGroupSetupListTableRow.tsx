"use client";

import { useState } from "react";
import styles from './GstGroupSetupListTableRow.module.css'
import './ConditionsTooltip.css'

import PopoverMenu from "../../../../../shared/components/Popover/Popover";
import { MenuTable, Pencil, Eye, InfoCircle } from "../../../../../shared/utilities/assets/shared.assets";
import { GstGroupModelList } from "../../../utilities/services/gst-group.service.tsx";
import {
    CheckRolesAccessForLoggedInUser,
    ORG_ADMIN_ROLE, STOCK_CATEGORY_GETBYID_ROLE, STOCK_CATEGORY_ADD_ROLE
} from "../../../../../core/components/routes/RoleConstants.ts";
import moment from "moment/moment";
import Tooltip from "../../../../../shared/components/Tooltip/Tooltip";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "../../../../../core/utilities/constants/routes.tsx";
import TableActionsPopoverMenu from "../../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";

interface StockCategoryTableRowProps {
    category: GstGroupModelList;
    index: number;
    rowRefs: React.MutableRefObject<(HTMLTableRowElement | null)[]>;
    rowHeights: number[];
    onRowClick?: (rowData: GstGroupModelList) => void;
    onEdit?: (rowData: GstGroupModelList) => void;
    onView?: (rowData: GstGroupModelList) => void;
    popoverOpenRow: number | null;
    setPopoverOpenRow: React.Dispatch<React.SetStateAction<number | null>>;
}

const GstGroupSetupListTableRow = ({
    category,
    index,
    rowRefs,
    rowHeights,
    onRowClick,
    onEdit,
    onView,
    popoverOpenRow,
    setPopoverOpenRow,
}: StockCategoryTableRowProps) => {
    const [hoveredRow, setHoveredRow] = useState<number | null>(null);
    const navigate = useNavigate()

    const renderActionIcons = () => {
        return (
            <div>
                <TableActionsPopoverMenu
                    position="left"
                    index={index}
                    trigger={
                        <div className={styles.menuButton}>
                            <img src={MenuTable} alt="More" className={styles.tableMenuIcon} />
                        </div>
                    }
                    onOpenChange={(isOpen: boolean, id: number) => {
                        setPopoverOpenRow(isOpen ? id : null);
                        if (isOpen) {
                            setHoveredRow(null);
                        }
                    }}
                
                >
                    {CheckRolesAccessForLoggedInUser([STOCK_CATEGORY_ADD_ROLE, ORG_ADMIN_ROLE]) && (
                        <div
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate(`${ROUTES.UPDATE_GST_GROUP_SETUP}?gstGroupId=${category.groupId}`);
                                // onEdit?.(category);
                            }}
                        >
                            <img src={Pencil} alt="Edit" className={styles.tableMenuIcon} /> Edit
                        </div>
                    )}
                    {CheckRolesAccessForLoggedInUser([STOCK_CATEGORY_GETBYID_ROLE, ORG_ADMIN_ROLE]) && (<div
                        onClick={(e) => {
                            e.stopPropagation();
                            navigate(`${ROUTES.VIEW_GST_GROUP_SETUP}?gstGroupId=${category.groupId}`);
                            // onView?.(category);
                        }}
                    >
                        <img src={Eye} alt="Edit" className={styles.tableMenuIcon} /> View
                    </div>)}
                </TableActionsPopoverMenu>
            </div>
        );
    };

    const handleRowClick = () => {
        if (onRowClick) {
            onRowClick(category);
        }
    };

    const isRowActive = () => {
        return popoverOpenRow === index || hoveredRow === index;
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
            data-category={JSON.stringify(category)}
        >
            <td className={styles.dashboardTableCell}>{category.groupName}</td>
            <td className={styles.dashboardTableCell}>{category.isActive ? 'Active' : 'In Active'}</td>
            <td className={styles.dashboardTableCell}>{category.description ?? '-'}</td>
            <td className={styles.dashboardTableCell}>{category.systemGroup ? 'Yes' : 'No'}</td>
            <td className="dashboard-table-cell">
                <div>
                    <div>{moment(category.createdAt).format("DD MMM YYYY")}</div>
                    <div>{moment(category.createdAt).format("hh:mm A")}</div>
                </div>
            </td>
            <td className="dashboard-table-cell">{category.createdBy === null ?'-':category.createdBy}</td>
            <td className="dashboard-table-cell">
                <div>
                    <div>{moment(category.updatedAt).format("DD MMM YYYY")}</div>
                    <div>{moment(category.updatedAt).format("hh:mm A")}</div>
                </div>
            </td>
            <td className="dashboard-table-cell">{category.updatedBy === null ?'-':category.updatedBy}</td>
            <td className="dashboard-table-cell">
                {(category as any).conditions && (category as any).conditions.length > 0 ? (
                    <Tooltip
                    
                        content={
                            <div className="conditionsTooltip">
                                <h4>Conditions</h4>
                                <table className="conditionsTable">
                                    <thead>
                                        <tr>
                                            <th>Operator</th>
                                            <th>Priority</th>
                                            <th>Amount</th>
                                            <th>Status</th>
                                            <th>Tax</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {(category as any).conditions.map((condition: any, idx: number) => (
                                            <tr key={idx} style={{ textAlign: 'center' }}>
                                                <td>{condition.operator}</td>
                                                <td>{condition.priority}</td>
                                                <td>{condition.amount}</td>
                                                <td>{condition.isActive ? 'Active' : 'Inactive'}</td>
                                                <td>{condition.taxMasterName || '-'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        }
                        position="left"
                    >
                        <div className="infoIconWrapper">
                            <img src={InfoCircle} alt="Info" className="infoIcon" />
                        </div>
                    </Tooltip>
                ) : (
                    "-"
                )}
            </td>
            <div
                className={`${styles.menuOption} ${isRowActive() ? styles.visible : ""}`}
                style={{ height: rowHeights[index] || "100%" }}
            >
                {renderActionIcons()}
            </div>
        </tr>
    );
};

export default GstGroupSetupListTableRow;
