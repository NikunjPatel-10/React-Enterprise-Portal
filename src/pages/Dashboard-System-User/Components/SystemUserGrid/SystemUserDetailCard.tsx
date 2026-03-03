import React, {useEffect, useState} from "react";
import "../../../../shared/components/Cards/CustomerDetailCard/CustomerDetailCard.css";

import {
    Eye,
    MenuTable,
    Pencil,
    StarFilled,
    StarOutline
} from "../../../../shared/utilities/assets/shared.assets.ts";
import PopoverMenu from "../../../../shared/components/Popover/Popover.tsx";
import {SystemUserData} from "../../models/system-user.model.ts";
import {useNavigate, useSearchParams} from "react-router-dom";
import moment from "moment/moment";
import styles
    from "../../../../pages/Dashboard-Customer/Components/CustomerDetailCard/CustomerDetailCard.module.css";
import axiosInstance, {endpoints} from "../../../../utils/axios.ts";
import {getInitials, getNameColor} from "../../../../core/utilities/constants/core.constant.ts";
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";
import {CommonFlag, WorkflowStatus, WorkflowStatusText} from "../../../../core/utilities/enums/core.enum.ts";
import CheckboxButton from "../../../../shared/components/CheckBox/CheckBox.tsx";
import TableActionsPopoverMenu from "../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";

interface SystemUserDetailProps {
    data: SystemUserData;
    onRefreshApi?: () => void;
}

const SystemUserDetailCard: React.FC<SystemUserDetailProps> = ({data, onRefreshApi}: SystemUserDetailProps) => {
    const [isHovered, setIsHovered] = useState<boolean>(false);
    const [popoverOpen, setPopoverOpen] = useState<boolean>(false);
    const [isChecked, setIsChecked] = useState<boolean>(false);
    const [searchParams] = useSearchParams();
    const activeTab = searchParams.get("mainTab") || "Dashboard";
    // Close popover if it's open and card loses hover
    useEffect(() => {
        if (!isHovered && popoverOpen) {
            setPopoverOpen(false);
        }
    }, [isHovered, popoverOpen]);
    const navigate = useNavigate()


    const setIsImportantApi = async (systemUserId: any, isImportantStatus: any) => {
        try {
            const response = await axiosInstance.post<any>(endpoints.dashboardSystemUser.dashboardSystemUserIsImportant, {
                "isImportantStatus": isImportantStatus === CommonFlag.YES ? CommonFlag.NO : CommonFlag.YES,
                "systemUserId": systemUserId,
            });
            const res = response.data;
            if (res.rcode === 200) {
                if (onRefreshApi) {
                    onRefreshApi();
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
                    onRefreshApi();
                }
            }
        } catch (error) {
            console.log(error);
        }
    };

    const goToSystemUserPage = () => {
        navigate(`${ROUTES.EDIT_SYSTEM_USER}?mainTab=${activeTab}&systemUserId=${data.id}`)
    };

    const navigateToSystemUserDetail = async () => {
        navigate(`${ROUTES.SYSTEM_USER_DETAILS}?mainTab=${activeTab}&systemUserId=${data.id}`)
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
                        <div onClick={goToSystemUserPage}>
                            <img src={Pencil} alt="Edit" className="table-menu-icon"/> Edit
                        </div>
                        <div onClick={navigateToSystemUserDetail}>
                            <img src={Eye} alt="View" className="table-menu-icon"/> View
                        </div>
                        <div
                            onClick={() => {
                                systemUserUpdateActiveStatusApi(data.id, data?.isActive === WorkflowStatus.ACTIVE ? WorkflowStatus.INACTIVE : WorkflowStatus.ACTIVE).then(r => console.log(r));
                            }}
                        >
                            <div className={styles.tableMenuIcon}/>
                            {data?.isActive === WorkflowStatus.ACTIVE ? WorkflowStatusText.INACTIVE : WorkflowStatusText.ACTIVE}
                        </div>
                        <div
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate(ROUTES.RESOURCE_ENRICHMENT_ACTIVITY, {state: {customer: data}});
                            }}
                        >
                            <img src={Eye} alt="Activities" className={styles.tableMenuIcon} /> Activities
                        </div>
                    </TableActionsPopoverMenu>
                </div>
            </div>


            <div className="name-section">
                <div style={{display: "flex", alignItems: "center", gap: "16px"}}>
                    <div
                        className={styles.avatar}
                        style={{ backgroundColor: getNameColor(data.name ?? "") }}
                    >
                        {getInitials(data.name ?? "")}
                    </div>                    <div className="info">
                        <div className="userId">{data.email}</div>
                        <div style={{display: "flex", alignItems: "center"}}>
                            <div className="title">{data.name}</div>
                        </div>
                    </div>
                </div>
                <div className="status">{data.mobileNumber}</div>
            </div>

            <div className="location-line">
                <div>
                    {data?.branchList?.length ? (
                        (data.branchList.includes("ALL") ? ["ALL"] : data.branchList).map(
                            (branch: string, index: number) => (
                                <span
                                    key={index}
                                    className={'chip-branch'}
                                >
            {branch}
          </span>
                            )
                        )
                    ) : (
                        '-'
                    )}
                </div>
            </div>



            <div className="bottom-row" style={{paddingBottom: "6px"}}>
                <div className="bottom-left">
                    <div className="userId">Designation Name</div>
                    <div className="gst">{data.designationName ?? '-'}</div>
                </div>
                <div className="bottom-right">
                    <div className="userId">Department Name</div>
                    <div className="gst">{data.departmentName ?? '-'}</div>
                </div>
            </div>
            <div className="bottom-row">
                <div className="bottom-left">
                    <div className="userId">Created Date</div>
                    <div className="gst">{data.createdAt === '' ?'-':moment(data.createdAt).format("DD MMM YYYY")}</div>
                </div>
                <div className="bottom-right">
                    <div className="userId">Updated Date</div>
                    <div className="gst">{data.updatedAt === '' ?'-':moment(data.updatedAt).format("DD MMM YYYY")}</div>
                </div>
            </div>
        </div>
    );
};

export default SystemUserDetailCard;
