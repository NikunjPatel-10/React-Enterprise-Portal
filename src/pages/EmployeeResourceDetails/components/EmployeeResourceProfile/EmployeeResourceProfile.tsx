import React, {useEffect, useState} from "react";
import "./EmployeeResourceProfile.css";
import Button from "../../../../shared/components/Buttons/Button";
import StatusTag from "../../../../shared/components/StatusTag/StatusTag";
import {
    AddCircular2,
    ClockIcon,
    InfoCircle,
    Mail,
    Phone, RefreshCircle,
    RemoveCircular,
} from "../../../../shared/utilities/assets/shared.assets";
import AutoSuggestSearchBar from "../../../../shared/components/Inputs/AutoSuggestInput/AutoSuggestInput";
import Tooltip from "../../../../shared/components/Tooltip/Tooltip";
import {getInitials, getNameColor, statusOptions} from "../../../../core/utilities/constants/core.constant.ts";
import PopoverMenu from "../../../../shared/components/Popover/Popover.tsx";
import styles
    from "../../../../shared/components/Table/components/CustomerTable/CustomerTableRow/CustomerTableRow.module.css";
import {getStatusLabel} from "../../../Branch-Form/utilities/services/branch-form.service.ts";
import axiosInstance, {endpoints} from "../../../../utils/axios.ts";
import {
    getTagByResourceListApi,
    getTagListApi,
    mapTagApi,
    saveTagApi,
    unmapTagApi
} from "../../utilities/services/tag.service.ts";
import { PopupFormModal } from "../../../../shared/components/Popups/Popups.ts";
import { EntityState, WorkflowStatus, WorkflowStatusText } from "../../../../core/utilities/enums/core.enum.ts";
import { COLORS } from "../../../../core/utilities/constants/colors.tsx";
import {useNavigate, useSearchParams} from "react-router-dom";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";
import { CheckRolesAccessForLoggedInUser, OWNERSHIP_ADD_ROLE, ORG_ADMIN_ROLE, TAG_SAVE_ROLE, DOCUMENT_ADD_ROLE, NOTE_ADD_ROLE, GET_MAPPED_TAGS, TAG_MAP_ROLE, TAG_UNMAP_ROLE, TAG_DDL_ROLE } from "../../../../core/components/routes/RoleConstants.ts";
import { STRINGS } from "../../../../core/utilities/constants/strings.tsx";


