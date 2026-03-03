"use client";

import {useState} from "react";
import styles
    from "../../../../shared/components/Table/components/CustomerTable/CustomerTableRow/CustomerTableRow.module.css";

import PopoverMenu from "../../../../shared/components/Popover/Popover.tsx";
import {
    Eye,
    MenuTable,
    Pencil,
    StarFilled,
    StarOutline
} from "../../../../shared/utilities/assets/shared.assets.ts";
import moment from "moment/moment";
import axiosInstance, {endpoints} from "../../../../utils/axios.ts";
import {useNavigate, useSearchParams} from "react-router-dom";
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";
import {
    EntityState,
    EntityType,
    WorkflowStatus,
    WorkflowStatusText
} from "../../../../core/utilities/enums/core.enum.ts";
import TableActionsPopoverMenu from "../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";

const SystemUserTableRow = ({
                                customer,
                                index,
                                rowRefs,
                                rowHeights,
                                onRowClick,
                                popoverOpenRow,
                                setPopoverOpenRow,
                                onRefreshApi,
                            }:any) => {
    const [hoveredRow, setHoveredRow] = useState<number | null>(null);
    const  navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const activeTab = searchParams.get("mainTab") || "Dashboard";
    const setIsImportantApi = async (systemUserId: any, isImportantStatus: any) => {
        try {
            const response = await axiosInstance.post<any>(endpoints.dashboardSystemUser.dashboardSystemUserIsImportant, {
                "isImportantStatus": isImportantStatus === 'YES' ? "NO" : "YES",
                "systemUserId": systemUserId,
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
    const systemUserUpdateActiveStatusApi = async (systemUserId: any, status: any) => {
        try {
            const response = await axiosInstance.post<any>(endpoints.dashboardSystemUser.dashboardSystemUserUpdateActiveStatus, {
                "activeStatus": status,
                "systemUserId": systemUserId,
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


    const goToSystemUserPage = () => {
        navigate(`${ROUTES.EDIT_SYSTEM_USER}?mainTab=${activeTab}&systemUserId=${customer.id}`)
    };

    const navigateToSystemUserDetail = async () => {
        navigate(`${ROUTES.SYSTEM_USER_DETAILS}?mainTab=${activeTab}&systemUserId=${customer.id}`)
    };

    const navigateToActivity = async () => {
        navigate(`${ROUTES.RESOURCE_ENRICHMENT_ACTIVITY}?mainTab=${activeTab}&resourceType=${EntityState.TENENT_USER}&resourceId=${customer.id}`)
    }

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
                    containerClass={styles.tableSection}
                >
                    <div
                        onClick={goToSystemUserPage}
                    >
                        <img src={Pencil} alt="Edit" className={styles.tableMenuIcon}/>Edit
                    </div>
                    <div
                        onClick={navigateToSystemUserDetail}
                    >
                        <img src={Eye} alt="View" className={styles.tableMenuIcon}/>View
                    </div>
                    <div
                        onClick={() => {
                            systemUserUpdateActiveStatusApi(customer.id, customer?.isActive === WorkflowStatus.ACTIVE ? WorkflowStatus.INACTIVE : WorkflowStatus.ACTIVE).then(r => console.log(r));
                        }}
                    >
                        <div className={styles.tableMenuIcon}/>
                        {customer?.isActive === WorkflowStatus.ACTIVE ? WorkflowStatusText.INACTIVE : WorkflowStatusText.ACTIVE}
                    </div>
                     <div
                         onClick={navigateToActivity}
          >
              <img src={Eye} alt="Activities" className={styles.tableMenuIcon} /> Activities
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
            data-customer={JSON.stringify(customer)}
        >
            <td className={styles.starColumn}>
        <span
            className={styles.starIcon}
            onClick={(e) => {
                e.stopPropagation();
                setIsImportantApi(customer.id, customer.isImportant).then(r => console.log(r));
            }}
        >
          {customer.isImportant === 'YES' ? (
              <img src={StarFilled} alt="Starred"/>
          ) : (
              <img src={StarOutline} alt="Not Starred"/>
          )}
        </span>
            </td>
            <td className={styles.dashboardTableCell}>{customer.name ?? '-'}</td>
            <td className={styles.dashboardTableCell}>{customer.email ?? '-'}</td>
            <td className={styles.dashboardTableCell}>{customer.mobileNumber ?? '-'}</td>
            <td className={styles.dashboardTableCell} style={{textAlign:'center'}}>{customer.designationName ?? '-'}</td>
            <td className={styles.dashboardTableCell} style={{textAlign:'center'}}>{customer.departmentName ?? '-'}</td>
            <td className={styles.dashboardTableCell}>
                    <div>{moment(customer.createdAt).format("DD MMM YYYY")}</div>
                    <div>{moment(customer.createdAt).format("hh:mm A")}</div>

            </td>
            <td className={styles.dashboardTableCell} style={{textAlign:'center'}}>{customer.createdBy ?? '-'}</td>
            <td className={styles.dashboardTableCell}>
                
                    <div>{moment(customer.updatedAt).format("DD MMM YYYY")}</div>
                    <div>{moment(customer.updatedAt).format("hh:mm A")}</div>
               
            </td>
            <td className={styles.dashboardTableCell} style={{textAlign:'center'}}>
                    {customer.updatedBy ?? '-'}
            </td>
            <div
                className={`${styles.menuOption} ${isRowActive() ? styles.visible : ""}`}
                style={{height: rowHeights[index] || "100%"}}
            >
                {renderActionIcons()}
            </div>
        </tr>
    );
};

export default SystemUserTableRow;