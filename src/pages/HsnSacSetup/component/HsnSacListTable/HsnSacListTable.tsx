"use client";

import { useEffect, useRef, useState } from "react";
import './HsnSacListTable.css'
import { sortDownArrow, sortUpArrow } from "../../../../shared/utilities/assets/shared.assets";
import HsnSacListTableRow from "./HsnSacListTableRow/HsnSacListTableRow";
import { IHsnSac } from "../../utilities/models/hsnSac.model";
import EmptyTable from "../../../../shared/components/EmptyTable/EmptyTable";
import { SortOrder } from "../../../../core/utilities/enums/core.enum";

interface UnitListTableProps {
  hsnSacData: IHsnSac[];
  loading: boolean;
  onSortChange:(sort : string)=> void,
  onRefreshApi:any
  setSortBy:any
}

const HsnSacListTable = ({
  hsnSacData,
  loading,
  onSortChange,
  setSortBy,
                           onRefreshApi
}: UnitListTableProps) => {
  const tableHeaders = [
    "",
    "Code",
    "Type",
    "GstGroup",
    "Status",
    "Description",
    "Created At", 
    "Created By",
    "Updated At",
    "Updated By"
  ];
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const [rowHeights, setRowHeights] = useState<number[]>([]);
  const [checked, setChecked] = useState<{ sort: string }>({ sort: SortOrder.DESC });
  const [checkedOnUpdatedAt, setCheckedOnUpdatedAt] = useState<{ sort: string }>({sort: SortOrder.DESC});
  const [checkedPercentage, setCheckedPercentage] = useState<{ sort: string }>({sort: SortOrder.DESC});

  // Update row heights when data changes
  useEffect(() => {
    const newHeights = rowRefs.current.map((row) => row?.offsetHeight || 0);
    setRowHeights(newHeights);
  }, [hsnSacData]);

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

  const handleSortClickOnPercentage = () =>
      handleSort("code", setCheckedPercentage, checkedPercentage);



  return (
    <div id="table-wrapper" className="table-section">
  
        <table className="data-table">
          <thead>
            <tr>
              {tableHeaders.map((header) => (
                <th key={header} className={header === "Created At" || header === 'Updated At'|| header === 'Code' ? "updatedAt-sort" :''}>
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
                )} {header === "Code" && (
                    <button className="icon-button" onClick={handleSortClickOnPercentage}>
                      <img
                          src={checkedPercentage.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                          height={25}
                          alt="Sort" />
                    </button>
                )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {hsnSacData && hsnSacData.length >0 ?
            hsnSacData.map((hsnSac, index) => (
              <HsnSacListTableRow
                key={hsnSac.hsnSacId}
                hsnSac={hsnSac}
                index={index}
                ref={(el) => (rowRefs.current[index] = el)}
                onRefreshApi={onRefreshApi}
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
     
    </div>
  );
};

export default HsnSacListTable;