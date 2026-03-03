import {useEffect, useRef, useState} from "react";
import './GstGroupSetupListTable.css'
import GstGroupSetupListTableRow from "./GstGroupSetupListTableRow/GstGroupSetupListTableRow.tsx";
import {GstGroupModelList} from "../../utilities/services/gst-group.service.tsx";
import {useNavigate} from "react-router-dom";
import {sortDownArrow, sortUpArrow} from "../../../../shared/utilities/assets/shared.assets.ts";
import EmptyTable from "../../../../shared/components/EmptyTable/EmptyTable.tsx";
import { SortOrder } from "../../../../core/utilities/enums/core.enum.ts";
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";

interface StockCategoryTableProps {
    gstGroup: GstGroupModelList[];
    isLoading: boolean;
    onSortChange?: (sort: string) => void;
    setSortBy?: (sort: string) => void;
    onRowClick?: (rowData: GstGroupModelList) => void;
    onEdit?: (rowData: GstGroupModelList) => void;
    onView?: (rowData: GstGroupModelList) => void;
}

const GstGroupSetupListTable = ({
                                    gstGroup,
                                    isLoading,
                                    onSortChange,
                                    onRowClick,
                                    onView,
                                    setSortBy,

                                }: StockCategoryTableProps) => {
    const navigate = useNavigate();

    const tableHeaders = [
        "Group Name",
        "Status",
        "Description",
        "System Group",
        "Created At",
        "Created By",
        "Updated At",
        "Updated By",
        "Conditions",
    ];
    const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
    const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
    const [rowHeights, setRowHeights] = useState<number[]>([]);

    const [checked, setChecked] = useState<{ sort: string }>({ sort: SortOrder.DESC });
    const [checkedOnUpdatedAt, setCheckedOnUpdatedAt] = useState<{ sort: string }>({sort: SortOrder.DESC});
    const [checkedTcsName, setCheckedTcsName] = useState<{ sort: string }>({sort: SortOrder.DESC});

    useEffect(() => {
        const newHeights = rowRefs.current.map((row) => row?.offsetHeight || 0);
        setRowHeights(newHeights);
    }, [gstGroup]);

    const handleSort = (field: string, setter: any, state: any) => {
        const newOrder = state.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC;

        onSortChange?.(newOrder);
        setSortBy?.(field);
        setter({ sort: newOrder });
    };

    const handleSortClick = () =>
        handleSort("createdAt", setChecked, checked);

    const handleSortClickOnUpdatedAt = () =>
        handleSort("updatedAt", setCheckedOnUpdatedAt, checkedOnUpdatedAt);

    const handleSortClickOnTcsName = () =>
        handleSort("groupName", setCheckedTcsName, checkedTcsName);



    return (
        <div id="table-wrapper" className="table-section">
            {/* <div className="table-container"> */}
                <table className="data-table">
                    <thead>
                    <tr>
                        {tableHeaders.map((header) => (
                            <th key={header} className={header === "Created At" || header === "Updated At" || header === "Group Name" ? "updatedAt-sort" :''}>
                                {header}
                                {header === "Created At" && (
                                    <button className="icon-button" onClick={handleSortClick}>
                                        <img
                                            src={checked.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                                            height={25}
                                            alt="Sort" />
                                    </button>
                                )} {header === "Updated At" && (
                                <button className="icon-button" onClick={handleSortClickOnUpdatedAt}>
                                    <img
                                        src={checkedOnUpdatedAt.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                                        height={25}
                                        alt="Sort" />
                                </button>
                            )}
                                {header === "Group Name" && (
                                <button className="icon-button" onClick={handleSortClickOnTcsName}>
                                    <img
                                        src={checkedTcsName.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                                        height={25}
                                        alt="Sort" />
                                </button>
                            )}
                            </th>
                        ))}

                    </tr>
                    </thead>
                    <tbody>
                    {
                        gstGroup.length > 0 ?
                            gstGroup.map((category, index) => (
                                <GstGroupSetupListTableRow
                                    key={index}
                                    category={category}
                                    index={index}
                                    rowRefs={rowRefs}
                                    rowHeights={rowHeights}
                                    onRowClick={onRowClick}
                                    onEdit={() => {
                                        navigate(ROUTES.UPDATE_GST_GROUP_SETUP, {
                                            state: {
                                                stockCategory: category
                                            }
                                        });
                                    }}
                                    onView={() => {
                                        navigate(ROUTES.VIEW_GST_GROUP_SETUP, {
                                            state: {
                                                stockCategory: category
                                            }
                                        });
                                    }}
                                    popoverOpenRow={popoverOpenRow}
                                    setPopoverOpenRow={setPopoverOpenRow}
                                />
                            ))
                            :
                            <tr>
                                <td colSpan={tableHeaders.length} className="noData">
                                    <EmptyTable/>
                                </td>
                            </tr>
                    }
                    </tbody>
                </table>
            {/* </div> */}
        </div>
    );
};

export default GstGroupSetupListTable;
