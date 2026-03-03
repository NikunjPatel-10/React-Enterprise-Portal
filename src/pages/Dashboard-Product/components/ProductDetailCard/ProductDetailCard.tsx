import { useEffect, useState } from "react";
import {
  AddDocument,
  edit,
  Eye,
  InfoCircle, 
  MenuTable,
  Pencil,
  RefreshCircle,
  StarFilled,
  StarOutline
} from "../../../../shared/utilities/assets/shared.assets.ts";
import PopoverMenu from "../../../../shared/components/Popover/Popover.tsx";
import {useNavigate, useSearchParams} from "react-router-dom";
import axiosInstance, { endpoints } from "../../../../utils/axios.ts";
import styles from "./ProductDetailCard.module.css";
import { getStatusLabel } from "../../../Branch-Form/utilities/services/branch-form.service.ts";
import Tooltip from "../../../../shared/components/Tooltip/Tooltip.tsx";
import StatusTag from "../../../../shared/components/StatusTag/StatusTag.tsx";
import {
  getInitials,
  getNameColor,
  statusOptions,
} from "../../../../core/utilities/constants/core.constant.ts";
import { PopupFormModal } from "../../../../shared/components/Popups/Popups.ts";
import {
  CommonFlag,
  EntityState,
  EntityType,
  UiLabel,
  WorkflowStatus,
  WorkflowStatusText,
} from "../../../../core/utilities/enums/core.enum.ts";
import { COLORS } from "../../../../core/utilities/constants/colors.tsx";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";

import CheckboxButton from "../../../../shared/components/CheckBox/CheckBox.tsx";
import { CheckRolesAccessForLoggedInUser, DOCUMENT_ADD_ROLE, NOTE_ADD_ROLE, ORG_ADMIN_ROLE } from "../../../../core/components/routes/RoleConstants.ts";
import TableActionsPopoverMenu from "../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";

interface ProductDetailProps {
  data: any;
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

const ProductDetailCard = ({ data, onRefreshApi }: ProductDetailProps) => {
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [popoverOpen, setPopoverOpen] = useState<boolean>(false);
  const [modalType, setModalType] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();
  // const ownershipCode = getOwnershipCode(data?.resourceOwnershipResponseDtos);
  const [isChecked, setIsChecked] = useState<boolean>(false);
    const statusData = ["APPROVED", "LOOKING_FOR_MORE", "REJECTED"];
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get("mainTab") || "Dashboard";
  // Close popover if it's open and card loses hover
  useEffect(() => {
    if (!isHovered && popoverOpen) {
      setPopoverOpen(false);
    }
  }, [isHovered, popoverOpen]);

  const changeStatusApi = async (draftId: string, status: string, comment: string) => {
    try {
      const response = await axiosInstance.post<any>(
        endpoints.product.changeStatus,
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
          onRefreshApi();
        }
      }
    } catch (error) {
      console.log(error);
    }
  };


  const getFilteredStatusOptions = () => {
    if (data.status === WorkflowStatus.PENDING_FOR_APPROVAL) {
      return statusOptions.filter((option) => statusData.includes(option.value));
    } else if (
      data.status === WorkflowStatus.DRAFT ||
      data.status === WorkflowStatus.LOOKING_FOR_MORE
    ) {
      return statusOptions.filter((option: any) =>
        [WorkflowStatus.CANCELLED].includes(option.value)
      );
    }
    return statusOptions;
  };

  const handleModalOpen = (type: string) => {
    if (type) {
      setModalType(type);
      setIsModalOpen(true);
      setPopoverOpen(null);
    }
  };

  const handleModalFormSubmit = (comment: string) => {
    console.log("prouct data", data)
    if (
      (data.status === WorkflowStatus.LOOKING_FOR_MORE ||
        data.status === WorkflowStatus.REJECTED) &&
      comment !== ""
    ) {
      changeStatusApi(data.draftId, modalType!, comment);
    } else {
      changeStatusApi(data.draftId, modalType!, comment);
    }
  };

  const handleModalCancel = () => {
    setIsModalOpen(false);
  };

  const navigateToProductForm = async () => {
    navigate(`${ROUTES.PRODUCT_FORM}?mainTab=${activeTab}&approvedId=${data.approvedId}&draftId=${data.draftId}`, {
      state: {
        productData: data,
      },
    });
  };

  const navigateToProductDetail = async () => {
    if(data.status === WorkflowStatus.APPROVED){
      navigate(`${ROUTES.PRODUCT_DETAIL}?mainTab=${activeTab}&screenName=${EntityState.PRODUCT_APPROVED}&draftId=${data.draftId}&approvedId=${data.approvedId}`, {
        state: {
          productData: data,
        },
      });
    }else{
      navigate(`${ROUTES.PRODUCT_DETAILS_FORM}?mainTab=${activeTab}&draftId=${data.draftId}`, {
        state: {
          productData: data,
        },
      });
    }

  };

