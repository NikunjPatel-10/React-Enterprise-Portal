"use client";

import {useState} from "react";
import  styles from './StockCategorySetupListTableRow.module.css'

import PopoverMenu from "../../../../../shared/components/Popover/Popover";
import {MenuTable, Pencil, Eye} from "../../../../../shared/utilities/assets/shared.assets";
import {StockCategory} from "../../../utilities/services/stock-category.service";
import {
    CheckRolesAccessForLoggedInUser,
    ORG_ADMIN_ROLE, STOCK_CATEGORY_GETBYID_ROLE,STOCK_CATEGORY_ADD_ROLE
} from "../../../../../core/components/routes/RoleConstants.ts";
import moment from "moment/moment";
import TableActionsPopoverMenu from "../../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";

interface StockCategoryTableRowProps {
    category: StockCategory;
    index: number;
    rowRefs: React.MutableRefObject<(HTMLTableRowElement | null)[]>;
    rowHeights: number[];
    onRowClick?: (rowData: StockCategory) => void;
    onEdit?: (rowData: StockCategory) => void;
    onView?: (rowData: StockCategory) => void;
    popoverOpenRow: number | null;
    setPopoverOpenRow: React.Dispatch<React.SetStateAction<number | null>>;
}

const StockCategorySetupListTableRow = ({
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

    const renderActionIcons = () => {
        return (
            <div>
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
                        if (isOpen) {
                            setHoveredRow(null);
                        }
                    }}
                >
                    {CheckRolesAccessForLoggedInUser([STOCK_CATEGORY_ADD_ROLE, ORG_ADMIN_ROLE]) && (
                        <div
                            onClick={(e) => {
                                e.stopPropagation();
                                onEdit?.(category);
                            }}
                        >
                            <img src={Pencil} alt="Edit" className={styles.tableMenuIcon}/> Edit
                        </div>
                    )}
                    {CheckRolesAccessForLoggedInUser([STOCK_CATEGORY_GETBYID_ROLE, ORG_ADMIN_ROLE]) &&(<div
                        onClick={(e) => {
                            e.stopPropagation();
                            onView?.(category);
                        }}
                    >
                        <img src={Eye} alt="Edit" className={styles.tableMenuIcon}/> View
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
            <td className={styles.dashboardTableCell}>{category.categoryName}</td>
            <td className={styles.dashboardTableCell}>
                {category.isLedgerAccRequired ? "Yes" : "No"}
            </td>
            <td className={styles.dashboardTableCell}>{category.isActive ? 'Active' : 'Inactive'}</td>
            <td className={styles.dashboardTableCell}>{category.description ??'-'}</td>
            <td className="dashboard-table-cell">
                <div>
                    <div>{moment(category.createdAt).format("DD MMM YYYY")}</div>
                    <div>{moment(category.createdAt).format("hh:mm A")}</div>
                </div>
            </td>
            <td className="dashboard-table-cell">{category.createdBy}</td>
            <td className="dashboard-table-cell">
                <div>
                    <div>{moment(category.updatedAt).format("DD MMM YYYY")}</div>
                    <div>{moment(category.updatedAt).format("hh:mm A")}</div>
                </div>
            </td>
            <td className="dashboard-table-cell">{category.updatedBy}</td>
            <div
                className={`${styles.menuOption} ${isRowActive() ? styles.visible : ""}`}
                style={{height: rowHeights[index] || "100%"}}
            >
                {renderActionIcons()}
            </div>
        </tr>
    );
};

export default StockCategorySetupListTableRow;
