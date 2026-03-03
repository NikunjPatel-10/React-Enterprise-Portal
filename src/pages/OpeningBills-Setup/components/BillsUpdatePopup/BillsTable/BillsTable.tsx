
import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";
import "./BillsTable.css";


import DateRangePicker from "../../../../../shared/components/DateRangePicker/DateRangePicker";
import SearchableMultiSelectInput from "../../../../../shared/components/Inputs/SearchableMultiSelectInput/SearchableMultiSelectInput";
import SearchBar from "../../../../../shared/components/Inputs/SearchBar/SearchBar";
import {
  AddCircular,
  CloseCircle,
  RefreshCircle, sortDownArrow,
  sortUpArrow
} from "../../../../../shared/utilities/assets/shared.assets";
import EmptyTable from "../../../../../shared/components/EmptyTable/EmptyTable";
import BillsEditableTableRow, { TableHeader, TableRow } from "./BillsEditableTableRow";
import {SortOrder} from "../../../../../core/utilities/enums/core.enum.ts";

interface ValidationErrors {
  required: { clientId: string; field: string }[];
  amountMismatch: { clientId: string }[];
  futureDate: { clientId: string }[];
  duplicateBills: { clientId: string; message: string }[];
}


interface BillsEditableTableProps {
  headers: TableHeader[];
  data: TableRow[];
  setRows: React.Dispatch<React.SetStateAction<TableRow[]>>;
  ledgerAccountId: string;
  duplicateBillErrors?: { clientId: string; message: string }[];
  onRefresh?: () => void;
  hasUnsavedChanges?: boolean;
  onDateRangeChange?: (range: { startDate?: string; endDate?: string }) => void;
  dateRange?: { startDate?: string; endDate?: string };
  onBookFilterChange?: (bookIds: string[]) => void;
  selectedBookIds?: string[];
  onSearchChange?: (term: string) => void;
  hasSubmitClicked?: boolean;
  setHasSubmitClicked?: () => void;
  validationErrors?: ValidationErrors | null;
  setValidationErrors?: React.Dispatch<React.SetStateAction<ValidationErrors | null>>;
  /** New: Single row delete handler */
  onDelete?: (clientId: string) => void;
  onSortChange?: (sort: string) => void;
  setSortBy?: (sort: string) => void;
}
const ErrrorMessages: Record<string, string> = {
  bookType: "A book type is required to proceed",
  amount: "An amount is required to proceed",
  invoiceNo: "An invoice number is required to proceed",
  date: "A date is required to proceed",
};

