
import { useEffect, useRef, useState } from "react";
import './TcsListTable.css'
import { sort, sortDownArrow, sortUpArrow } from "../../../../shared/utilities/assets/shared.assets";
import { ITdsTCS } from "../../../TdsSetup/utilities/models/tds.model";
import TcsListTableRow from "./TcsListTableRow/TcsListTableRow";
import EmptyTable from "../../../../shared/components/EmptyTable/EmptyTable";
import { SortOrder } from "../../../../core/utilities/enums/core.enum";
import { tableHeaders } from "../../utilities/constants/strings";

interface TcsListTableProps {
  tcsListData: ITdsTCS[];
  loading: boolean;
  onSortChange:(sort: string)=> void,
  setSortBy?: (sort: string) => void;

}

const TcsListTable = ({
  tcsListData,
  loading,
  onSortChange,
                        setSortBy,
}: TcsListTableProps) => {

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
  }, [tcsListData]);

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
    <div id='table-wrapper' className="table-section">
  
        <table className="data-table">
          <thead>
            <tr>
              {tableHeaders.map((header) => (
                <th key={header} className={header === "Created At" || header === "Updated At" || header === "Percentage" || header === "TCS Name" ? "updatedAt-sort" :''}>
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
                  )} {header === "TCS Name" && (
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
            {tcsListData && tcsListData.length >0 ?
            tcsListData.map((tcs, index) => (
              <TcsListTableRow
                key={tcs.tdsTcsId}
                tcs={tcs}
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

export default TcsListTable;