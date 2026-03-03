import React, { useEffect, useState, useCallback, useRef } from "react";
import ReactDOM from "react-dom";
import "./ShareEntry.css";
import Overlay from "../../../../shared/components/Overlay/Overlay";
import SearchBar from "../../../../shared/components/Inputs/SearchBar/SearchBar";
import SelectInput from "../../../../shared/components/Inputs/SelectInput/SelectInput";
import {
  CloseCircle,
  PROFILE,
} from "../../../../shared/utilities/assets/shared.assets";
import { getSystemUser } from "../../../../shared/utilities/services/shared.service";
import {
  fetchOwnership,
  getAllOwnershipType,
  saveUpdateOwnership,
} from "../../utilities/services/tag.service";
import { ownershipPayload } from "../../utilities/model/ownership.model";
import { getInitials, getNameColor } from "../../../../core/utilities/constants/core.constant";
import { STRINGS } from "../../../../core/utilities/constants/strings";
import { EntityState } from "../../../../core/utilities/enums/core.enum";
import {jwtDecode} from "../../../../utils/utils.ts";

type ShareEntryProps = {
  isActive: boolean;
  onCancel: () => void;
  topOffset?: number;
  resourceId?: any;
  resourceType?: any;
};

const ShareEntry: React.FC<ShareEntryProps> = ({
                                                 onCancel,
                                                 isActive,
                                                 resourceId,
                                                 resourceType,
                                                 topOffset = 0,
                                               }) => {
  const [accessOptions, setAccessOptions] = useState<any[]>([]);
  const [accessList, setAccessList] = useState<any[]>([]);
  const [ownershipTypes, setOwnershipTypes] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<any[]>([]);
  const [searchValue, setSearchValue] = useState<string>("");

  const [highlightedUserId, setHighlightedUserId] = useState<string | null>(null);
  const accessSectionRef = useRef<HTMLDivElement | null>(null);
  const accessCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const token = localStorage.getItem("jwt_access_token");
  const decoded = token ? jwtDecode(token) : null;

    const loggedInUserId = decoded?.sub;  // Adjust based on your token structure

  useEffect(() => {
    getAllOwnershipTypes();
    getAllUsers();
  }, []);

  useEffect(() => {
    if (ownershipTypes.length > 0) {
      if (
          resourceType === EntityState.BRANCH_APPROVED ||
          resourceType === EntityState.CUSTOMER_APPROVED ||
          resourceType === EntityState.VENDOR_APPROVED ||
          resourceType === EntityState.EMPLOYEE_APPROVED ||
          resourceType === EntityState.BOOK_SETTING||
          resourceType === EntityState.PRODUCT_APPROVED
      ) {
        getFetchOwnershipList();
      }
    }
  }, [ownershipTypes]);

  const getAllOwnershipTypes = async () => {
    try {
      const response = await getAllOwnershipType();
      const res = response.data;
      if (res.rcode === 200 && res.rdata) {
        setOwnershipTypes(res.rdata);
        setAccessOptions(
            res.rdata.map((item: any) => ({
              label: item.displayName,
              value: item.id,
            }))
        );
      }
    } catch (error) {
      console.error("Error fetching ownership types:", error);
    }
  };

  const getFetchOwnershipList = async () => {
    const fetchOwnershipPayload = {
      resourceType,
      resourceId,
    };
    try {
      const response = await fetchOwnership(fetchOwnershipPayload);
      const res = response.data;
      if (res.rcode === 200 && res.rdata) {
        const ownerships = res.rdata
            .filter((item: any) => item.userId || item.id)
            .map((item: any) => {
              const matchingType = ownershipTypes.find(
                  (type) => type.code === item.ownershipCode
              );

              return {
                id: item.userId || item.id,
                name: item.userName,
                role: item.role,
                avatar: item.avatar || PROFILE,
                access: matchingType?.id || "",
              };
            });

        setAccessList(ownerships);
      }
    } catch (error) {
      console.error("Error fetching ownership data:", error);
    }
  };

  const getAllUsers = async () => {
    try {
      const response = await getSystemUser({
        searchText: "",
        page: 1,
        size: 100,
      });
      const res = response.data;
      if (res.rcode === 200 && res.rdata) {
        const users = res.rdata
            .filter((item: any) => item.userId)
            .map((item: any) => ({
              id: item.userId,
              name: item.name,
              role: item.role || "Unknown",
              avatar: item.avatar || PROFILE,
              access: "",
            }));
        setAllUsers(users);
        setFilteredUsers(users);
      }
    } catch (error) {
      console.error("Error loading users:", error);
    }
  };

  const debounce = (func: (...args: any[]) => void, delay: number) => {
    let timeoutId: number;
    return (...args: any[]) => {
      clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => func(...args), delay);
    };
  };

  const handleSearch = useCallback(
      debounce((value: string) => {
        setSearchValue(value);
        if (value.trim() === "") {
          setFilteredUsers(allUsers);
        } else {
          const lower = value.toLowerCase();
          setFilteredUsers(
              allUsers.filter((user) => user.name.toLowerCase().includes(lower))
          );
        }
      }, 300),
      [allUsers]
  );

  const addToAccessList = (user: any) => {
    if (user.id && !accessList.some((item) => item.id === user.id)) {
      setAccessList([...accessList, user]);
      setSearchValue("");
      setFilteredUsers(allUsers);
    }
  };

  const handleExistingUserClick = (userId: string) => {
    setHighlightedUserId(userId);

    const cardEl = accessCardRefs.current[userId];
    if (cardEl && accessSectionRef.current) {
      cardEl.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }

    setTimeout(() => {
      setHighlightedUserId(null);
    }, 2000);
  };
  const handleDeleteUser = (userId: string) => {
    const updatedList = accessList.filter((user) => user.id !== userId);
    setAccessList(updatedList);

    saveOwnershipDetails(updatedList);
  };

  const handleAccessChange = (index: number, newAccess: string) => {
    const updatedList = [...accessList];
    const user = updatedList[index];
    if (!user.id) return;
    updatedList[index] = { ...user, access: newAccess };
    setAccessList(updatedList);
    // Pass the updated list directly to saveOwnershipDetails
    if (newAccess) {
      saveOwnershipDetails(updatedList);
    }
  };

  const saveOwnershipDetails = async (userList = accessList) => {
    // Validate resourceType and resourceId
    if (!resourceType || !resourceId) {
      console.error("Cannot save ownership details: resourceType or resourceId is missing", { resourceType, resourceId });
      return;
    }

    console.log("AccessList before filtering:", userList);
    // Filter users who have access selected and have valid userId
    const validAccessList = userList.filter((user) => user.access && user.id);
    console.log("ValidAccessList after filtering:", validAccessList);
    if (validAccessList.length === 0) {
      console.warn("No valid users with access to save");
      return;
    }

    const saveOwnershipData: ownershipPayload = {
      resourceType: resourceType,
      resourceId: resourceId,
      userOwnershipList: validAccessList.map((user) => ({
        userId: user.id,
        ownershipId: user.access,
      })),
    };
    console.log("SaveOwnershipData being sent to API:", saveOwnershipData);

    try {
      const response = await saveUpdateOwnership(saveOwnershipData);
      const res = response.data;
      if (res.rcode === 200) {}
    } catch (error) {
      console.error("Error saving ownership:", error);
    }
  };


  return ReactDOM.createPortal(
      <Overlay isActive={isActive} dismisable={onCancel} topOffset={topOffset}>
        <div className="share-entry-container" onClick={(e) => e.stopPropagation()}>
          <div className="share-entry-elipsis" onClick={onCancel} />
          <div className="share-entry-header">
            <h2 className="share-title">{STRINGS.SHARE_CUSTOMER_ENTRY}</h2>
            <button>
              <img src={CloseCircle} alt="Close" className="close-icon" onClick={onCancel} />
            </button>
          </div>

          <SearchBar
              placeholder={STRINGS.SEARCH_HERE}
              onChange={(value) => {
                setSearchValue(value);
                handleSearch(value);
              }}
              searchValue={searchValue}
              style={{ zIndex: "100" }}
          />

          <div className="search-results">
            {filteredUsers.length > 0 ? (
                filteredUsers.map((user, index) => {
                  const isAlreadyAdded = accessList.some((item) => item.id === user.id);

                  return (
                      <div
                          key={index}
                          className={`search-result-item ${isAlreadyAdded ? "selected" : ""}`}
                          onClick={() => {
                            if (!isAlreadyAdded) {
                              addToAccessList(user);
                            } else {
                              handleExistingUserClick(user.id);
                            }
                          }}
                      >
                        <div
                            className="share-entry-avatar"
                            style={{
                              backgroundColor: getNameColor(user.name ?? ""),
                              fontSize: "14px",
                            }}
                        >
                          {getInitials(user.name ?? "")}
                        </div>
                        <div className="search-result-name">{user.name}</div>
                      </div>
                  );
                })
            ) : (
                <div className="no-access-message">{STRINGS.NO_MATCHING_USERS_FOUND}</div>
            )}
          </div>

          <div className="access-container">
            <h3 className="access-title">{STRINGS.PEOPLE_WITH_ACCESS}</h3>
            <div className="access-section" ref={accessSectionRef}>
              {accessList.length === 0 ? (
                  <div className="no-access-message">{STRINGS.NO_USERS_ADDED_YET}</div>
              ) : (
                  accessList.map((person, index) => (
                      <div
                          key={index}
                          ref={(el) => {
                            if (person.id) accessCardRefs.current[person.id] = el;
                          }}
                          className={`access-card ${highlightedUserId === person.id ? "highlighted" : ""}`}
                      >
                        <div
                            className="share-entry-avatar"
                            style={{
                              backgroundColor: getNameColor(person.name ?? ""),
                              fontSize: "14px",
                            }}
                        >
                          {getInitials(person.name ?? "")}
                        </div>
                        <div className="access-info">
                          <div className="name">{person.name}</div>
                        </div>
                        <div className="access-type">
                          <SelectInput
                              options={accessOptions}
                              value={person.access || ""}
                              onChange={(value) => handleAccessChange(index, value as string)}
                              placeholder={STRINGS.SELECT_ACCESS}
                              disabled={false}
                              multiSelect={false}
                          />
                        </div>
                        {/* SHOW DELETE ONLY IF NOT LOGGED-IN USER */}
                        {person.id !== loggedInUserId && (
                            <div className="access-delete" onClick={() => handleDeleteUser(person.id)}>
                              <img src={CloseCircle} className="delete-user-icon" />
                            </div>
                        )}

                      </div>
                  ))
              )}
            </div>
          </div>
        </div>
      </Overlay>,
      document.body
  );
};

export default ShareEntry;
