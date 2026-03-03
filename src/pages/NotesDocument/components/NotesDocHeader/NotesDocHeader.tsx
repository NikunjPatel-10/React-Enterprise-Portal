import React, { useEffect, useState } from "react";
import "./NotesDocHeader.css";
import SearchBar from "../../../../shared/components/Inputs/SearchBar/SearchBar";
import {
  ArrowDown,
  Document,
  Excel,
  JPEG,
  PDF,
  PNG,
  sort, sortDownArrow,
  sortUpArrow
} from "../../../../shared/utilities/assets/shared.assets";
import PopoverMenu from "../../../../shared/components/Popover/Popover";
import TableViewToggle from "../../../../shared/components/TableViewToggle/TableViewToggle";
import { getSystemUser } from "../../../../shared/utilities/services/shared.service";
import CheckboxButton from "../../../../shared/components/CheckBox/CheckBox.tsx";
import UserSelectPopover from "../../../../shared/components/UserSelectPopover/UserSelectPopover.tsx";
import FileTypeSelectPopover from "../../../../shared/components/FileTypeSelectPopover/FileTypeSelectPopover.tsx";
import { SortOrder } from "../../../../core/utilities/enums/core.enum.ts";
import {Active_InActive_Status_Options} from "../../../../core/utilities/constants/core.constant.ts";
import SelectPopover from "../../../../shared/components/Popover/SelectPopover.tsx";

interface NotesDocHeaderProps {
  searchParam: string;
  onSearchChange: (value: string) => void;
  onSortChange: (value: string) => void;
  setSortBy: (value: string) => void;
  onUserFilterChange: (selectedUserId: string) => void;
  onFileTypeFilterChange: (selectedFileType: string) => void;
  selectedFileTypes: string; // will hold one selected file type
  selectedUserIds: string; // will hold one selected id
  setViewType: any;
  activeTab: any;
  viewType: any
  sortBy: any
}

const NotesDocHeader: React.FC<NotesDocHeaderProps> = ({
  searchParam,
  onSearchChange,
  activeTab,
  onSortChange,
                                                         setSortBy,
                                                         sortBy,
  onUserFilterChange,
  onFileTypeFilterChange,
  selectedFileTypes,
  selectedUserIds,
  setViewType,
  viewType
}) => {

  const [filteredUsers, setFilteredUsers] = useState<any[]>([]);
  const [checked, setChecked] = useState<{ sort: string }>({sort: SortOrder.DESC});

  const fileTypesList = [
    { id: 'f1', type: 'DOCX', icon: Document },
    { id: 'f2', type: 'DOC', icon: Document },
    { id: 'f3', type: 'TXT', icon: Document },
    { id: 'f4', type: 'PDF', icon: PDF },
    { id: 'f5', type: 'ODT', icon: Document },
    { id: 'f6', type: 'XLSX', icon: Excel },
    { id: 'f7', type: 'XLS', icon: Excel },
    { id: 'f8', type: 'CSV', icon: Excel },
    { id: 'f9', type: 'TSV', icon: Excel },
    { id: 'f10', type: 'PPTX', icon: Document },
    { id: 'f11', type: 'PPT', icon: Document },
    { id: 'f12', type: 'JPG', icon: JPEG },
    { id: 'f13', type: 'JPEG', icon: JPEG },
    { id: 'f14', type: 'PNG', icon: PNG },
    { id: 'f15', type: 'BMP', icon: Document },
    { id: 'f16', type: 'GIF', icon: Document },
    { id: 'f17', type: 'SVG', icon: Document },
    { id: 'f18', type: 'HEIC', icon: Document },
    { id: 'f19', type: 'HEIF', icon: Document },
    { id: 'f20', type: 'HTML', icon: Document },
    { id: 'f21', type: 'XML', icon: Document },
    { id: 'f22', type: 'JSON', icon: Document },
  ];

  const sortOptionList = [
    { label: "Created At", value: "createdAt" },
    { label: "Updated At", value: "updatedAt" },
    ...(activeTab === "Documents"
        ? [{ label: "Document Name", value: "documentName" }]
        : []),
  ];


  useEffect(() => {
    getUsersList();
  }, []);

  const getUsersList = async () => {
    try {
      const systemUserPayload = {
        searchText: "",
        page: 1,
        size: 30,
      };
      const response = await getSystemUser(systemUserPayload);
      const res = response.data;
      if (res.rcode === 200 && res.rdata) {
        const users = res.rdata.map((item: any) => ({
          id: item.userId,
          name: item.name,
          designationName: item.designationName,
          role: item.role || "Unknown",
          avatar: item.avatar,
        }));
        setFilteredUsers(users);
      }
    } catch (error) {
    }
  };


  // ✅ Single select (radio button)
  const handleUserChange = (value: string) => {
    // If same user clicked again → uncheck it
    if (selectedUserIds === value) {
      onUserFilterChange("");
    } else {
      onUserFilterChange(value);
    }
  };

  const handleSortClick = () => {
    const newSort = checked.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC;
    
    setChecked(prev => ({ ...prev, sort: newSort }));
    onSortChange(newSort)
  };

  const handleSortSelect = (value: string) => {
    setSortBy(value);
  };

  return (
    <div className="notesDoc-header">
      <div className="notesDoc-header-wrapper">
        <div className="notesDoc-header-left">
          <SearchBar
            placeholder="Search"
            searchValue={searchParam}
            onChange={onSearchChange}
          />
          {viewType === "grid" && <div style={{display:'flex',alignItems: 'center'}}>
            <button className="icon-button" title="Filter" onClick={handleSortClick} >
              <img
                  src={checked.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                  height={25}
                  alt="Sort" />
            </button>
            <span className="divider" style={{marginRight:'5px'}}></span>
            <SelectPopover
                border={true}
                trigger={
                  <div className="dropdown">
              <span>
                {sortBy
                    ? sortOptionList.find((opt) => opt.value === sortBy)?.label
                    : "Status"}
              </span>
                    <span className="dropdown-arrow">
                <img src={ArrowDown} alt="Dropdown" />
              </span>
                  </div>
                }
                position="left"
                options={sortOptionList}
                onSelect={handleSortSelect}
                selectedValue={sortBy}
            />
          </div>
          }
        </div>

        <div className="notesDoc-header-right">
          <div>
            <UserSelectPopover
              usersList={filteredUsers}
              selectedUserId={selectedUserIds}
              onSelectUser={(id) => handleUserChange(id)}
              position="left"
            />
          </div>

          <span className="divider"></span>

          <TableViewToggle paramKey="view" onViewChange={(view) => setViewType(view)} />
          {activeTab === "Documents" && (<span className="divider"></span>)}

          {activeTab === "Documents" && (
            <FileTypeSelectPopover
              fileTypesList={fileTypesList}
              selectedFileTypes={selectedFileTypes}
              onFileTypeChange={onFileTypeFilterChange}
              position="left"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default NotesDocHeader;
