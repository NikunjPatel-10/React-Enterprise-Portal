// TagsPopup.tsx
import React, {
  useEffect,
  useState,
  useRef,
  useImperativeHandle,
  forwardRef,
} from "react";
import Overlay from "../../../../shared/components/Overlay/Overlay";
import AutoSuggestSearchBar from "../../../../shared/components/Inputs/AutoSuggestInput/AutoSuggestInput";

import { EntityState } from "../../../../core/utilities/enums/core.enum";
import "./AddTagsPopup.css";
import {
  getTagByResourceListApi,
  getTagListApi,
  mapTagApi,
  saveTagApi,
  unmapTagApi,
} from "../../../../pages/ResourceEnrichmentDetails/utilities/services/tag.service";
import {
  CloseCircle,
  RemoveCircular,
} from "../../../utilities/assets/shared.assets";

type ResourceType = string | number;

export interface TagsPopupProps {
  isActive: boolean;
  onClose: () => void;

  // core inputs to fetch / map tags
  resourceId: string | number;
  resourceType?: ResourceType; // default to EntityState.PRODUCT_APPROVED if omitted

  // optional config
  maxTags?: number; // default 5
  allowClearAll?: boolean; // default false
  disabled?: boolean; // read-only mode
  showFooter?: boolean; // show Cancel/Done buttons, default false

  // callbacks
  onTagsUpdated?: (tags: string[]) => void;
  onError?: (err: any) => void;
}

export interface TagsPopupRef {
  refresh: () => Promise<void>;
  addTag: (tag: string) => Promise<void>;
  removeTag: (tag: string) => Promise<void>;
}

