
import { useEffect, useRef, useState } from "react";
import "./ChangeSummaryCardTable.css";
import EmptyTable from "../../../../../../shared/components/EmptyTable/EmptyTable";


interface DashboardTableProps {
  data: any;
  onRowClick?: (rowData: Record<string, string | number | boolean>) => void;
  onDelete?: (rowData: Record<string, string | number | boolean>) => void;
  onEdit?: (rowData: Record<string, string | number | boolean>) => void;
  onView?: (rowData: Record<string, string | number | boolean>) => void;
  onDownload?: (rowData: Record<string, string | number | boolean>) => void;
  onRefresh?: (rowData: Record<string, string | number | boolean>) => void;
  isCustomerTable?: boolean;
  isNotesTable?: boolean;
  isDashboardTable?: boolean;
  isDocumentTable?: boolean;
}

const ChangeSummaryCardTable = ({
  data,

}: DashboardTableProps) => {

  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);// Refs for each row
  const [rowHeights, setRowHeights] = useState<number[]>([]);  // Heights of each row



  //This useEffect updates the row heights state
  useEffect(() => {
    const newHeights = rowRefs.current.map(row => row?.offsetHeight || 0);
    setRowHeights(newHeights);
  }, [data]); // update when data changes

  // if (!data || data.length === 0) {
  //   return <div className="table-section">No data available</div>;
  // }

  function prettifyKey(str) {
    return str
      .replace(/([A-Z])/g, ' $1')     // add space before capital letters
      .replace(/^./, c => c.toUpperCase()); // capitalize first character
  }

  return (


        <table className="data-table">
          <thead>
            <th >
              FieldName
            </th>
            <th >
              Old Value
            </th>
            <th >
              New Value
            </th>
          </thead>
          <tbody>
            {
              data && data[0]?.length > 0 ?
                data[0]?.map((item, index) => (
                  <tr
                    key={index}
                    ref={(el) => (rowRefs.current[index] = el)}  >
                    <td>{prettifyKey(item.path.split('.').pop().replace(/\[.*?\]/g, ''))}</td>
                    <td >{item.oldValue || '-'}</td>
                    <td >{item.newValue || '-'}</td>
                  </tr>
                ))
                :
                <tr>
                  <td colSpan={3} className="nodata-summary">
                    <EmptyTable />
                  </td>
                </tr>
            }
          </tbody>
        </table>
  );
};

export default ChangeSummaryCardTable;
