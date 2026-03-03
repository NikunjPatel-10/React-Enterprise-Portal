import React, {
    useEffect,
    useMemo,
    useRef,
    useState,
    forwardRef,
} from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { useAutoSelectData } from "./utilities/hooks/useAutoSelectData";
import * as Inputs from "./Variants";
import * as Options from "./OptionsVariants";
import SelectCheckbox from "./SelectCheckbox";
import { OptionVariant } from "./utilities/model/user-role-setup.model";

const SCROLLABLE_DIV_ID = "scrollableDiv";

const OPTION_COMPONENTS: Record<OptionVariant, React.FC<any>> = {
    branch: Options.BranchOption,
    employee: Options.EmployeeOption,
    customer: Options.CustomerOption,
    vendor: Options.VendorOption,
    department: Options.DepartmentOption,
    designation: Options.DesignationOption,
    rich: Options.RichOption,
    "name-only": Options.NameOnlyOption,
    detailed: Options.DetailedOption,
    "system-user": Options.SystemUserOption,
};

const CommonSearchableSelect = forwardRef<HTMLDivElement, any>(
    (
        {
            items = [],
            label,
            value,
            behavior = "single-select-search",
            variant = "standard",
            optionVariant = "rich",
            onChange,
            placeholder,
            showCheckbox = true,
            showClearButton = false,
            disabled = false,
            required = false,
            errorMessage = '',
            setOption,
            dynamicField = false,
            dependsOn = '',
            designationToExclude = '',

            /** NEW */
            paginationEnabled = false,
            pageSize = 100,
            showAllOptionOnBranchField = false,
        },
        ref
    ) => {

        const isMulti =
            behavior === "multi-select" || behavior === "multi-select-search";

        const hasSearch =
            behavior === "single-select-search" ||
            behavior === "multi-select-search";

        /* ================= LOCAL STATE ================= */

        const [isOpen, setIsOpen] = useState(false);
        const [search, setSearch] = useState("");

        const [internalSelected, setInternalSelected] = useState<string[]>([]);
        const containerRef = useRef<HTMLDivElement>(null);
        const inputRef = useRef<HTMLInputElement>(null);

        /* ================= AUTO MODE ================= */

        const isAutoMode = items.length === 0;

        const auto = useAutoSelectData(
            optionVariant,
            hasSearch,
            paginationEnabled,
            pageSize,
            dependsOn,
            designationToExclude,
            showAllOptionOnBranchField
        );
        useEffect(() => {
            if (!dependsOn) {
                auto.reset();  // clear list
                return;
            }
            auto.refresh();    // refetch API with parent value
        }, [dependsOn]);

        const finalItems = isAutoMode ? auto.items : items;
        const hasMore = isAutoMode ? auto.hasMore : false;
        const loadMore = isAutoMode ? auto.loadMore : undefined;

        /* ================= SYNC INTERNAL VALUE ================= */

        useEffect(() => {
            if (isMulti) {
                if (Array.isArray(value)) {
                    setInternalSelected(value.map(String));
                }
            } else {
                setInternalSelected(value ? [String(value)] : []);
            }
        }, [value, isMulti]);

        /* ================= SELECTED ITEMS ================= */

        const selectedItems = useMemo(
            () =>
                finalItems.filter((i: any) =>
                    internalSelected.includes(String(i.id))
                ),
            [finalItems, internalSelected]
        );

        const selectedName = useMemo(() => {
            if (!selectedItems.length) return "";
            const names = selectedItems.map((i: any) => i.name || "");
            return isMulti ? names.join(", ") : names[0];
        }, [selectedItems, isMulti]);

        /* ================= HANDLERS ================= */

        const handleSelect = (id: string) => {
            if (isMulti) {
                const updated = internalSelected.includes(id)
                    ? internalSelected.filter((v) => v !== id)
                    : [...internalSelected, id];
                setInternalSelected(updated);
                onChange(updated);
            } else {
                setInternalSelected([id]);
                onChange(id);
                setIsOpen(false);
                setSearch("");
                if (isAutoMode) auto.setSearch("");
            }
        };

        const handleClear = () => {
            const emptyValue = isMulti ? [] : "";
            setInternalSelected([]);
            onChange(emptyValue);
            setSearch("");
            isAutoMode && auto.setSearch("");
            setIsOpen(false);
        };

        const handleSearchChange = (val: string) => {
            setSearch(val);
            if (isAutoMode) auto.setSearch(val);
        };

        /* ================= OUTSIDE CLICK ================= */

        useEffect(() => {
            const handler = (e: MouseEvent) => {
                if (
                    containerRef.current &&
                    !containerRef.current.contains(e.target as Node)
                ) {
                    setIsOpen(false);
                }
            };
            document.addEventListener("mousedown", handler);
            return () => document.removeEventListener("mousedown", handler);
        }, []);

        /* ================= OPTION COMPONENT ================= */

        const OptionComponent =
            OPTION_COMPONENTS[optionVariant] || Options.RichOption;

        const renderOption = (item: any) => {
            const itemId = String(item.id);
            const checked = internalSelected.includes(itemId);

            if (dynamicField) {
                setOption(item);
            }

            return (
                <div
                    key={item.id}
                    className="common-select-option"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleSelect(itemId);
                    }}
                >
                    {showCheckbox ? (
                        <SelectCheckbox
                            checked={checked}
                            onChange={() => {}}
                            label={<OptionComponent item={item} />}
                            name={item.id}
                            value="no"
                        />
                    ) : (
                        <OptionComponent item={item} />
                    )}
                </div>
            );
        };

        /* ================= RENDER ================= */

        return (
            <div
                ref={containerRef}
                className={`common-select-wrapper ${disabled ? "disabled" : ""}`}
            >
                {label && (
                    <label className="text-input-label">
                        {label}
                        {required && <span className="select-required">*</span>}
                    </label>
                )}

                <div
                    className={`common-select-main-box ${isOpen ? "is-open" : ""}`}
                    onClick={() => !disabled && setIsOpen(true)}
                >
                    <Inputs.StandardDisplay
                        isOpen={isOpen}
                        search={search}
                        selectedName={selectedName}
                        placeholder={placeholder}
                        disabled={disabled}
                        showClearButton={showClearButton}
                        showSearchInput={hasSearch}
                        inputRef={inputRef}
                        onSearchChange={handleSearchChange}
                        onClear={handleClear}
                        errorMessage={errorMessage}
                    />

                    {isOpen && (
                        <div className="common-select-dropdown" id={SCROLLABLE_DIV_ID}>

                            {paginationEnabled && loadMore ? (
                                <InfiniteScroll
                                    dataLength={finalItems.length}
                                    next={loadMore}
                                    hasMore={hasMore}
                                    scrollableTarget={SCROLLABLE_DIV_ID}
                                    loader={<div>Loading...</div>}
                                >
                                    {finalItems.length
                                        ? finalItems.map(renderOption)
                                        : <div className="select-empty-state">No options found</div>}
                                </InfiniteScroll>
                            ) : (
                                <>
                                    {finalItems.length
                                        ? finalItems.map(renderOption)
                                        : <div className="select-empty-state">No options found</div>}
                                </>
                            )}

                        </div>
                    )}

                </div>

                {errorMessage && <p className="text-input-error">{errorMessage}</p>}
            </div>
        );
    }
);

CommonSearchableSelect.displayName = "CommonSearchableSelect";
export default CommonSearchableSelect;