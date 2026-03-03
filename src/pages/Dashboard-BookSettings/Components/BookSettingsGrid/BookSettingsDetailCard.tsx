import React, {useEffect, useState} from "react";
import "../../../../shared/components/Cards/CustomerDetailCard/CustomerDetailCard.css";

import {
    AddDocument,
    edit,
    Eye,
    MenuTable,
    Pencil,
    StarFilled,
    StarOutline
} from "../../../../shared/utilities/assets/shared.assets.ts";
import PopoverMenu from "../../../../shared/components/Popover/Popover.tsx";
import {BookSettingsData} from "../../models/book-settings.model.ts";
import {useNavigate, useSearchParams} from "react-router-dom";
import moment from "moment/moment";
import styles
    from "../../../../shared/components/Table/components/CustomerTable/CustomerTableRow/CustomerTableRow.module.css";
import axiosInstance, {endpoints} from "../../../../utils/axios.ts";
import {formatAmount, getInitials, getNameColor} from "../../../../core/utilities/constants/core.constant.ts";
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";
import {EntityState, EntityType, UiLabel, WorkflowStatusText} from "../../../../core/utilities/enums/core.enum.ts";
import CheckboxButton from "../../../../shared/components/CheckBox/CheckBox.tsx";
import { CheckRolesAccessForLoggedInUser, DOCUMENT_ADD_ROLE, NOTE_ADD_ROLE, ORG_ADMIN_ROLE } from "../../../../core/components/routes/RoleConstants.ts";
import TableActionsPopoverMenu from "../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";

interface BookSettingsDetailProps {
    data: BookSettingsData;
    onRefreshApi?: () => void;
}

const BookSettingsDetailCard: React.FC<BookSettingsDetailProps> = ({data, onRefreshApi}: BookSettingsDetailProps) => {
    const [isHovered, setIsHovered] = useState<boolean>(false);
    const [popoverOpen, setPopoverOpen] = useState<boolean>(false);
    const navigate = useNavigate();
    const [isChecked, setIsChecked] = useState<boolean>(false);
    const [searchParams] = useSearchParams();
    const activeTab = searchParams.get("mainTab") || "Dashboard";
    // Close popover if it's open and card loses hover
    useEffect(() => {
        if (!isHovered && popoverOpen) {
            setPopoverOpen(false);
        }
    }, [isHovered, popoverOpen]);

    const addTofavourite = async (bookId: any, isActive: any) => {
        try {
            const response = await axiosInstance.post<any>(endpoints.bookSetting.favourite, {
                "isActive": isActive,
                "bookId": bookId,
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

    const updateActiveStatusApi = async (bookId: any, isActive: any) => {
        try {
            const response = await axiosInstance.post<any>(endpoints.bookSetting.changeStatus, {
                "isActive": isActive,
                "bookId": bookId,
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

    const goToBookSettingPage = () => {
        navigate(`${ROUTES.BOOKS_SETTING_FORM}?mainTab=${activeTab}&screenName=${EntityState.BOOK_SETTING}&bookId=${data.bookId}&entityType=${EntityType.BOOK_SETTING_ENTITY_TYPE}&isActive=${data.isActive}`)
    };

    const navigateToBookSettingDetail = async () => {
        navigate(`${ROUTES.BOOK_SETTING_DETAIL}?mainTab=${activeTab}&screenName=${EntityState.BOOK_SETTING}&bookId=${data.bookId}&entityType=${EntityType.BOOK_SETTING_ENTITY_TYPE}`)
    };

    const navigateToNotes = async () => {
        navigate(`${ROUTES.BOOK_SETTINGS_NOTES_DOCUMENT}?mainTab=${activeTab}&screenName=${EntityState.BOOK_SETTING}&bookId=${data.bookId}&entityType=${EntityType.BOOK_SETTING_ENTITY_TYPE}&notesOrDoc=${UiLabel.NOTES}`)
    }

    const navigateToDocuments = async () => {
        navigate(`${ROUTES.BOOK_SETTINGS_NOTES_DOCUMENT}?mainTab=${activeTab}&screenName=${EntityState.BOOK_SETTING}&bookId=${data.bookId}&entityType=${EntityType.BOOK_SETTING_ENTITY_TYPE}&notesOrDoc=${UiLabel.DOCUMENTS}`)
    }

    const onOpenChange = (open : any)=>{
        setPopoverOpen(open);
        if (!open) {
            setIsHovered(false);
        } else {
            setIsHovered(true);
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
            <div style={{justifyContent: "space-between", display: "flex", alignItems: "center", gap: "16px"}}>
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
                        addTofavourite(data.bookId, !data.favourite).then(r => console.log(r));
                    }}
                >
          {data.favourite ? (
              <img src={StarFilled} alt="Starred"/>
          ) : (
              <img src={StarOutline} alt="Not Starred"/>
          )}
        </span>
                <TableActionsPopoverMenu
                    position="left"
                    trigger={
                        <button className="menu-button">
                            <img src={MenuTable} alt="More" className="table-menu-icon"/>
                        </button>
                    }
                    onOpenChange={(open) => {
                        onOpenChange(open);
                    }}
                >
                    <div
                        onClick={goToBookSettingPage}
                    >
                        <img src={Pencil} alt="Edit" className={styles.tableMenuIcon}/>Edit
                    </div>
                    <div onClick={navigateToBookSettingDetail}>
            <img src={Eye} alt="View" className={styles.tableMenuIcon} />
            View
          </div>
           { CheckRolesAccessForLoggedInUser([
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
                        onClick={() => updateActiveStatusApi(data.bookId, !data.isActive).then(r => console.log(r))}
                    >
                        <div className={styles.tableMenuIcon}/>
                        {data?.isActive === true ? WorkflowStatusText.INACTIVE : WorkflowStatusText.ACTIVE}
                    </div>
                </TableActionsPopoverMenu>

                </div>
            </div>

            <div className="name-section">
                <div style={{display: "flex", alignItems: "center", gap: "16px"}}>
                    <div className="avatar" style={{
                        backgroundColor: getNameColor(data.bookName ?? ''),
                        fontSize: '14px'
                    }}>{getInitials(data.bookName ?? '')}</div>
                    <div className="info">
                        <div className="userId">{data?.bookName}</div>
                        <div className="title-container">
                            <div className="title">{data?.ledgerAccountCode}</div>
                        </div>
                    </div>
                </div>
                <div className="info">{data?.lotSetting}</div>
            </div>
            <div className="bottom-row">
                <div className="bottom-left">
                    <div className="userId">Invoice Mode</div>
                    <div className="gst">{data.invoiceMode ?? '-'}</div>
                </div>
                <div className="bottom-right">
                    <div className="userId">Rate Type</div>
                    <div className="gst">{data.rateType ?? '-'}</div>
                </div>
            </div>
            <div className="bottom-row">
                <div className="bottom-left">
                    <div className="userId">Created Date</div>
                    <div className="gst">{moment(data.createdAt).format("DD MMM YYYY")}</div>
                </div>
                <div className="bottom-right">
                    <div className="userId">Updated Date</div>
                    <div className="gst">{moment(data.updatedAt).format("DD MMM YYYY")}</div>
                </div>
            </div>
        </div>
    );
};

export default BookSettingsDetailCard;
