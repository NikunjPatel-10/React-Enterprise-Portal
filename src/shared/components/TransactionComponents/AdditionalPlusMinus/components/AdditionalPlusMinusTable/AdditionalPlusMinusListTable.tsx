import { useEffect, useLayoutEffect, useRef, useState } from "react";
import './AdditionalPlusMinusListTable.css'
import AdditionalPlusMinusTableRow from "./AdditionalPlusMinusListTableRow/AdditionalPlusMinusListTableRow";
import { sortDownArrow, sortUpArrow } from "../../../../../../shared/utilities/assets/shared.assets";
import EmptyTable from "../../../../../../shared/components/EmptyTable/EmptyTable";
import { SortOrder } from "../../../../../../core/utilities/enums/core.enum";

interface AdditionalPlusMinusTableProps {
  AdditionalPlusMinusData: any;
  loading: boolean;
  onSortChange: (sort: string) => void;
  onEdit?: (id: any) => void;
  onDelete?: (id: any) => void;
}

const AdditionalPlusMinusTable = ({
  AdditionalPlusMinusData,
  onSortChange,
  onEdit,
  onDelete,
}: AdditionalPlusMinusTableProps) => {
  const tableHeaders = [
    "+/-",
    "Ledger Account Name",
    "Amount"
  ];

  const tableRef = useRef<HTMLTableElement | null>(null);
  const [colWidths, setColWidths] = useState<number[]>([]);
  const [checked, setChecked] = useState<{ sort: string }>({
    sort: SortOrder.DESC,
  });

  const handleSortClick = () => {
    const newSort =
      checked.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC;
    setChecked({ sort: newSort });
    onSortChange(newSort);
  };

  // ✅ Measure actual header cell widths
useLayoutEffect(() => {
  const timer = setTimeout(() => {
    if (!tableRef.current) return;
    const headerCells = tableRef.current.querySelectorAll('thead th');
    const widths = Array.from(headerCells).map(
      (cell) => (cell as HTMLElement).offsetWidth
    );
    setColWidths(widths);
  }, 0); // runs after paint

  return () => clearTimeout(timer);
}, [AdditionalPlusMinusData]);

  return (
    <div className="additional-plus-minus-table-section">
      <div className="table-container">
        <table className="data-table" ref={tableRef}>
          <thead>
            <tr>
              {tableHeaders.map((header) => (
                <th
                  key={header}
                  className={header === "Updated At" ? "updatedAt-sort" : ""}
                >
                  {header}
                  {header === "Updated At" && (
                    <button className="icon-button" onClick={handleSortClick}>
                      <img
                        src={
                          checked.sort === SortOrder.ASC
                            ? sortUpArrow
                            : sortDownArrow
                        }
                        alt="sort"
                        height={25}
                      />
                    </button>
                  )}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {AdditionalPlusMinusData && AdditionalPlusMinusData.length > 0 ? (
              AdditionalPlusMinusData.map((ledgerAdjustmentDetails: any, index) => (
                <AdditionalPlusMinusTableRow key={index} ledgerAdjustment={ledgerAdjustmentDetails} index={index} onEdit={onEdit} onDelete={onDelete} />
              ))
            ) : (
              <tr>
                <td colSpan={tableHeaders.length} className="noData">
                  <EmptyTable  tableHeight={150}/>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default AdditionalPlusMinusTable;
