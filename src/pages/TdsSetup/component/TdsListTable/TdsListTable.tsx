"use client";

import { useEffect, useRef, useState } from "react";
import './TdsListTable.css'
import { sort, sortDownArrow, sortUpArrow } from "../../../../shared/utilities/assets/shared.assets";
import { ITdsTCS } from "../../utilities/models/tds.model";
import TdsListTableRow from "./TdsListTableRow/TdsListTableRow";
import EmptyTable from "../../../../shared/components/EmptyTable/EmptyTable";
import { SortOrder } from "../../../../core/utilities/enums/core.enum";
import { tableHeaders } from "../../utilities/constants/strings";

interface TdsListTableProps {
  tdsListData: ITdsTCS[];
  loading: boolean;
  onSortChange:(sort: string)=> void,
  setSortBy?: (sort: string) => void;

}

const TdsListTable = ({
  tdsListData,
  loading,
  onSortChange,
                        setSortBy
}: TdsListTableProps) => {

  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const [rowHeights, setRowHeights] = useState<number[]>([]);
  const [checked, setChecked] = useState<{ sort: string }>({ sort: SortOrder.DESC });
  const [checkedOnUpdatedAt, setCheckedOnUpdatedAt] = useState<{ sort: string }>({sort: SortOrder.DESC});
  const [checkedTcsName, setCheckedTcsName] = useState<{ sort: string }>({sort: SortOrder.DESC});
  const [checkedPercentage, setCheckedPercentage] = useState<{ sort: string }>({sort: SortOrder.DESC});
  // Update row heights when data changes
  useEffect(() => {
    const newHeights = rowRefs.current.map((row) => row?.offsetHeight || 0);
    setRowHeights(newHeights);
  }, [tdsListData]);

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
      handleSort("tdsName", setCheckedTcsName, checkedTcsName);


  const handleSortClickOnPercentage = () =>
      handleSort("percentage", setCheckedPercentage, checkedPercentage);



  return (
    <div id="table-wrapper" className="table-section">
    
        <table className="data-table">
          <thead>
            <tr>
              {tableHeaders.map((header) => (
                <th key={header} className={header === "Created At" || header === "Updated At" || header === "Percentage" || header === "TDS Name" ? "updatedAt-sort" :''}>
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
                )} {header === "Percentage" && (
                    <button className="icon-button" onClick={handleSortClickOnPercentage}>
                      <img
                          src={checkedPercentage.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                          height={25}
                          alt="Sort" />
                    </button>
                )} {header === "TDS Name" && (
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
            {tdsListData && tdsListData.length >0 ?
            tdsListData.map((tds, index) => (
              <TdsListTableRow
                key={tds.tdsTcsId}
                tds={tds}
                index={index}
                ref={(el) => (rowRefs.current[index] = el)}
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

export default TdsListTable;