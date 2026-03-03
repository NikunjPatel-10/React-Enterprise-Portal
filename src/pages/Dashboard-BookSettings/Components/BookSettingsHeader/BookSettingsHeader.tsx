import React from "react";
// import './NotesHeader.css';
import {
  getInitials,
  getNameColor,
} from "../../../../core/utilities/constants/core.constant.ts";
import Button from "../../../../shared/components/Buttons/Button.tsx";
import {useLocation, useNavigate, useSearchParams} from "react-router-dom";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";
import "./BookSettingHeader.css";
import {EntityState, EntityType} from "../../../../core/utilities/enums/core.enum.ts";
import { CheckRolesAccessForLoggedInUser, OWNERSHIP_ADD_ROLE, ORG_ADMIN_ROLE } from "../../../../core/components/routes/RoleConstants.ts";

interface BookSettingsHeaderProps {
  avatar?: string;
  name: string;
  gstNumber: string;
  panNumber: string;
  phone: string;
  email: string;
  onclick: any;
  setShowShareEntry: any;
  isShowOwnerShipButton: boolean;
  branch: any;
  bookDataSetting: any;
  isActive: any;
}

const BookSettingsHeader: React.FC<BookSettingsHeaderProps> = ({
  name,
  onclick,
  setShowShareEntry,
  isShowOwnerShipButton = true,
  bookDataSetting,
                                                                 isActive,
}) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get("mainTab") || "Dashboard";
  const location = useLocation();
  return (
    <div className="book-setting-header-wrapper">
      <div className="book-setting-header">
        <div className="notes-header-left">
          <div
            className="notes-header-avatar"
            style={{
              backgroundColor: getNameColor(bookDataSetting.bookName ?? ""),
            }}
          >
            {getInitials(bookDataSetting.bookName ?? "")}
          </div>
          <div className="notes-header-info">
            <button onClick={onclick} className="notes-header-name">
              {bookDataSetting.bookName ?? ""}
            </button>
            <div className="notes-header-gst">
              <span>{bookDataSetting.openBalance ?? "-"}</span>
            </div>
            <div className="notes-header-gst">
              <span>{bookDataSetting.openBalanceType ?? "-"}</span>
            </div>
          </div>
        </div>
        {isShowOwnerShipButton && (
          <div className="button-wrapper">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                navigate(`${ROUTES.BOOKS_SETTING_FORM}?mainTab=${activeTab}&screenName=${EntityState.BOOK_SETTING}&bookId=${bookDataSetting.bookId}&entityType=${EntityType.BOOK_SETTING_ENTITY_TYPE}&isActive=${isActive}`,{
                  state: {
                    from: location.state?.from,
                  }
                });
              }}
            >
              Edit Details
            </Button>
            {
               CheckRolesAccessForLoggedInUser([
                    OWNERSHIP_ADD_ROLE,
                    ORG_ADMIN_ROLE,
                ]) &&
            <Button onClick={() => setShowShareEntry(true)}>
              View Ownership
            </Button>
}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookSettingsHeader;
