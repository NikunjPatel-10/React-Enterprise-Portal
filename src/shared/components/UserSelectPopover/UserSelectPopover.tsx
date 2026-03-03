import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {ArrowDown} from "../../utilities/assets/shared.assets.ts";
import SearchBar from "../Inputs/SearchBar/SearchBar.tsx";
import CheckboxButton from "../CheckBox/CheckBox.tsx";
import "./UserSelectPopover.css";
import {getInitials, getNameColor} from "../../../core/utilities/constants/core.constant.ts";

interface User {
    id: string;
    name: string;
    designationName?: string;
}

interface UserSelectPopoverProps {
    triggerLabel?: string;
    usersList: User[];
    selectedUserId?: string;
    onSelectUser: (userId: string) => void;
    position?: "left" | "right";
}

const UserSelectPopover: React.FC<UserSelectPopoverProps> = ({
                                                                 triggerLabel = "User",
                                                                 usersList,
                                                                 selectedUserId,
                                                                 onSelectUser,
                                                                 position = "left",
                                                             }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [popoverPosition, setPopoverPosition] = useState({ top: 0, right: 0 });
    const [userSearchValue, setUserSearchValue] = useState("");
    const triggerRef = useRef<HTMLDivElement>(null);
    const popoverRef = useRef<HTMLDivElement>(null);

    const filteredUsers = usersList.filter((u) =>
        u.name.toLowerCase().includes(userSearchValue.toLowerCase())
    );

    // --- Close when clicking outside ---
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (
                popoverRef.current &&
                !popoverRef.current.contains(e.target as Node) &&
                triggerRef.current &&
                !triggerRef.current.contains(e.target as Node)
            ) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // --- Set Popover Position ---
    useLayoutEffect(() => {
        if (isOpen && popoverRef.current && triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect();
            const top = rect.bottom + window.scrollY + 5;
            const right = window.innerWidth - rect.right - 25;
            setPopoverPosition({ top, right });
        }
    }, [isOpen]);

    const selectedUser = usersList.find((u) => u.id === selectedUserId);

    return (
        <div className="user-select-popover-wrapper">
            <div ref={triggerRef} onClick={() => setIsOpen((prev) => !prev)}>
                <button className="user-select-trigger">
                    <div className="dropdown">
            <span style={{ whiteSpace: "nowrap" }}>
              {selectedUser ? selectedUser.name : triggerLabel}
            </span>
                        <span className="dropdown-arrow">
              <img src={ArrowDown} alt="Dropdown arrow" />
            </span>
                    </div>
                </button>
            </div>

            {isOpen &&
                createPortal(
                    <div
                        ref={popoverRef}
                        className={`user-select-popover-content ${position}`}
                        style={{
                            position: "absolute",
                            top: popoverPosition.top,
                            right: popoverPosition.right,
                            zIndex: 9999,
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* 🔍 Search */}
                        <div className="user-select-search">
                            <SearchBar
                                placeholder="Search here..."
                                onChange={(value) => setUserSearchValue(value)}
                                searchValue={userSearchValue}
                            />
                        </div>

                        {/* 👤 User List */}
                        <div className="user-select-list">
                            {filteredUsers.length > 0 ? (
                                filteredUsers.map((user) => (
                                    <div key={user.id} style={{display: "flex", alignItems: "center", gap: "10px",padding: "10px 15px"}}>
                                        <CheckboxButton
                                            name="user-select"
                                            value={user.id}
                                            checked={selectedUserId === user.id}
                                            onChange={() => {
                                                onSelectUser(user.id);
                                                setIsOpen(false);
                                            }}
                                            label={
                                                <div className="popover-user-label-container">
                                                    <div
                                                        className="popover-user-avatar"
                                                        style={{
                                                            backgroundColor: getNameColor(user.name ?? ""),
                                                            fontSize: "14px",
                                                        }}
                                                    >
                                                        {getInitials(user.name ?? "")}
                                                    </div>
                                                    <div className="popover-user-details">
                                                        <div className="popover-user-name">{user?.name}</div>
                                                        <div className="popover-user-role">{user?.designationName ?? '-'}</div>
                                                    </div>
                                                </div>
                                            }
                                        />
                                    </div>
                                ))
                            ) : (
                                <div className="no-results">No users found</div>
                            )}
                        </div>

                    </div>,
                    document.body
                )}
        </div>
    );
};

export default UserSelectPopover;