interface CustomerProfileProps {
    profileImage: string;
    name: string;
    resourceEnrichmentId: string;
    isVip?: boolean;
    status: {
        label: string;
        description: string;
    };
    phone: string;
    email: string;
    onUpdateStatus: () => void;
    onViewProfile: () => void;
    onShareProfile: () => void;
    onNotesDocs: () => void;
    onAddTags: () => void;
    onRefreshApi: () => void;
    approvedId: any;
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


const EmployeeResourceProfile: React.FC<CustomerProfileProps> = ({
                                                                       onShareProfile,
                                                                       name,
                                                                       resourceEnrichmentId,
                                                                       isVip = false,
                                                                       status,
                                                                       onRefreshApi,
                                                                       phone,
                                                                       email,
                                                                       onUpdateStatus,
                                                                       onViewProfile,
                                                                       onNotesDocs,
                                                                     approvedId,
                                                                   }) => {
    const [showTagSearch, setShowTagSearch] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [customTags, setCustomTags] = useState<string[]>([]);
    const [allSuggestions, setAllSuggestions] = useState<string[]>([]);
    const [resourceTags, setResourceTags] = useState<string[]>([]);
  const [modalType, setModalType] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate()
    const [searchParams] = useSearchParams();
    const activeTab = searchParams.get("mainTab") || "Dashboard";

    useEffect(() => {
          if (CheckRolesAccessForLoggedInUser([
            GET_MAPPED_TAGS,
            ORG_ADMIN_ROLE,
        ])) {
        fetchData();
        }
    }, []);


    const handleSelectTag = (tag: string) => {
          if (CheckRolesAccessForLoggedInUser([
            TAG_MAP_ROLE,
            ORG_ADMIN_ROLE,
        ])) {
        mapTagsApi(tag);
        }
        setSearchTerm("");
    };

    const handleCreateNew = (newTag: string) => {
          if (CheckRolesAccessForLoggedInUser([
            TAG_SAVE_ROLE,
            ORG_ADMIN_ROLE,
        ])) {
        saveTagsApi(newTag);
        }
        setSearchTerm("");
    };

    const toggleTag = (tag: string) => {
          if (CheckRolesAccessForLoggedInUser([
            TAG_UNMAP_ROLE,
            ORG_ADMIN_ROLE,
        ])) {
        unmapTagsApi(tag);
        }
    };
    const getFilteredStatusOptions = () => {
        if (status.label === WorkflowStatus.PENDING_FOR_APPROVAL) {
            return statusOptions.filter((option) =>
                [WorkflowStatus.APPROVE, WorkflowStatus.LOOKING_FOR_MORE , WorkflowStatus.REJECT].includes(option.value)
            );
        } else if (
            status.label === WorkflowStatus.DRAFT ||
            status.label === WorkflowStatus.LOOKING_FOR_MORE
        ) {
            return statusOptions.filter((option) =>
                [WorkflowStatus.CANCEL].includes(option.value)
            );
        }
        return statusOptions;
    };




    const handleModalOpen = (type: any) => {
        setModalType(type);
        setIsModalOpen(true);
    };


    const handleModalFormSubmit = (e: any) => {
        if (
            (modalType === WorkflowStatus.LOOKING_FOR_MORE ||
                modalType === WorkflowStatus.REJECT) &&
            e !== ""
        ) {
            changeStatusApi(approvedId, modalType, e);
        } else {
            changeStatusApi(approvedId, modalType, e);
        }
    };
    const handleModalCancel = () => {
        setIsModalOpen(false);
        setModalType(null);
    };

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
                setIsModalOpen(false);
                setModalType(null);
                if (onRefreshApi) {
                    onRefreshApi({});
                }
            }
         
        } catch (error) {
            console.log(error);
        }
    };


    const saveTagsApi = async (newTag: any) => {
        try {
            const response = await saveTagApi({
                'tagId': newTag,
            });
            const res = response.data;
            if (res.rcode === 200) {
                  if (CheckRolesAccessForLoggedInUser([
                    TAG_MAP_ROLE,
            ORG_ADMIN_ROLE,
        ])) {
                mapTagsApi(newTag);
            } 
        }
        } catch (error) {
            console.error("Error fetching ownership data:", error);
        }
    };

    const mapTagsApi = async (newTag: any) => {
        try {
            const response = await mapTagApi({
                'tagId': newTag,
                'resourceId': approvedId,
                'resourceType': EntityState.EMPLOYEE_APPROVED,
            });
            const res = response.data;
            if (res.rcode === 200) {
                fetchData();
                // handleSelectTag(newTag);
            } 
        } catch (error) {
            console.error("Error fetching ownership data:", error);
        }
    };


    const unmapTagsApi = async (newTag: any) => {
        try {
            const response = await unmapTagApi({
                'tagId': newTag,
                'resourceId': approvedId,
                'resourceType': EntityState.EMPLOYEE_APPROVED,
            });
            const res = response.data;
            if (res.rcode === 200) {
                fetchData();
            } 
        } catch (error) {
            console.error("Error fetching ownership data:", error);
        }
    };

    const fetchData = async () => {
        const updatedResourceTags = await getbyResourceApi();
        // Pass the updated resource tags directly to getTagList
          if (CheckRolesAccessForLoggedInUser([
            TAG_DDL_ROLE,
            ORG_ADMIN_ROLE,
        ])) {
        getTagList(updatedResourceTags);
        }
    };


    const getTagList = async (currentResourceTags: string[] = []) => {
        setAllSuggestions([]);
        try {
            const response = await getTagListApi();
            const res = response.data;
            if (res.rcode === 200) {
                const allTags = res.rdata.map((item: any) => item.tagId);
                // Filter out tags that are already associated with the resource
                // Use the passed currentResourceTags if available, otherwise fall back to resourceTags state
                const tagsToFilter = currentResourceTags.length >= 0 ? currentResourceTags : resourceTags;
                const filteredTags = allTags.filter((tag: string) => !tagsToFilter.includes(tag));
                setAllSuggestions(filteredTags);
            }
        } catch (error) {
            console.error("Error fetching ownership data:", error);
        }
    };

    const getbyResourceApi = async () => {
        try {
            const response = await getTagByResourceListApi({
                'resourceId': approvedId,
                'resourceType': EntityState.EMPLOYEE_APPROVED,
            });
            const res = response.data;
            if (res.rcode === 200) {
                const resourceTagIds = res.rdata.map((item: any) => item.tagId);
                setResourceTags(resourceTagIds);
                setSelectedTags(resourceTagIds);
                setCustomTags(resourceTagIds);
                return resourceTagIds; // Return the updated tags
            }
            return [];
        } catch (error) {
            console.error("Error fetching ownership data:", error);
            return [];
        }
    };

      const activityHistoryHandler = () => {
          navigate(`${ROUTES.RESOURCE_ENRICHMENT_ACTIVITY}?mainTab=${activeTab}&resourceType=${EntityState.EMPLOYEE_APPROVED}&resourceId=${approvedId}`)
        }


    return (
        <div className="resource-enrichment-profile-card">
            <div className="resource-enrichment-profile-header">
                <div className="resource-enrichment-profile-image" style={{ backgroundColor: getNameColor(name ?? '') }}>{getInitials(name ?? '')}</div>
                <div className="resource-enrichment-profile-info">
                    <h2 className="resource-enrichment-profile-name">{name}</h2>
                    <p className="resource-enrichment-profile-id">{resourceEnrichmentId ===''  ? '-':resourceEnrichmentId}</p>
                    <div className="resource-enrichment-profile-status-row">
                        <StatusTag status={getStatusLabel(status.label) ?? "-"}>
                            {status.description && (
                                <Tooltip content={status.description} position="top">
                                    <img src={InfoCircle} alt="Info"/>
                                </Tooltip>
                            )}
                        </StatusTag>
                        {status.label !== WorkflowStatus.APPROVED &&
                            status.label !== WorkflowStatus.CANCELLED  &&
                            status.label !== WorkflowStatus.REJECTED && (
                                <PopoverMenu
                                    position="left"
                                    index={0}
                                    trigger={
                                        <Button variant="tertiary" onClick={onUpdateStatus}>
                                            <img
                                                src={RefreshCircle}
                                                alt="More"
                                                className={styles.tableMenuIcon}
                                            />
                                        </Button>
                                    }
                                    onOpenChange={(isOpen: boolean, id: number) => {
                                    }}
                                >
                                    {getFilteredStatusOptions().map((data: any) => (
                                        <div
                                            onClick={(e) => {
                                                // e.stopPropagation();
                                                handleModalOpen(data.value);
                                                console.log(data.value);
                                            }}
                                        >
                                            <div style={{justifyContent: "center"}}>{data.label}</div>
                                        </div>
                                    ))}
                                </PopoverMenu>
                            )}
                    </div>
                </div>
            </div>

            <div className="resource-enrichment-profile-contact-info">
                <div className="resource-enrichment-profile-contact-row">
          <span className="resource-enrichment-profile-icon">
            <img src={Phone} alt="Mail Icon"/>
          </span>
                    <span className="resource-enrichment-profile-phone">{phone === ''?'-':phone}</span>
                </div>
                <div className="resource-enrichment-profile-contact-row">
          <span className="resource-enrichment-profile-icon">
            <img src={Mail} alt="Mail Icon"/>
          </span>
                    <span className="resource-enrichment-profile-email">{email === ''?'-':email}</span>
                </div>
            </div>

            <div className="resource-enrichment-profile-link-row">
                <button
                    className="resource-enrichment-profile-link-button"
                    onClick={onViewProfile}
                >
                    View Profile Details
                </button>
            </div>

            <div className="resource-enrichment-profile-action-buttons">
            {CheckRolesAccessForLoggedInUser([
                    OWNERSHIP_ADD_ROLE,
                    ORG_ADMIN_ROLE,
                ]) && (
                        <Button variant="secondary" onClick={onShareProfile}>
                            {STRINGS.SHARE_PROFILE}
                        </Button>
                    )
                }
                {
                      CheckRolesAccessForLoggedInUser([
                        NOTE_ADD_ROLE,
                        DOCUMENT_ADD_ROLE,
                        ORG_ADMIN_ROLE,
                    ]) &&
                <Button
                    variant="secondary"
                    onClick={onNotesDocs}
                >
                    Notes & Documents
                </Button>
                                                                   }
                <span className="resource-enrichment-profile-icon-clock" onClick={activityHistoryHandler}>
          <img src={ClockIcon} alt="Clock Icon"/>
        </span>
            </div>

               {CheckRolesAccessForLoggedInUser([
                    TAG_SAVE_ROLE,
                    ORG_ADMIN_ROLE,
                ]) &&

            <div className="resource-enrichment-profile-tags-section">
                <div className="resource-enrichment-profile-add-tags">
                    <p className="resource-enrichment-profile-add-tags-text">Add Tags</p>
                    <button
                        className={`resource-enrichment-profile-add-tag-button ${
                            showTagSearch ? "active" : ""
                        }`}
                        onClick={() => setShowTagSearch((prev) => !prev)}
                    >
                        <img
                            src={showTagSearch ? RemoveCircular : AddCircular2}
                            alt={showTagSearch ? "Remove tag" : "Add tag"}
                        />
                    </button>
                </div>

                {showTagSearch && (
                    <div className="resource-enrichment-profile-tags-expand-box">

                        <AutoSuggestSearchBar
                            searchValue={searchTerm}
                            onChange={setSearchTerm}
                            onSelectSuggestion={handleSelectTag}
                            onCreateNew={handleCreateNew}
                            customTags={customTags}
                            suggestions={allSuggestions.filter(
                                (s) => !selectedTags.includes(s)
                            )}
                            placeholder="Search or create tag..."
                            minCharsForSuggestions={1}
                        />

                        {/* Created custom tags */}
                        <div className="custom-tag-toggle-container">
                            {customTags.map((tag) => (
                                <div key={tag} className="custom-tag-toggle">
                  <span
                      className={`tag-chip selected-value`}
                  >
                    {tag}
                      <button
                          className={`custom-tag-toggle-btn remove`}
                          onClick={() => toggleTag(tag)}
                      >
                      <img
                          src={RemoveCircular}
                          alt={"Remove tag"}
                          className="tag-toggle-icon"
                      />
                    </button>
                  </span>
                                </div>
                            ))}
                        </div>
                        <p className="tag-limit-note">You can add up to 5 tags</p>
                    </div>
                )}
            </div>
                                                                   }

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
            
        </div>
    );
};

export default EmployeeResourceProfile;
