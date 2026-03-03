
import { useEffect, useRef, useState } from "react";
import './UnitListTable.css'
import UnitListTableRow from "./UnitListTableRow/UnitListTableRow";
import { IUnit } from "../../utilities/models/unit.model";
import {  sortDownArrow, sortUpArrow } from "../../../../shared/utilities/assets/shared.assets";
import EmptyTable from "../../../../shared/components/EmptyTable/EmptyTable";
import { SortOrder } from "../../../../core/utilities/enums/core.enum";

interface UnitListTableProps {
  UnitListData: IUnit[];
  loading: boolean;
  onSortChange?: (sort: string) => void;
    onSortUnitNameChange?: (sort: string) => void;
    setSortBy?: (sort: string) => void;
  onRefreshApi:any,
}

const UnitListTable = ({
  UnitListData,
  loading,
  onSortChange,
  setSortBy,
  onSortUnitNameChange,
                        onRefreshApi
}: UnitListTableProps) => {
  const tableHeaders = [
    "",
    "Unit Name",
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
  }, [UnitListData]);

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


  const handleSortClickOnUnitName = () =>
      handleSort("unitName", setCheckedPercentage, checkedPercentage);



  return (
    <div id="table-wrapper" className="table-section">
    
        <table className="data-table">
          <thead>
            <tr>
              {tableHeaders.map((header) => (
                <th key={header} className={header === "Created At" || header === 'Unit Name'|| header === 'Updated At' ? "updatedAt-sort" :''}>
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
                )} {header === "Unit Name" && (
                    <button className="icon-button" onClick={handleSortClickOnUnitName}>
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
            {UnitListData && UnitListData.length >0 ?
            UnitListData.map((unit, index) => (
              <UnitListTableRow
                key={unit.unitId}
                unit={unit}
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

export default UnitListTable;