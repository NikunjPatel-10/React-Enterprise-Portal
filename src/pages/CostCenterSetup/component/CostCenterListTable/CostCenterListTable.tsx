"use client";

import { useEffect, useRef, useState } from "react";
import './CostCenterListTable.css'
import Loader from "../../../../shared/components/Loader/Loader";
import { sort, sortDownArrow, sortUpArrow } from "../../../../shared/utilities/assets/shared.assets";
import CostCenterListTableRow from "./CostCenterListTableRow/CostCenterListTableRow";
import { ICostCenter } from "../../utilities/models/cost-center.model";
import EmptyTable from "../../../../shared/components/EmptyTable/EmptyTable";
import { SortOrder } from "../../../../core/utilities/enums/core.enum";

interface CostCenterListTableProps {
  costCenterData: ICostCenter[];
  loading: boolean;
  onSortChange:(sort: string)=> void,
  onRefreshApi:any,
  setSortBy?: (sort: string) => void;
}

const CostCenterListTable = ({
  costCenterData,
  loading,
  onSortChange,
                               onRefreshApi,
                               setSortBy
}: CostCenterListTableProps) => {
  const tableHeaders = [
    "",
    "Cost Center Name",
    "Status",
    "Description",
    "Created At", 
    "Created By",
    "Updated At",
    "Updated By"
  ];
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const [rowHeights, setRowHeights] = useState<number[]>([]);
  const [checked, setChecked] = useState<{ sort: string }>({sort: SortOrder.DESC});
  const [checkedOnUpdatedAt, setCheckedOnUpdatedAt] = useState<{ sort: string }>({sort: SortOrder.DESC});
  const [checkedCostName, setCheckedCostName] = useState<{ sort: string }>({sort: SortOrder.DESC});

  // Update row heights when data changes
  useEffect(() => {
    const newHeights = rowRefs.current.map((row) => row?.offsetHeight || 0);
    setRowHeights(newHeights);
  }, [costCenterData]);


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

  const handleSortClickOnCostName = () =>
      handleSort("costCenterName", setCheckedCostName, checkedCostName);


  return (
    <div id='table-wrapper' className="table-section">
    
        <table className="data-table">
          <thead>
            <tr>
              {tableHeaders.map((header) => (
                <th key={header} className={header === "Updated At"  || header === "Created At" ||header === "Cost Center Name" ? "updatedAt-sort" :''}>
                  {header}
                  {header === "Updated At" && (
                      <button className="icon-button" onClick={handleSortClickOnUpdatedAt}>
                           <img 
                            src={checkedOnUpdatedAt.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                            height={25}
                            alt="Sort" />
                         </button>
                  )}{header === "Created At" && (
                      <button className="icon-button" onClick={handleSortClick}>
                           <img
                            src={checked.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                            height={25}
                            alt="Sort" />
                         </button>
                  )}{header === "Cost Center Name" && (
                      <button className="icon-button" onClick={handleSortClickOnCostName}>
                           <img
                            src={checkedCostName.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                            height={25}
                            alt="Sort" />
                         </button>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {costCenterData && costCenterData.length >0 ?
            costCenterData.map((costCenter, index) => (
              <CostCenterListTableRow
                key={costCenter.costCenterId}
                costCenter={costCenter}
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

export default CostCenterListTable;