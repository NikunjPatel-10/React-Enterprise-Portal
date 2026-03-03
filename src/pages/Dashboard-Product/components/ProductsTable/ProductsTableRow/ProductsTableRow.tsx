
import { useState } from "react";
import styles from "./ProductsTableRow.module.css";
import {useNavigate, useSearchParams} from "react-router-dom";
import PopoverMenu from "../../../../../shared/components/Popover/Popover.tsx";
import axiosInstance, { endpoints } from "../../../../../utils/axios.ts";
import {
  RefreshCircle,
  MenuTable,
  Pencil,
  Eye,
  StarFilled,
  StarOutline,
  InfoCircle,
  AddDocument,
  edit,
} from "../../../../../shared/utilities/assets/shared.assets.ts";
import StatusTag from "../../../../../shared/components/StatusTag/StatusTag.tsx";
import { getStatusLabel } from "../../../../Branch-Form/utilities/services/branch-form.service.ts";
import {
  CommonFlag,
  EntityState,
  EntityType,
  UiLabel,
  WorkflowStatus,
  WorkflowStatusText,
} from "../../../../../core/utilities/enums/core.enum.ts";
import NewTooltip from "../../../../../shared/components/Tooltip/NewToolTip/NewTooltip.tsx";
import { COLORS } from "../../../../../core/utilities/constants/colors.tsx";
import { PopupFormModal } from "../../../../../shared/components/Popups/Popups.ts";
import { statusOptions } from "../../../../../core/utilities/constants/core.constant.ts";
import { ROUTES } from "../../../../../core/utilities/constants/routes.tsx";
import { CheckRolesAccessForLoggedInUser, DOCUMENT_ADD_ROLE, ORG_ADMIN_ROLE } from "../../../../../core/components/routes/RoleConstants.ts";
import Tooltip from "../../../../../shared/components/Tooltip/Tooltip.tsx";
import TableActionsPopoverMenu from "../../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";
import moment from "moment/moment";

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


