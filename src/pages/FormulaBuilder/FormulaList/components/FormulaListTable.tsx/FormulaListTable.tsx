"use client";

import { useEffect, useRef, useState } from "react";
import "./FormulaListTable.css";
import FormulaListTableRow from "./FormulaListTableRow/FormulaListTableRow";

import {sort, sortDownArrow, sortUpArrow} from "../../../../../shared/utilities/assets/shared.assets";
import EmptyTable from "../../../../../shared/components/EmptyTable/EmptyTable";
import { IFormulaListData } from "../../../utilities/models/formula.model";
import {SortOrder} from "../../../../../core/utilities/enums/core.enum.ts";

interface FormulaListTableProps {
  FormulaListData: IFormulaListData[];
  loading: boolean;
    onSortChange: (sort: string) => void,
  setSortBy?: (sort: string) => void;

}

const FormulaListTable = ({ FormulaListData,   onSortChange, setSortBy }: FormulaListTableProps) => {
  const FormulaListHeaders = [
    "Formula Name",
    "Is Active",
    "System Formula",
    "Description",
    "Created At",
    "Created By",
    "Updated At",
    "Updated By",
  ];
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const [rowHeights, setRowHeights] = useState<number[]>([]);

  const [checked, setChecked] = useState<{ sort: string }>({ sort: SortOrder.DESC });
  const [checkedOnUpdatedAt, setCheckedOnUpdatedAt] = useState<{ sort: string }>({sort: SortOrder.DESC});
  const [checkedName, setCheckedName] = useState<{ sort: string }>({sort: SortOrder.DESC});

  // Update row heights when data changes
  useEffect(() => {
    const newHeights = rowRefs.current.map((row) => row?.offsetHeight || 0);
    setRowHeights(newHeights);
  }, [FormulaListData]);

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

  const handleSortClickOnName = () =>
      handleSort("formulaName", setCheckedName, checkedName);


  return (
    <div id="table-wrapper" className="table-section">

        <table className="data-table">
          <thead>
           <tr>
                        {FormulaListHeaders.map((header) => (
                          <th key={header} className={header === "Created At" || header === "Updated At" || header === "Formula Name" ? "updatedAt-sort" :''}>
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
                          )} {header === "Formula Name" && (
                              <button className="icon-button" onClick={handleSortClickOnName}>
                                <img
                                    src={checkedName.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                                    height={25}
                                    alt="Sort" />
                              </button>
                          )}
                          </th>
                        ))}
                      </tr>
          </thead>
          <tbody>
            {FormulaListData.length > 0 ? (
              FormulaListData.map((formula, index) => (
                <FormulaListTableRow
                  key={formula.formulaId}
                  formula={formula}
                  index={index}
                  ref={(el) => (rowRefs.current[index] = el)}
                />
              ))
            ) : (
              <tr>
                <td colSpan={FormulaListHeaders.length} className="noData">
                 <EmptyTable/>
                </td>
              </tr>
            )}
          </tbody>
        </table>
     
    </div>
  );
};

export default FormulaListTable;
