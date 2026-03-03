import React, { useEffect, useState } from "react";
import "./BookSettingsResourceProfile.css";
import Button from "../../../../shared/components/Buttons/Button";
import {
    AddCircular2,
    ClockIcon,
    Mail,
    Phone,
    RemoveCircular,
} from "../../../../shared/utilities/assets/shared.assets";
import AutoSuggestSearchBar from "../../../../shared/components/Inputs/AutoSuggestInput/AutoSuggestInput";
import { getInitials, getNameColor } from "../../../../core/utilities/constants/core.constant.ts";
import {
    getTagByResourceListApi,
    getTagListApi,
    mapTagApi,
    saveTagApi,
    unmapTagApi
} from "../../utilities/services/tag.service.ts";
import { STRINGS } from "../../../../core/utilities/constants/strings.tsx";
import { EntityState } from "../../../../core/utilities/enums/core.enum.ts";
import { CheckRolesAccessForLoggedInUser, OWNERSHIP_ADD_ROLE, ORG_ADMIN_ROLE, TAG_SAVE_ROLE, DOCUMENT_ADD_ROLE, NOTE_ADD_ROLE, TAG_UNMAP_ROLE, TAG_MAP_ROLE, GET_MAPPED_TAGS, TAG_DDL_ROLE } from "../../../../core/components/routes/RoleConstants.ts";

interface CustomerProfileProps {
    bookName: string;
    resourceEnrichmentId: string;
    isVip?: boolean;
    status: {
        label: string;
        description: string;
    };
    openBalanceType: string;
    defaultPayMode: string;
    invoiceMode: string;
    rateType: string;
    openBalance: string
    onUpdateStatus: () => void;
    onViewProfile: () => void;
    onShareProfile: () => void;
    onNotesDocs: () => void;
    onAddTags: () => void;
    onRefreshApi: () => void;
    bookId: any;
}

const BookSettingsResourceProfile: React.FC<CustomerProfileProps> = ({
    onShareProfile,
    bookName,
    resourceEnrichmentId,
    status,
    onRefreshApi,
    openBalanceType,
    defaultPayMode,
    invoiceMode,
    rateType,
    openBalance,
    onUpdateStatus,
    onViewProfile,
    onNotesDocs,
    bookId,
}) => {
    const [showTagSearch, setShowTagSearch] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [customTags, setCustomTags] = useState<string[]>([]);
    const [allSuggestions, setAllSuggestions] = useState<string[]>([]);
    const [resourceTags, setResourceTags] = useState<string[]>([]);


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
                'resourceId': bookId,
                'resourceType': EntityState.BOOK_SETTING,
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
                'resourceId': bookId,
                'resourceType': EntityState.BOOK_SETTING,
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
                'resourceId': bookId,
                'resourceType': EntityState.BOOK_SETTING,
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


    return (
        <div className="resource-enrichment-profile-card">
            <div className="resource-enrichment-profile-header">
                <div className="resource-enrichment-profile-image" style={{ backgroundColor: getNameColor(bookName ?? '') }}>{getInitials(bookName ?? '')}</div>
                <div className="resource-enrichment-profile-info">
                    <h2 className="resource-enrichment-profile-name">{bookName}</h2>
                    <p className="resource-enrichment-profile-id">{invoiceMode}</p>
                </div>
            </div>

            <div className="resource-enrichment-profile-contact-info">
                <div className="resource-enrichment-profile-contact-row">
                    <span className="resource-enrichment-profile-icon">
                    </span>
                    <span className="resource-enrichment-profile-phone">{openBalance === '' ? "-" : openBalance}</span>
                </div>
                <div className="resource-enrichment-profile-contact-row">
                    <span className="resource-enrichment-profile-icon">
                    </span>
                    <span className="resource-enrichment-profile-email">{openBalanceType === '' ? "-" : openBalanceType}</span>
                </div>
            </div>

            <div className="resource-enrichment-profile-link-row">
                <button
                    className="resource-enrichment-profile-link-button"
                    onClick={onViewProfile}
                >
                    {STRINGS.VIEW_PROFILE_DETAILS}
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
                        {STRINGS.NOTES_AND_DOCUMENTS}
                    </Button>
                }
                <span className="resource-enrichment-profile-icon-clock">
                    <img src={ClockIcon} alt="Clock Icon" />
                </span>
            </div>

            {CheckRolesAccessForLoggedInUser([
                TAG_SAVE_ROLE,
                ORG_ADMIN_ROLE,
            ]) &&

                <div className="resource-enrichment-profile-tags-section">
                    <div className="resource-enrichment-profile-add-tags">
                        <p className="resource-enrichment-profile-add-tags-text">{STRINGS.ADD_TAGS}</p>
                        <button
                            className={`resource-enrichment-profile-add-tag-button ${showTagSearch ? "active" : ""
                                }`}
                            onClick={() => setShowTagSearch((prev) => !prev)}
                        >
                            <img
                                src={showTagSearch ? RemoveCircular : AddCircular2}
                                alt={showTagSearch ? STRINGS.REMOVE_TAG : STRINGS.ADD_TAG}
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
                                placeholder={STRINGS.SEARCH_HERE_TAG}
                                minCharsForSuggestions={1}
                            />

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
                            <p className="tag-limit-note">{STRINGS.UPTO_FIVE_TAGS}</p>
                        </div>
                    )}
                </div>
            }


        </div>
    );
};

export default BookSettingsResourceProfile;