  const navigateToNotes = async () => {
    navigate(`${ROUTES.NOTES_DOCUMENT}?mainTab=${activeTab}&screenName=${EntityState.PRODUCT_APPROVED}&approvedId=${data.approvedId}&entityType=${EntityType.PRODUCT_ENTITY_TYPE}&notesOrDoc=${UiLabel.NOTES}`, {
      state: {
        productData: data,
      },
    })
  }

  const navigateToDocuments = async () => {
    navigate(`${ROUTES.NOTES_DOCUMENT}?mainTab=${activeTab}&screenName=${EntityState.PRODUCT_APPROVED}&approvedId=${data.approvedId}&entityType=${EntityType.PRODUCT_ENTITY_TYPE}&notesOrDoc=${UiLabel.DOCUMENTS}`, {
      state: {
        productData: data,
      },
    })
  }

  const navigateToActivity = async () => {
    if(data.status === WorkflowStatus.APPROVED){
      navigate(`${ROUTES.RESOURCE_ENRICHMENT_ACTIVITY}?mainTab=${activeTab}&resourceType=${EntityState.PRODUCT_APPROVED}&resourceId=${data.approvedId}`)
    }else{
      navigate(`${ROUTES.RESOURCE_ENRICHMENT_ACTIVITY}?mainTab=${activeTab}&resourceType=${EntityState.PRODUCT_DRAFT}&resourceId=${data.draftId}`)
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
              <div className={styles.starIcon}>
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
                <div style={{ justifyContent: "center" }}>{val.label}</div>
              </div>
            ))}
          </TableActionsPopoverMenu>)}
          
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
            {
            
              (
                data.status !== WorkflowStatus.PENDING_FOR_APPROVAL &&
                data.status !== WorkflowStatus.REJECTED &&
                data.status !== WorkflowStatus.CANCELLED
              )
              && (
                <div
                  onClick={navigateToProductForm}
                >
                  <img src={Pencil} alt="Edit" className="table-menu-icon" />{" "}
                  Edit
                </div>
              )}
            <div
              onClick={navigateToProductDetail}
            >
              <img src={Eye} alt="View" className="table-menu-icon" /> View
            </div>
            {
                  CheckRolesAccessForLoggedInUser([
                                      NOTE_ADD_ROLE,
                                  ORG_ADMIN_ROLE,
                              ]) &&
            data.status === WorkflowStatus.APPROVED && (<div
              onClick={navigateToNotes}
            >
              <img src={edit} alt="Delete" className="table-menu-icon" /> Add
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
              <img src={AddDocument} alt="Delete" className="table-menu-icon" /> Add
              Document
            </div>)}
            <div
              onClick={navigateToActivity}
            >
              <img src={Eye} alt="Activities" className={styles.tableMenuIcon} />{" "}
              Activities
            </div>
           
          </TableActionsPopoverMenu>
        </div>
      </div>

      <div className="name-section">
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            className={styles.avatar}
            style={{ backgroundColor: getNameColor(data.productName ?? "") }}
          >
            {getInitials(data.productName ?? "")}
          </div>
          <div className="info">
            <div className=" title">{data?.productName}</div>
            <div className="title-container">
              <div className="userId">{data?.productCode}</div>
            </div>
          </div>
        </div>

        <StatusTag status={getStatusLabel(data.status) ?? "-"}>
          {data.comment && (
            <Tooltip content={data.comment} position="top">
              <img src={InfoCircle} alt="Info" style={{ height: "15px" }} />
            </Tooltip>
          )}
        </StatusTag>
      </div>



      <div className="bottom-row">
        <div className="bottom-left">
          <div className="userId">Types of Supply</div>

          <div className="gst">{data.typeOfSupply === "" ? '-' : data.typeOfSupply}</div>
        </div>
        <div className="bottom-right">
          <div className="userId">Standard Cost</div>
          <div className="gst">{data.standardCost === "" || data.standardCost === null ? '-' : data.standardCost}</div>
        </div>
      </div>
      <div className="bottom-row">
        <div className="bottom-left">
          <div className="userId">Batch Required</div>
          <div className="gst">{data.batchRequired === true ? 'Yes' : 'No'}</div>
        </div>
        <div className="bottom-right">
          <div className="userId">Expiry Reminder</div>
          <div className="gst">{data.expiryReminderInDays === "" || data.expiryReminderInDays === null ? '-' : `${data.expiryReminderInDays} days`}</div>
        </div>
      </div>
      {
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
      }
    </div>
  );
};
export default ProductDetailCard;
