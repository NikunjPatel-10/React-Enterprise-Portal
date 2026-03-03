"use client";

import { useEffect, useRef, useState } from "react";
import "./FieldListTable.css";
import FieldListTableRow from "./FieldListTableRow/FieldListTableRow";
import { IFields } from "../../../utilities/models/create-field.model";
import { sort, sortDownArrow, sortUpArrow } from "../../../../../shared/utilities/assets/shared.assets";
import EmptyTable from "../../../../../shared/components/EmptyTable/EmptyTable";
import {SortOrder} from "../../../../../core/utilities/enums/core.enum.ts";

interface FieldListTableProps {
  FieldListData: IFields[];
  loading: boolean;
    onSortChange: (sort: string) => void,
  setSortBy?: (sort: string) => void;

}

const FieldListTable = ({ FieldListData, loading,  onSortChange,setSortBy }: FieldListTableProps) => {
  const FieldListHeaders = [
    "Field Name",
    "Type",
    "Is Active",
    "Default Value",
    "Sequence No",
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
  const [checkedTcsName, setCheckedTcsName] = useState<{ sort: string }>({sort: SortOrder.DESC});
  const [checkedPercentage, setCheckedPercentage] = useState<{ sort: string }>({sort: SortOrder.DESC});

  // Update row heights when data changes
  useEffect(() => {
    const newHeights = rowRefs.current.map((row) => row?.offsetHeight || 0);
    setRowHeights(newHeights);
  }, [FieldListData]);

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
      handleSort("sequenceNo", setCheckedTcsName, checkedTcsName);


  const handleSortClickOnPercentage = () =>
      handleSort("fieldName", setCheckedPercentage, checkedPercentage);




  return (
    <div id="table-wrapper" className="table-section">
   
        <table className="data-table">
          <thead>
           <tr>
                        {FieldListHeaders.map((header) => (
                          <th key={header}>
                            <div className={header === "Created At" || header === "Updated At" || header === "Field Name" || header === "Sequence No" ? "updatedAt-sort" :''}>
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
                            )} {header === "Field Name" && (
                                <button className="icon-button" onClick={handleSortClickOnPercentage}>
                                  <img
                                      src={checkedPercentage.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                                      height={25}
                                      alt="Sort" />
                                </button>
                            )} {header === "Sequence No" && (
                                <button className="icon-button" onClick={handleSortClickOnTcsName}>
                                  <img
                                      src={checkedTcsName.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                                      height={25}
                                      alt="Sort" />
                                </button>
                            )}
                            </div>
                          </th>
                        ))}
                      </tr>
          </thead>
          <tbody>
            {FieldListData.length > 0 ? (
              FieldListData.map((field, index) => (
                <FieldListTableRow
                  key={field.fieldId}
                  field={field}
                  index={index}
                  ref={(el) => (rowRefs.current[index] = el)}
                />
              ))
            ) : (
              <tr>
                <td colSpan={FieldListHeaders.length} className="noData">
                 <EmptyTable/>
                </td>
              </tr>
            )}
          </tbody>
        </table>

    </div>
  );
};

export default FieldListTable;