const ProductTableRow = ({
  product,
  index,
  rowRefs,
  rowHeights,
  onRowClick,
  setProducts,
  popoverOpenRow,
  setPopoverOpenRow,
  onRefreshApi,
}: any) => {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [modalType, setModalType] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();
  const statusData = ["APPROVED", "LOOKING_FOR_MORE", "REJECTED"];
    const [searchParams] = useSearchParams();
    const activeTab = searchParams.get("mainTab") || "Dashboard";
    
  const toggleStar = () => {
    const updatedProducts = [
      ...rowRefs.current.map((_, i) => ({
        ...(rowRefs.current[i]?.dataset.product
          ? JSON.parse(rowRefs.current[i]?.dataset.product)
          : product),
      })),
    ];
    updatedProducts[index].Important = !updatedProducts[index].Important;
    setProducts?.(updatedProducts);
  };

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
    if (product.status === WorkflowStatus.PENDING_FOR_APPROVAL) {
      return statusOptions.filter((option) => statusData.includes(option.value));
    } else if (
      product.status === WorkflowStatus.DRAFT ||
      product.status === WorkflowStatus.LOOKING_FOR_MORE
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
      setPopoverOpenRow(null);
    }
  };

  const handleModalFormSubmit = (comment: string) => {

    if (
      (product.status === WorkflowStatus.LOOKING_FOR_MORE ||
        product.status === WorkflowStatus.REJECTED) &&
      comment !== ""
    ) {
      changeStatusApi(product.draftId, modalType!, comment);
    } else {
      changeStatusApi(product.draftId, modalType!, comment);
    }
  };

  const handleModalCancel = () => {
    setIsModalOpen(false);
  };


      // console.log("prouct data", product)

  const navigateToProductForm = async () => {
    navigate(`${ROUTES.PRODUCT_FORM}?mainTab=${activeTab}&approvedId=${product.status !== WorkflowStatus.LOOKING_FOR_MORE   ?   product.approvedId : null }&draftId=${product.draftId}`, {
      state: {
        productData: product,
      },
    });
  };

  const navigateToProductDetail = async () => {
      if(product.status === WorkflowStatus.APPROVED){
          navigate(`${ROUTES.PRODUCT_DETAIL}?mainTab=${activeTab}&screenName=${EntityState.PRODUCT_APPROVED}&draftId=${product.draftId}&approvedId=${product.approvedId}`, {
              state: {
                  productData: product,
              },
          });
      }else{
          navigate(`${ROUTES.PRODUCT_DETAILS_FORM}?mainTab=${activeTab}&draftId=${product.draftId}`, {
              state: {
                  productData: product,
              },
          });
      }

  };

    const navigateToNotes = async () => {
        navigate(`${ROUTES.NOTES_DOCUMENT}?mainTab=${activeTab}&screenName=${EntityState.PRODUCT_APPROVED}&approvedId=${product.approvedId}&entityType=${EntityType.PRODUCT_ENTITY_TYPE}&notesOrDoc=${UiLabel.NOTES}`, {
            state: {
                productData: product,
            },
        })
    }

    const navigateToDocuments = async () => {
        navigate(`${ROUTES.NOTES_DOCUMENT}?mainTab=${activeTab}&screenName=${EntityState.PRODUCT_APPROVED}&approvedId=${product.approvedId}&entityType=${EntityType.PRODUCT_ENTITY_TYPE}&notesOrDoc=${UiLabel.DOCUMENTS}`, {
            state: {
                productData: product,
            },
        })
    }

    const navigateToActivity = async () => {
        if(product.status === WorkflowStatus.APPROVED){
            navigate(`${ROUTES.RESOURCE_ENRICHMENT_ACTIVITY}?mainTab=${activeTab}&resourceType=${EntityState.PRODUCT_APPROVED}&resourceId=${product.approvedId}`)
        }else{
            navigate(`${ROUTES.RESOURCE_ENRICHMENT_ACTIVITY}?mainTab=${activeTab}&resourceType=${EntityState.PRODUCT_DRAFT}&resourceId=${product.draftId}`)
        }
    }

    const renderActionIcons = () => {
         return (
             <div>
                 {product.status !== WorkflowStatus.CANCELLED && product.status !== WorkflowStatus.REJECTED && product.status !== "APPROVED" && (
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
                         {getFilteredStatusOptions(product).map((data: any) => (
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
                     {(product.status !== WorkflowStatus.PENDING_FOR_APPROVAL && product.status !== WorkflowStatus.REJECTED && product.status !== WorkflowStatus.CANCELLED) && (<div
                         onClick={navigateToProductForm}
                     >
                         <img src={Pencil} alt="Edit" className={styles.tableMenuIcon} />
                         Edit
                     </div>)}
                     <div
                         onClick={navigateToProductDetail}
                     >
                         <img src={Eye} alt="View" className={styles.tableMenuIcon} />
                         View
                     </div>
                     {product.status === WorkflowStatus.APPROVED && (<div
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
                     product.status === WorkflowStatus.APPROVED && (<div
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
                 </TableActionsPopoverMenu>
             </div>
         );
     };

  const handleRowClick = () => {
    if (onRowClick) {
      onRowClick(product);
    }
  };

  const isRowActive = () => {
    return popoverOpenRow === index || hoveredRow === index;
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
        data-product={JSON.stringify(product)}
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
                toggleStar();
              }}
              
            >
              {product.isImportant === CommonFlag.YES ? (
                <img src={StarFilled} alt="Starred" />
              ) : (
                <img src={StarOutline} alt="Not Starred" />
              )}
            </span>
          </span>
        </td>
        {/* Product Name */}
        <td className={styles.dashboardTableCell}>{product.productName ?? "-"}</td>
        {/* Product Code */}
        <td className={styles.dashboardTableCell}>{product.productCode ?? "-"}</td>
        {/* Type Of Supply */}
        <td className={styles.dashboardTableCell}>{product.typeOfSupply ?? "-"}</td>
        {/* Status */}
        <td className={styles.dashboardTableCell}>
          <StatusTag status={getStatusLabel(product.status) ?? "-"}>
            {product.comment && (
              <Tooltip content={[product.comment]} position="top">
                <img src={InfoCircle} alt="Info" style={{ height: "15px" }} />
              </Tooltip>
            )}
          </StatusTag>
        </td>
        {/* Active */}
        <td className={styles.dashboardTableCell}>{product.isActive ? "Yes" : "No"}</td>
        {/* Costing Method */}
        <td className={styles.dashboardTableCell}>{product.costingMethod ?? "-"}</td>
        {/* Standard Cost */}
        <td className={styles.dashboardTableCell}>{product.standardCost ?? "-"}</td>
        {/* Batch Required */}
        <td className={styles.dashboardTableCell}>{product.batchRequired ? "Yes" : "No"}</td>
        {/* Expiry Reminder (Days) */}
        <td className={styles.dashboardTableCell}>
          {product.expiryReminderInDays ?? "-"}
        </td>
          <td className={styles.dashboardTableCell}>
              <div>
                  <div>{moment(product.createdAt).format("DD MMM YYYY")}</div>
                  <div>{moment(product.createdAt).format("hh:mm A")}</div>
              </div>
          </td>
          <td className={styles.dashboardTableCell}>{product.createdBy ?? '-'}
          </td>
          <td className={styles.dashboardTableCell}>
          <div>
              <div>{moment(product.updatedAt).format("DD MMM YYYY")}</div>
              <div>{moment(product.updatedAt).format("hh:mm A")}</div>
          </div>
      </td>
          <td className={styles.dashboardTableCell}>{product.updatedBy ?? '-'}</td>
        {/* Action Icons */}
        <div
                 className={`${styles.menuOption} ${
                   isRowActive() ? styles.visible : ""
                 }`}
                 style={{ height: rowHeights[index] || "100%" }}
               >
                 {renderActionIcons()}
               </div>
      </tr>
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
    </>
  );
};

export default ProductTableRow;