import  { useState } from "react";
import styles from "../../../Dashboard-Customer/Components/CustomerTable/CustomerTableRow/CustomerTableRow.module.css";

import {
  AddDocument, edit,
  Eye,
  InfoCircle,
  MenuTable,
  Pencil,
  RefreshCircle,
  StarFilled,
  StarOutline,
} from "../../../../shared/utilities/assets/shared.assets.ts";
import {useNavigate, useSearchParams} from "react-router-dom";
import moment from "moment";
import axiosInstance, { endpoints } from "../../../../utils/axios.ts";
import { getStatusLabel } from "../../../Branch-Form/utilities/services/branch-form.service.ts";
import { PopupFormModal } from "../../../../shared/components/Popups/Popups.ts";
import StatusTag from "../../../../shared/components/StatusTag/StatusTag.tsx";
import {
  CommonFlag,
  EntityState,
  EntityType,
  UiLabel,
  UserRole,
  WorkflowStatus,
  WorkflowStatusText
} from "../../../../core/utilities/enums/core.enum.ts";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";
import { COLORS } from "../../../../core/utilities/constants/colors.tsx";
import { getOwnershipCode } from "../../../../core/utilities/constants/CheckOwnership.tsx";
import { getFilteredStatusOptions } from "../../../../shared/utilities/functions/getFilteredStatusOptions.ts";
import Tooltip from "../../../../shared/components/Tooltip/Tooltip.tsx";
import {
  BRANCH_ACTIVE_STATUS_UPDATE,
  CheckRolesAccessForLoggedInUser, ORG_ADMIN_ROLE
} from "../../../../core/components/routes/RoleConstants.ts";
import {  DOCUMENT_ADD_ROLE, NOTE_ADD_ROLE } from "../../../../core/components/routes/RoleConstants.ts";
import TableActionsPopoverMenu from "../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";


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
const BranchTableRow = ({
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
  const navigate = useNavigate();
  const ownershipCode = getOwnershipCode(customer?.resourceOwnershipResponseDtos);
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
  

/**
 * Change status api
 * @param draftId 
 * @param status 
 * @param e 
 */
  const changeStatusApi = async (draftId: any, status: any, e: any) => {
    try {
      const response = await axiosInstance.post<any>(
        endpoints.dashboardBranch.dashboardBranchStatusChange,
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

  const dashboardBranchUpdateActiveStatusApi = async (
    branchId: any,
    status: any
  ) => {
    try {
      const response = await axiosInstance.post<any>(
        endpoints.dashboardBranch.dashboardBranchUpdateActiveStatus,
        {
          status: status,
          branchId: branchId,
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
    setModalType(type);
    setIsModalOpen(true);
  };

  const handleModalFormSubmit = (e:any) => {
    if((customer.status === WorkflowStatus.LOOKING_FOR_MORE || customer.status === WorkflowStatus.REJECTED) && e !== ""){
      changeStatusApi(customer.id, modalType, e);
    }
    else {
      changeStatusApi(customer.id, modalType, e);
    }
  };

  const handleModalCancel = () => {
    setIsModalOpen(false);
  };

      const navigateToBranchForm = async () => {
        if(customer.status === WorkflowStatus.APPROVED){
          navigate(`${ROUTES.BRANCH_FORM}?mainTab=${activeTab}&approvedId=${customer.id}`);
        }else{
          navigate(`${ROUTES.BRANCH_FORM}?mainTab=${activeTab}&draftId=${customer.id}`);
        }
      }
  
      const navigateToBranchDetail = async () => {
        if(customer.status === WorkflowStatus.APPROVED){
          navigate(`${ROUTES.BRANCH_DETAILS}?mainTab=${activeTab}&screenName=${EntityState.BRANCH_APPROVED}&draftId=${customer.id}&approvedId=${customer.id}`);
        }else{
          navigate(`${ROUTES.BRANCH_DETAILS_FORM}?mainTab=${activeTab}&draftId=${customer.id}`);
        }
      }
  
      const navigateToNotes = async () => {
        navigate(`${ROUTES.BRANCH_NOTES_DOCUMENT}?mainTab=${activeTab}&screenName=${EntityState.BRANCH_APPROVED}&approvedId=${customer.id}&entityType=${EntityType.BRANCH_ENTITY_TYPE}&notesOrDoc=${UiLabel.NOTES}`)
      }
  
      const navigateToDocuments = async () => {
        navigate(`${ROUTES.BRANCH_NOTES_DOCUMENT}?mainTab=${activeTab}&screenName=${EntityState.BRANCH_APPROVED}&approvedId=${customer.id}&entityType=${EntityType.BRANCH_ENTITY_TYPE}&notesOrDoc=${UiLabel.DOCUMENTS}`)
      }

      const navigateToActivity = async () => {
        if(customer.status === WorkflowStatus.APPROVED){
          navigate(`${ROUTES.RESOURCE_ENRICHMENT_ACTIVITY}?mainTab=${activeTab}&resourceType=${EntityState.BRANCH_APPROVED}&resourceId=${customer.id}`)
        }else{
          navigate(`${ROUTES.RESOURCE_ENRICHMENT_ACTIVITY}?mainTab=${activeTab}&resourceType=${EntityState.BRANCH_DRAFT}&resourceId=${customer.id}`)
        }
      }


  const renderActionIcons = () => {
    return (
      <div>
        {customer.status !== WorkflowStatus.CANCELLED && customer.status !== WorkflowStatus.REJECTED&& customer.status !== WorkflowStatus.APPROVED && (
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
                <div style={{justifyContent: "center"}}>{data.label}</div>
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
           containerClass=".dynamic-table-section"
        >
          {(ownershipCode === UserRole.OWNER ||
                  ownershipCode === UserRole.EDITOR) &&
              ![
                WorkflowStatus.PENDING_FOR_APPROVAL,
                WorkflowStatus.REJECTED,
                WorkflowStatus.CANCELLED,
              ].includes(customer.status as WorkflowStatus) && (
                  <div onClick={navigateToBranchForm}>
                    <img src={Pencil} alt="Edit" className={styles.tableMenuIcon} />
                    Edit
                  </div>
              )}

          <div
            onClick={navigateToBranchDetail}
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
            <img src={edit} alt="Delete" className="table-menu-icon"/> Add
            Notes
          </div>)}
          {
               CheckRolesAccessForLoggedInUser([
                DOCUMENT_ADD_ROLE,
                ORG_ADMIN_ROLE,
            ]) &&
          customer.status === WorkflowStatus.APPROVED && (<div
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
          {customer.status === WorkflowStatus.APPROVED && CheckRolesAccessForLoggedInUser([
            BRANCH_ACTIVE_STATUS_UPDATE,
            ORG_ADMIN_ROLE,
          ]) && (ownershipCode === UserRole.OWNER ||
              ownershipCode === UserRole.EDITOR) && (
            <div
              onClick={() => {
                dashboardBranchUpdateActiveStatusApi(customer.id, customer?.isActive === WorkflowStatus.ACTIVE ? WorkflowStatus.INACTIVE : WorkflowStatus.ACTIVE);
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
        endpoints.dashboardBranch.dashboardBranchIsImportant,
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
          {customer.branchCode ?? "-"}
        </td>
        <td className={styles.dashboardTableCell}>
          {customer.branchTitle ?? "-"}
        </td>
        <td className={styles.dashboardTableCell}>
          {customer.gstNumber === "" ?'-':customer.gstNumber ?? "-"}
        </td>
        <td className={styles.dashboardTableCell}>
          {customer.panNumber === "" ?'-':customer.panNumber ?? "-"}
        </td>
        <td className={styles.dashboardTableCell}>
          {customer.registeredAddress
    ? `${customer.registeredAddress.slice(0, 40)}${customer.registeredAddress.length > 40 ? "..." : ""}`
    : "-"}
        </td>
        <td className={styles.dashboardTableCell}>
          <StatusTag status={getStatusLabel(customer.status) ?? "-"}>
            {customer.comment && (
                <Tooltip content={[customer.comment]} position="top">
                  <img src={InfoCircle} alt="Info" style={{ height: "15px" }}/>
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
          className={`${styles.menuOption} ${
            isRowActive() ? styles.visible : ""
          }`}
          style={{ height: rowHeights[index] - 1 || "100%" }}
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

export default BranchTableRow;
