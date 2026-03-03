
import { useEffect, useRef, useState } from "react";
import './OpeningBalanceListTable.css'
import OpeningBalanceListTableRow from "./OpeningBalanceTableRow/OpeningBalanceListTableRow";
import {  sortDownArrow, sortUpArrow } from "../../../../shared/utilities/assets/shared.assets";
import EmptyTable from "../../../../shared/components/EmptyTable/EmptyTable";
import { SortOrder } from "../../../../core/utilities/enums/core.enum";
import { IOpeningBalanceRecord, ISaveOpeningBalancePayload } from "../../models/openingBalance.model";

interface OpeningBalanceListTableProps {
  OpeningBalanceListData: IOpeningBalanceRecord[];
  loading: boolean;
  onSortChange:(sort : string)=> void;
  onOpeningBalanceEdit?: (data:any) => void;
  setSortBy?: (sort: string) => void;
}

const OpeningBalanceListTable = ({
  OpeningBalanceListData,
  loading,
  onSortChange,
  onOpeningBalanceEdit,
    setSortBy,
}: OpeningBalanceListTableProps) => {
  const tableHeaders = [
    "Ledger Account Name",
    "Ledger Account Code",
    "Debit Balance",
    "Credit Balance",
    "Opening Bills", 
  ];
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const [rowHeights, setRowHeights] = useState<number[]>([]);
  const [checked, setChecked] = useState<{ sort: string }>({ sort: SortOrder.DESC });
  const [checkedOnUpdatedAt, setCheckedOnUpdatedAt] = useState<{ sort: string }>({sort: SortOrder.DESC});
  const [checkedName, setCheckedName] = useState<{ sort: string }>({sort: SortOrder.DESC});
  const [checkedPercentage, setCheckedPercentage] = useState<{ sort: string }>({sort: SortOrder.DESC});

  const handleSort = (field: string, setter: any, state: any) => {
    const newOrder = state.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC;

    onSortChange?.(newOrder);
    setSortBy?.(field);
    setter({ sort: newOrder });
  };

  const handleSortClickOnUpdatedAt = () =>
      handleSort("updatedAt", setCheckedOnUpdatedAt, checkedOnUpdatedAt);

  const handleSortClickOnName = () =>
      handleSort("ledgerAccountName", setCheckedName, checkedName);


  const handleSortClickOnPercentage = () =>
      handleSort("ledgerAccountCode", setCheckedPercentage, checkedPercentage);


  // Update row heights when data changes
  useEffect(() => {
    const newHeights = rowRefs.current.map((row) => row?.offsetHeight || 0);
    setRowHeights(newHeights);
  }, [OpeningBalanceListData]);



  return (
    <div className="opening-balance-table-section">
        <table className="data-table">
          <thead>
            <tr>
              {tableHeaders.map((header) => (
                <th key={header}>
                  <div className={header === "Ledger Account Name" || header === "Ledger Account Code" || header === "Updated At" ? "updatedAt-sort" :''}>

                    {header}
                    {header === "Updated At" && (
                      <button className="icon-button" onClick={handleSortClickOnUpdatedAt}>
                        <img
                            src={checkedOnUpdatedAt.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                            height={25}
                            alt="Sort" />
                      </button>
                  )} {header === "Ledger Account Name" && (
                      <button className="icon-button" onClick={handleSortClickOnName}>
                        <img
                            src={checkedName.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                            height={25}
                            alt="Sort" />
                      </button>
                  )} {header === "Ledger Account Code" && (
                      <button className="icon-button" onClick={handleSortClickOnPercentage}>
                        <img
                            src={checkedPercentage.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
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
            {OpeningBalanceListData && OpeningBalanceListData.length >0 ?
            OpeningBalanceListData.map((openingBalance, index) => (
              <OpeningBalanceListTableRow
                key={openingBalance.balanceId}
                openingBalance={openingBalance}
                index={index}
                ref={(el) => (rowRefs.current[index] = el)}
                onEdit={onOpeningBalanceEdit}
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

export default OpeningBalanceListTable;