const BillsEditableTable: React.FC<BillsEditableTableProps> = ({
  headers,
  data,
  setRows,
  validationErrors,
  setValidationErrors,
  duplicateBillErrors = [],
  onRefresh,
  hasUnsavedChanges,
  onDateRangeChange,
  dateRange,
  onBookFilterChange,
  selectedBookIds,
  onSearchChange,
  hasSubmitClicked,
  setHasSubmitClicked,
                                                                 onSortChange,
                                                                 setSortBy,
  onDelete, // Single delete handler
}) => {
  const [tempRows, setTempRows] = useState<TableRow[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showErrorBanner, setShowErrorBanner] = useState(false);
  const tableRef = useRef<HTMLTableElement>(null);
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const rowRefs = useRef<Map<string, HTMLTableRowElement>>(new Map());
  const sectionRef = useRef<HTMLDivElement>(null);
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

  const handleSortClick = () =>
      handleSort("createdAt", setChecked, checked);

  const handleSortClickOnUpdatedAt = () =>
      handleSort("updatedAt", setCheckedOnUpdatedAt, checkedOnUpdatedAt);

  const handleSortClickOnName = () =>
      handleSort("date", setCheckedName, checkedName);


  const handleSortClickOnPercentage = () =>
      handleSort("billNo", setCheckedPercentage, checkedPercentage);


  const isLastTempRowValid = useCallback(() => {
    if (tempRows.length === 0) return true;
    const last = tempRows[tempRows.length - 1];
    const required: (keyof TableRow)[] = ["bookType", "date", "billNumber", "amount"];
    return required.every((field) => {
      const v = last[field];
      if (v == null || v === "" || v === 0) return false;
    if (field === "amount") {
      const num = Number(v);
      return !isNaN(num) && num > 0 || 0.00;  
    }
      return true;
    });
  }, [tempRows]);

  const getCellError = (clientId: string, key: string): "required" | "duplicate" | null => {
    if (!validationErrors && duplicateBillErrors.length === 0) return null;

    const isRequired = validationErrors?.required.some(
      (e) => e.clientId === clientId && e.field === key
    );
    const isFutureDate =
      key === "date" && validationErrors?.futureDate.some((e) => e.clientId === clientId);

    if (isRequired || isFutureDate) return "required";

    const firstDuplicate = duplicateBillErrors[0];
    if (firstDuplicate && firstDuplicate.clientId === clientId && key === "billNumber") {
      return "duplicate";
    }
    return null;
  };

  const errorMessages = useMemo(() => {
    const messages: string[] = [];
    if (!hasSubmitClicked) return messages;

    // Required fields (grouped)
    const requiredFields = new Map<string, string>();
    validationErrors?.required.forEach((e) => {
      const header = headers.find((h) => h.key === e.field);
      if (header && !requiredFields.has(e.field)) {
     const customMsg = ErrrorMessages[e.field];
    requiredFields.set(e.field, customMsg || `${header.label} is required to proceed`);
      }
    });
    requiredFields.forEach((msg) => messages.push(msg));

    // Future date
    if (validationErrors?.futureDate.length) {
      messages.push("Please enter a valid date. Future dates are not allowed.");
    }

    // First duplicate only
    if (duplicateBillErrors.length > 0) {
      messages.push(duplicateBillErrors[0].message);
    }

    return messages;
  }, [hasSubmitClicked, validationErrors, duplicateBillErrors, headers]);

  const rows = useMemo(() => {
    const hasFilters =
      !!searchTerm ||
      (selectedBookIds?.length ?? 0) > 0 ||
      !!dateRange?.startDate ||
      !!dateRange?.endDate;

    if (hasFilters) return data;

    const merged: TableRow[] = [...data];
    tempRows.forEach((tempRow) => {
      if (!merged.some((r) => r.clientId === tempRow.clientId)) {
        merged.push(tempRow);
      }
    });
    return merged;
  }, [data, tempRows, searchTerm, selectedBookIds, dateRange]);

  useEffect(() => {
    setRows((prev) => {
      const nonTemp = prev.filter((r) => !r.clientId.startsWith("temp-"));
      return [...nonTemp, ...tempRows];
    });
  }, [tempRows, setRows]);

  useEffect(() => {
    if (hasSubmitClicked && (validationErrors || duplicateBillErrors.length > 0)) {
      setShowErrorBanner(true);
    } else {
      setShowErrorBanner(false);
    }
  }, [hasSubmitClicked, validationErrors, duplicateBillErrors]);

  const totalAmount = useMemo(() => {
    return rows.reduce((sum, r) => sum + (Number(r.amount) || 0), 0).toFixed(2);
  }, [rows]);

  const handleChange = (clientId: string, key: string, value: any) => {
    // Update row data
    if (clientId.startsWith("temp-")) {
      setTempRows((prev) =>
        prev.map((row) => (row.clientId === clientId ? { ...row, [key]: value } : row))
      );
    } else {
      setRows((prev) =>
        prev.map((row) => (row.clientId === clientId ? { ...row, [key]: value } : row))
      );
    }

    // Dynamically clear validation errors
    if (validationErrors) {
      const newValidation = { ...validationErrors };

      // required
      newValidation.required = newValidation.required.filter(
        (err) => !(err.clientId === clientId && err.field === key && value !== "" && value != null)
      );

      // future date
      if (key === "date") {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const selected = new Date(value);
        if (selected <= today) {
          newValidation.futureDate = newValidation.futureDate.filter(
            (err) => err.clientId !== clientId
          );
        }
      }

      // duplicate bill
      if (key === "billNumber" || key === "bookType") {
        newValidation.duplicateBills = newValidation.duplicateBills.filter(
          (err) => err.clientId !== clientId
        );
      }

      const hasAnyError =
        newValidation.required.length ||
        newValidation.futureDate.length ||
        newValidation.duplicateBills.length;

      if (!hasAnyError) setShowErrorBanner(false);
      setValidationErrors?.(newValidation);
    }
  };

  const addRow = () => {
    const newRow: TableRow = {
      clientId: `temp-${crypto.randomUUID()}`,
      billId: "",
      date: "",
      billNumber: "",
      bookType: "",
      amount: '',
      pendingAmount: 0,
      description: "",
    };

    setTempRows((prev) => {
      const next = [...prev, newRow];
      setTimeout(() => {
        const tr = rowRefs.current.get(newRow.clientId);
        if (!tr) return;
        const firstCell = tr.querySelector<HTMLElement>("[data-first-cell]");
        firstCell?.focus();

        sectionRef.current?.scrollTo({
          top: tr.offsetTop - (sectionRef.current?.offsetTop ?? 0) + 100,
          behavior: "smooth",
        });
      }, 0);
      return next;
    });
  };
const onDeleteRow = useCallback(
    (clientId: string) => {
      // Remove from temp rows
      setTempRows((prev) => prev.filter((r) => r.clientId !== clientId));

      // Remove from main rows
      setRows((prev) => prev.filter((r) => r.clientId !== clientId));

      // Clean validation errors
      if (validationErrors) {
        const cleaned = {
          required: validationErrors.required.filter((e) => e.clientId !== clientId),
          amountMismatch: validationErrors.amountMismatch.filter((e) => e.clientId !== clientId),
          futureDate: validationErrors.futureDate.filter((e) => e.clientId !== clientId),
          duplicateBills: validationErrors.duplicateBills.filter((e) => e.clientId !== clientId),
        };
        setValidationErrors?.(cleaned);
      }
    },
    [setRows, validationErrors, setValidationErrors]
  );
  const resetTable = () => {

    setSearchTerm("");
    setTempRows([]);
    setShowErrorBanner(false);
    onRefresh?.();
    onBookFilterChange?.([]);
    onSearchChange?.("");
    onDateRangeChange?.({});
  };

  const handleKeyNav = useCallback(
    (e: React.KeyboardEvent<HTMLElement>) => {
      const focusable = tableRef.current?.querySelectorAll<HTMLElement>("input, select");
      if (!focusable) return;
      const current = e.target as HTMLElement;
      const idx = Array.from(focusable).indexOf(current);
      if (idx === -1) return;

      let nextIdx = idx;
      const cols = headers.length; 
      switch (e.key) {
        case "ArrowRight":
          nextIdx++;
          break;
        case "ArrowLeft":
          nextIdx--;
          break;
        case "ArrowDown":
          nextIdx += cols;
          break;
        case "ArrowUp":
          nextIdx -= cols;
          break;
        default:
          return;
      }

      e.preventDefault();
      const max = rows.length * cols;
      if (nextIdx >= 0 && nextIdx < max) {
        focusable[nextIdx]?.focus();
      }
    },
    [headers.length, rows.length]
  );

  const bookoptions = headers
    .filter((h) => h.type === "select")
    .flatMap((h) => h.options ?? []);

  const isFirstEditable = (colIdx: number) => colIdx === 0;


  return (
    <div className="editable-table-wrapper">
      {/* ---------- ACTIONS ---------- */}
      <div className="table-actions">
        <div className="table-action-left">
          <DateRangePicker value={dateRange} onChange={onDateRangeChange} />
          <span className="divider"></span>
          <SearchableMultiSelectInput
            options={bookoptions}
            value={selectedBookIds}
            onChange={(ids) => onBookFilterChange?.(ids as string[])}
            title="Filter by Books"
          />
          <span className="divider"></span>
          <SearchBar
            searchValue={searchTerm}
            onChange={(term) => {
              setSearchTerm(term);
              if (debounceTimeoutRef.current) clearTimeout(debounceTimeoutRef.current);
              debounceTimeoutRef.current = setTimeout(() => {
                onSearchChange?.(term);
              }, 300);
            }}
            placeholder="Search by bill & desc..."
            title="Search by bill number & description"
          />
        </div>

        <div className="table-action-right">
          <button
            disabled={!isLastTempRowValid()}
            className="add-btn"
            onClick={addRow}
            type="button"
            title={isLastTempRowValid() ? "Add New Row" : "Fill out all required fields"}
          >
            <img height={24} src={AddCircular} alt="Add" />
          </button>
          <span className="divider"></span>
          <button className="reset-btn" onClick={resetTable} type="button" title="Reset (Undo All)">
            <img src={RefreshCircle} alt="Reset" />
          </button>
        </div>
      </div>

      {/* ---------- TABLE ---------- */}
      <div ref={sectionRef} className="editable-table-section">
        <table className="editable-table" ref={tableRef}>
          <thead>
            <tr>
              {/* Checkbox Header - Commented out */}
              {/* <th className="checkbox-cell-header">
                <CheckboxButton
                  name="selectAll"
                  checked={selectedRows.size === rows.length && rows.length > 0}
                  onChange={() => {
                    setSelectedRows(
                      selectedRows.size === rows.length
                        ? new Set()
                        : new Set(rows.map((r) => r.clientId))
                    );
                  }}
                />
              </th> */}
              {headers.map((h) => (
                <th key={h.key} style={{ width: h.width, textAlign: h.align ?? "left" }}>
                  <div className={h.label === "Created At" || h.label === "Updated At" || h.label === "Date" || h.label === "Bill Number" ? "updatedAt-sort" :''}>

                    {h.label}
                    {h.label === "Created At" && (
                        <button className="icon-button" onClick={handleSortClick}>
                          <img
                              src={checked.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                              height={25}
                              alt="Sort" />
                        </button>
                    )} {h.label === "Updated At" && (
                      <button className="icon-button" onClick={handleSortClickOnUpdatedAt}>
                        <img
                            src={checkedOnUpdatedAt.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                            height={25}
                            alt="Sort" />
                      </button>
                  )} {h.label === "Date" && (
                      <button className="icon-button" onClick={handleSortClickOnName}>
                        <img
                            src={checkedName.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                            height={25}
                            alt="Sort" />
                      </button>
                  )} {h.label === "Bill Number" && (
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
            {rows.map((row, index) => (
              <BillsEditableTableRow
                index={index}
                key={row.clientId}
                row={row}
                headers={headers}
                // isSelected={selectedRows.has(row.clientId)}
                isFirstEditable={isFirstEditable}
                errorType={getCellError}
                // onToggleSelect={toggleSelect}
                onChange={handleChange}
                onKeyNav={handleKeyNav}
                onDelete={onDeleteRow} 
                rowRef={(el) => {
                  if (el) rowRefs.current.set(row.clientId, el);
                  else rowRefs.current.delete(row.clientId);
                }}
              />
            ))}
          </tbody>
        </table>

        {rows.length === 0 && (
          <p className="no-data">
            <EmptyTable />
          </p>
        )}
      </div>

      {/* ---------- ERROR BANNER ---------- */}
      {showErrorBanner && errorMessages.length > 0 && (
        <div className="error-banner">
          <div className="error-banner-content">
            <strong>Validation Errors:</strong>
            <ul className="error-list">
              {errorMessages.map((msg, i) => (
                <li key={i}>{msg}</li>
              ))}
            </ul>
          </div>
          <button
            className="error-banner-close"
            onClick={() => {
              setHasSubmitClicked?.();
              setShowErrorBanner(false);
            }}
            aria-label="Close"
          >
            <img src={CloseCircle} alt="Close" />
          </button>
        </div>
      )}

      {/* ---------- SUMMARY FOOTER ---------- */}
      <div className="table-summary-footer">
        <span className="summary-count">
          {rows.length} row{rows.length !== 1 ? "s" : ""}
        </span>
        <span className="summary-total">
          Total Amount: <span className="summary-amount">₹{totalAmount}</span>
        </span>
      </div>
    </div>
  );
};

export default BillsEditableTable;