// forwardRef so parent can call helper methods if desired
const TagsPopup = forwardRef<TagsPopupRef, TagsPopupProps>((props, ref) => {
  const {
    isActive,
    onClose,
    resourceId,
    resourceType = EntityState.PRODUCT_APPROVED,
    maxTags = 5,
    allowClearAll = false,
    disabled = false,
    showFooter = false,
    onTagsUpdated,
    onError,
  } = props;

  // local states
  const [searchTerm, setSearchTerm] = useState("");
  const [allSuggestions, setAllSuggestions] = useState<string[]>([]);
  const [resourceTags, setResourceTags] = useState<string[]>([]);
  const [customTags, setCustomTags] = useState<string[]>([]); // same as resourceTags but kept for UI
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [debouncedTerm, setDebouncedTerm] = useState(searchTerm);
  const searchTimerRef = useRef<number | null>(null);

  // keyboard nav
  const suggestionsRef = useRef<HTMLDivElement | null>(null);

  // ---------- Effects ----------
  useEffect(() => {
    if (isActive) {
      // reset search on open
      setSearchTerm("");
      setDebouncedTerm("");
      fetchAll();
    }
  }, [isActive, resourceId, resourceType]);

  // debounce searchTerm -> debouncedTerm
  useEffect(() => {
    if (searchTimerRef.current) {
      window.clearTimeout(searchTimerRef.current);
    }
    searchTimerRef.current = window.setTimeout(() => {
      setDebouncedTerm(searchTerm.trim());
    }, 300); // 300ms debounce
    return () => {
      if (searchTimerRef.current) window.clearTimeout(searchTimerRef.current);
    };
  }, [searchTerm]);

  // fetch suggestions on debouncedTerm change (client-side filter here)
  useEffect(() => {
    // For now we have allSuggestions loaded; filter will be passed to AutoSuggestSearchBar
    // if you want server-side suggestions you can call an API here.
  }, [debouncedTerm]);

  // ---------- API calls ----------
  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    try {
      // parallel fetch
      const [listRes, byResourceRes] = await Promise.all([
        getTagListApi(), // assumed to return { data: { rcode, rdata } }
        getTagByResourceListApi({
          resourceId,
          resourceType,
        }),
      ]);

      // parse tag list
      if (listRes?.data?.rcode === 200) {
        const allTags = listRes.data.rdata.map((t: any) => t.tagId);
        setAllSuggestions(allTags);
      } else {
        const err = listRes?.data ?? listRes;
        setError("Unable to load tag list");
        onError?.(err);
      }

      // parse resource tags
      if (byResourceRes?.data?.rcode === 200) {
        const resourceTagIds = byResourceRes.data.rdata.map(
          (i: any) => i.tagId
        );
        setResourceTags(resourceTagIds);
        setCustomTags(resourceTagIds);
      } else {
        const err = byResourceRes?.data ?? byResourceRes;
        setError("Unable to load resource tags");
        onError?.(err);
      }
    } catch (err: any) {
      setError("Network error while loading tags");
      onError?.(err);
    } finally {
      setLoading(false);
    }
  };

  const createTagApi = async (tagId: string) => {
    setSaving(true);
    setError(null);
    try {
      const response = await saveTagApi({ tagId });
      const res = response.data;
      if (res.rcode === 200) {
        // after creating, map to resource
        await mapTag(tagId);
      } else {
        setError(res?.rmsg ?? "Failed to create tag");
        onError?.(res);
      }
    } catch (err: any) {
      setError("Error creating tag");
      onError?.(err);
    } finally {
      setSaving(false);
    }
  };

  const mapTag = async (tagId: string) => {
    if (disabled) return;
    if (resourceTags.includes(tagId)) return; // already mapped
    if (resourceTags.length >= maxTags) {
      setError(`You can add up to ${maxTags} tags`);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const response = await mapTagApi({
        tagId,
        resourceId,
        resourceType,
      });
      const res = response.data;
      if (res.rcode === 200) {
        // optimistic update: fetch fresh list or update local
        await refreshLocalTags();
        onTagsUpdated?.(resourceTags.concat([tagId])); // best-effort; refreshLocalTags will correct
      } else {
        setError(res?.rmsg ?? "Failed to map tag");
        onError?.(res);
      }
    } catch (err: any) {
      setError("Error mapping tag");
      onError?.(err);
    } finally {
      setSaving(false);
    }
  };

  const unmapTag = async (tagId: string) => {
    if (disabled) return;
    if (!resourceTags.includes(tagId)) return;

    setSaving(true);
    setError(null);
    try {
      const response = await unmapTagApi({
        tagId,
        resourceId,
        resourceType,
      });
      const res = response.data;
      if (res.rcode === 200) {
        await refreshLocalTags();
        onTagsUpdated?.(resourceTags.filter((t) => t !== tagId));
      } else {
        setError(res?.rmsg ?? "Failed to remove tag");
        onError?.(res);
      }
    } catch (err: any) {
      setError("Error removing tag");
      onError?.(err);
    } finally {
      setSaving(false);
    }
  };

  const refreshLocalTags = async () => {
    try {
      const byResourceRes = await getTagByResourceListApi({
        resourceId,
        resourceType,
      });
      if (byResourceRes?.data?.rcode === 200) {
        const resourceTagIds = byResourceRes.data.rdata.map(
          (i: any) => i.tagId
        );
        setResourceTags(resourceTagIds);
        setCustomTags(resourceTagIds);
        onTagsUpdated?.(resourceTagIds);
      } else {
        const err = byResourceRes?.data ?? byResourceRes;
        setError("Failed to refresh tags");
        onError?.(err);
      }
    } catch (err: any) {
      setError("Error refreshing tags");
      onError?.(err);
    }
  };

  // expose some helpers to parent via ref
  useImperativeHandle(
    ref,
    () => ({
      refresh: async () => {
        await fetchAll();
      },
      addTag: async (tag) => {
        // if tag exists in suggestions but not mapped -> map; else create->map
        if (allSuggestions.includes(tag)) {
          await mapTag(tag);
        } else {
          await createTagApi(tag);
        }
      },
      removeTag: async (tag) => {
        await unmapTag(tag);
      },
    }),
    [resourceId, resourceType, resourceTags, allSuggestions]
  );

  // ---------- UI handlers ----------
  const handleSelectSuggestion = async (tag: string) => {
    // user selected suggestion from AutoSuggest
    if (!tag) return;
    if (resourceTags.includes(tag)) {
      // already added; ignore or show message
      setError("Tag already added");
      return;
    }
    await mapTag(tag);
    setSearchTerm("");
  };

  const handleCreateNew = async (newTag: string) => {
    if (!newTag) return;
    // create tag then map
    await createTagApi(newTag);
    setSearchTerm("");
    // also refresh suggestions list after creation
    try {
      const listRes = await getTagListApi();
      if (listRes?.data?.rcode === 200) {
        const allTags = listRes.data.rdata.map((t: any) => t.tagId);
        setAllSuggestions(allTags);
      }
    } catch {
      // ignore
    }
  };

  const handleToggleTag = async (tag: string) => {
    if (resourceTags.includes(tag)) {
      await unmapTag(tag);
    } else {
      await mapTag(tag);
    }
  };

  const handleClearAll = async () => {
    if (!allowClearAll || disabled) return;
    const current = [...resourceTags];
    for (const t of current) {
      // sequentially unmap (could be optimized into batch if API supports)
      // but handle errors individually
      try {
        await unmapTag(t);
      } catch {
        // continue
      }
    }
    await refreshLocalTags();
  };

  // filtered suggestions excludes tags that are already mapped
  const filteredSuggestions = allSuggestions.filter(
    (s) =>
      !resourceTags.includes(s) &&
      (debouncedTerm === "" ||
        s.toLowerCase().includes(debouncedTerm.toLowerCase()))
  );

  // ---------- Render ----------
  return (
    <Overlay isActive={isActive} dismisable={onClose}>
      <div
        className="tags-popup-container"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tags-popup-ellipsis" onClick={onClose} />

        <div className="tags-popup-header">
          <h3 className="tags-popup-title">Manage Tags</h3>
          <button
            className="tags-close-button"
            onClick={onClose}
            aria-label="Close"
          >
            <img src={CloseCircle} alt="Close" />
          </button>
        </div>

        <div className="tags-popup-content">
          <AutoSuggestSearchBar
            searchValue={searchTerm}
            onChange={(v: string) => {
              setSearchTerm(v);
              setError(null);
            }}
            onSelectSuggestion={handleSelectSuggestion}
            onCreateNew={handleCreateNew}
            suggestions={filteredSuggestions}
            placeholder="Search or create tag..."
            minCharsForSuggestions={1}
            disabled={disabled || loading || saving}
          />

          {loading ? (
            <div className="tags-loading">Loading tags...</div>
          ) : (
            <>
              {/* Selected / mapped tags */}
                  {resourceTags.length !== 0 &&
              <div className="tags-section">
                <div className="tags-section-title">Selected Tags</div>
                <div className="tags-list">
                  {  resourceTags.map((tag) => (
                      <div key={tag} className="tag-chip mapped">
                        <span className="tag-text">{tag}</span>
                        {!disabled && (
                          <button
                            className="tag-action-btn remove"
                            onClick={() => handleToggleTag(tag)}
                            aria-label={`Remove ${tag}`}
                            disabled={saving}
                          >
                            <img src={RemoveCircular} alt="Remove" />
                          </button>
                        )}
                      </div>
                    ))}
                    
                    
                </div>
              </div>
                    }

              <div className="tags-meta-row">
                <div className="tags-count">
                  {resourceTags.length}/{maxTags} selected
                </div>
                {/* {allowClearAll && !disabled && resourceTags.length > 0 && (
                  <button
                    className="clear-all-btn"
                    onClick={handleClearAll}
                    disabled={saving}
                  >
                    Clear all
                  </button>
                )} */}
              </div>

              {error && <div className="tags-error">{error}</div>}
              {/* {saving && <div className="tags-loading">Saving...</div>} */}
            </>
          )}
        </div>

        {showFooter && (
          <div className="tags-popup-footer">
            <button className="btn secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              className="btn primary"
              onClick={async () => {
                // ensure latest data is propagated
                await refreshLocalTags();
                onClose();
              }}
              disabled={saving}
            >
              Done
            </button>
          </div>
        )}
      </div>
    </Overlay>
  );
});

TagsPopup.displayName = "TagsPopup";

export default TagsPopup;
