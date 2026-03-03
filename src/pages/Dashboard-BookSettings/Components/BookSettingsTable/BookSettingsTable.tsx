import { useEffect, useRef, useState } from "react";
import styles from "./BookSettingsTable.module.css";
import BookSettingsTableRow from "./BookSettingsTableRow.tsx";
import {BookSettingsData} from "../../models/book-settings.model.ts";
import EmptyTable from "../../../../shared/components/EmptyTable/EmptyTable.tsx";
import {SortOrder} from "../../../../core/utilities/enums/core.enum.ts";
import {sortDownArrow, sortUpArrow} from "../../../../shared/utilities/assets/shared.assets.ts";
import {BOOKS_STRINGS} from "../../../Book-Settings-Form/utilities/books-strings.tsx";

interface BookSettingsTableProps {
    data: BookSettingsData[];
    onRowClick?: (rowData: { customerName: string; email: string; phone: string; status: string; important: boolean }) => void;
  onEdit?: () => void;
  onView?: () => void;
  onRefreshApi?: () => void;
    onSortChange?: (sort: string) => void;
    setSortBy?: (sort: string) => void;
}

const BookSettingsTableView = ({
  data,
  onRowClick,
                             onRefreshApi,
                                   onSortChange,
                                   setSortBy,
                       }: BookSettingsTableProps) => {

    const [checked, setChecked] = useState<{ sort: string }>({ sort: SortOrder.DESC });
    const [checkedOnUpdatedAt, setCheckedOnUpdatedAt] = useState<{ sort: string }>({sort: SortOrder.DESC});
    const [checkedName, setCheckedName] = useState<{ sort: string }>({sort: SortOrder.DESC});

    const tableHeaders = [
        "",
        BOOKS_STRINGS.BOOK_NAME,
        BOOKS_STRINGS.LEDGER_ACCOUNT_CODE,
        BOOKS_STRINGS.OPENING_BALANCE,
        BOOKS_STRINGS.OPENING_BALANCE_TYPE,
        BOOKS_STRINGS.DEFAULT_PAY_MODE,
        BOOKS_STRINGS.INVOICE_MODE,
        BOOKS_STRINGS.TDS_APPLICABLE,
        BOOKS_STRINGS.CREATED_AT,
        BOOKS_STRINGS.CREATED_BY,
        BOOKS_STRINGS.UPDATED_AT,
        BOOKS_STRINGS.UPDATED_BY,
    ];
    const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
    const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
    const [rowHeights, setRowHeights] = useState<number[]>([]);

  useEffect(() => {
    const newHeights = rowRefs.current.map((row) => row?.offsetHeight || 0);
    setRowHeights(newHeights);
  }, [data]);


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
        handleSort("bookName", setCheckedName, checkedName);


    return (
    <div id="table-wrapper" className={styles.tableSection}>
    
        <table className={styles.dataTable}>
          <thead>
            <tr>
                {tableHeaders.map((header) => (
                    <th key={header} className={header === BOOKS_STRINGS.CREATED_AT || header === BOOKS_STRINGS.UPDATED_AT || header === BOOKS_STRINGS.BOOK_NAME  ? "updatedAt-sort" :''}>
                        {header}
                        {header === BOOKS_STRINGS.CREATED_AT && (
                            <button className="icon-button" onClick={handleSortClick}>
                                <img
                                    src={checked.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                                    height={25}
                                    alt="Sort" />
                            </button>
                        )}{header === BOOKS_STRINGS.UPDATED_AT && (
                            <button className="icon-button" onClick={handleSortClickOnUpdatedAt}>
                                <img
                                    src={checkedOnUpdatedAt.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                                    height={25}
                                    alt="Sort" />
                            </button>
                        )}{header === BOOKS_STRINGS.BOOK_NAME && (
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
            {data && data.length > 0 ? (
              data.map((dataValue: BookSettingsData, index) => (
                <BookSettingsTableRow
                  key={index}
                  bookDataSetting={dataValue}
                  index={index}
                  rowRefs={rowRefs}
                  rowHeights={rowHeights}
                  onRowClick={onRowClick}
                  popoverOpenRow={popoverOpenRow}
                  setPopoverOpenRow={setPopoverOpenRow}
                  onRefreshApi={onRefreshApi}
                />
              ))
            ) : (
              <tr>
                <td colSpan={tableHeaders.length} className="noData">
                  <EmptyTable />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      
    </div>
  );
};

export default BookSettingsTableView;
