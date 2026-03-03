import { useState } from "react";
import styles from './BookSettingsTableRow.module.css'

import {
  AddDocument,
  edit,
  Eye,
  MenuTable,
  Pencil,
  StarFilled,
  StarOutline,
} from "../../../../shared/utilities/assets/shared.assets.ts";
import moment from "moment/moment";
import axiosInstance, { endpoints } from "../../../../utils/axios.ts";
import {useNavigate, useSearchParams} from "react-router-dom";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";
import {
    EntityState,
    EntityType,
    UiLabel,
    WorkflowStatus,
    WorkflowStatusText
} from "../../../../core/utilities/enums/core.enum.ts";
import { CheckRolesAccessForLoggedInUser, DOCUMENT_ADD_ROLE, NOTE_ADD_ROLE, ORG_ADMIN_ROLE } from "../../../../core/components/routes/RoleConstants.ts";
import TableActionsPopoverMenu from "../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";

const BookSettingsTableRow = ({
  bookDataSetting,
  index,
  rowRefs,
  rowHeights,
  onRowClick,
  popoverOpenRow,
  setPopoverOpenRow,
  onRefreshApi,
}: any) => {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get("mainTab") || "Dashboard";
  const addTofavourite = async (bookId: any, isActive: any) => {
    try {
      const response = await axiosInstance.post<any>(
        endpoints.bookSetting.favourite,
        {
          isActive: isActive,
          bookId: bookId,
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

  const updateActiveStatusApi = async (bookId: any, isActive: any) => {
    try {
      const response = await axiosInstance.post<any>(
        endpoints.bookSetting.changeStatus,
        {
          isActive: isActive,
          bookId: bookId,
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

  const goToBookSettingPage = () => {
    navigate(`${ROUTES.BOOKS_SETTING_FORM}?mainTab=${activeTab}&screenName=${EntityState.BOOK_SETTING}&bookId=${bookDataSetting.bookId}&entityType=${EntityType.BOOK_SETTING_ENTITY_TYPE}&isActive=${bookDataSetting.isActive}`)
  };

  const navigateToBookSettingDetail = async () => {
    navigate(`${ROUTES.BOOK_SETTING_DETAIL}?mainTab=${activeTab}&screenName=${EntityState.BOOK_SETTING}&bookId=${bookDataSetting.bookId}&entityType=${EntityType.BOOK_SETTING_ENTITY_TYPE}`)
  };

    const navigateToNotes = async () => {
      navigate(`${ROUTES.BOOK_SETTINGS_NOTES_DOCUMENT}?mainTab=${activeTab}&screenName=${EntityState.BOOK_SETTING}&bookId=${bookDataSetting.bookId}&entityType=${EntityType.BOOK_SETTING_ENTITY_TYPE}&notesOrDoc=${UiLabel.NOTES}`)
    }
  
    const navigateToDocuments = async () => {
      navigate(`${ROUTES.BOOK_SETTINGS_NOTES_DOCUMENT}?mainTab=${activeTab}&screenName=${EntityState.BOOK_SETTING}&bookId=${bookDataSetting.bookId}&entityType=${EntityType.BOOK_SETTING_ENTITY_TYPE}&notesOrDoc=${UiLabel.DOCUMENTS}`)
    }

  const handleRowClick = () => {
    if (onRowClick) {
      onRowClick({});
    }
  };

  const isRowActive = () => {
    const active = popoverOpenRow === index || hoveredRow === index;
    return active;
  };


  const renderActionIcons = () => {
    return (
      <div>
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
            if (isOpen) {
              setHoveredRow(null);
            }
          }}
        >
          <div onClick={goToBookSettingPage}>
            <img src={Pencil} alt="Edit" className={styles.tableMenuIcon} />
            Edit
          </div>
          <div onClick={navigateToBookSettingDetail}>
            <img src={Eye} alt="View" className={styles.tableMenuIcon} />
            View
          </div>
          {
                CheckRolesAccessForLoggedInUser([
                                    NOTE_ADD_ROLE,
                                ORG_ADMIN_ROLE,
                            ]) &&

          <div onClick={navigateToNotes}>
            <img src={edit} alt="Delete" className={styles.tableMenuIcon} /> Add
            Notes
          </div>
  }
  {
       CheckRolesAccessForLoggedInUser([
                        DOCUMENT_ADD_ROLE,
                        ORG_ADMIN_ROLE,
                    ]) &&
          <div onClick={navigateToDocuments}>
            <img
              src={AddDocument}
              alt="Delete"
              className={styles.tableMenuIcon}
            />{" "}
            Add Document
          </div>
  }
          <div
            onClick={() =>
              updateActiveStatusApi(
                bookDataSetting.bookId,
                !bookDataSetting.isActive
              ).then((r) => console.log(r))
            }
          >
            <div className={styles.tableMenuIcon} />
            {bookDataSetting?.isActive === true ? WorkflowStatusText.INACTIVE : WorkflowStatusText.ACTIVE}
          </div>
        </TableActionsPopoverMenu>
      </div>
    );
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
      data-bookDataSetting={JSON.stringify(bookDataSetting)}
    >
      <td className={styles.starColumn}>
        <span
          className={styles.starIcon}
          onClick={()=>{
            addTofavourite(
                bookDataSetting.bookId,
                !bookDataSetting.favourite
            ).then((r) => console.log(r));
          }}
        >
          {bookDataSetting.favourite ? (
            <img src={StarFilled} alt="Starred" />
          ) : (
            <img src={StarOutline} alt="Not Starred" />
          )}
        </span>
      </td>
      <td className={styles.dashboardTableCell}>
        {bookDataSetting.bookName ?? "-"}
      </td>
      <td className={styles.dashboardTableCell}>
        {bookDataSetting.ledgerAccountCode ?? "-"}
      </td>
      <td className={styles.dashboardTableCell}>
        {bookDataSetting.openingBalance ?? "-"}
      </td><td className={styles.dashboardTableCell}>
        {bookDataSetting.openingBalanceType ?? "-"}
      </td>
      <td className={styles.dashboardTableCell}>
        {bookDataSetting.defaultPayMode ?? "-"}
      </td>
      <td className={styles.dashboardTableCell}>
        {bookDataSetting.invoiceMode ?? "-"}
      </td>
      <td className={styles.dashboardTableCell}>
        {bookDataSetting.tdsApplicable === true ? "Yes" : "No"}
      </td>
      <td className="dashboard-table-cell">
        <div>
          <div>{moment(bookDataSetting.createdAt).format("DD MMM YYYY")}</div>
          <div>{moment(bookDataSetting.createdAt).format("hh:mm A")}</div>
        </div>
      </td>
      <td className={styles.dashboardTableCell}>
        {bookDataSetting.createdBy ?? "-"}
      </td>
      <td className="dashboard-table-cell">
        <div>
          <div>{moment(bookDataSetting.updatedAt).format("DD MMM YYYY")}</div>
          <div>{moment(bookDataSetting.updatedAt).format("hh:mm A")}</div>
        </div>
      </td>
      <td className={styles.dashboardTableCell}>
        {bookDataSetting.updatedBy ?? "-"}
      </td>
      <div
        className={`${styles.menuOption} ${
          isRowActive() ? styles.visible : ""
        }`}
        style={{ height: rowHeights[index] || "100%" }}
      >
        {renderActionIcons()}
      </div>
    </tr>
  );
};

export default BookSettingsTableRow;
