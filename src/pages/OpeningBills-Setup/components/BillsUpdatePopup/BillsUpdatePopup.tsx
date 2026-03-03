
import React, { useEffect, useState, useMemo, useCallback } from "react";
import Overlay from "../../../../shared/components/Overlay/Overlay";
import { CloseCircle } from "../../../../shared/utilities/assets/shared.assets";
import { lockScroll, unlockScroll } from "../../../../shared/utilities/functions/scrollLock";
import styles from "./BillsUpdatePopup.module.css";
import {
  addOpeningBillsApi,
  getAllBookTypes,
  getAllOpeningBillsApi,
} from "../../services/openingBalance.service";
import {
  IOpeningBillsPayload,
  ISaveBillsPayload,
} from "../../models/openingBalance.model";
import { DeletePopup } from "../../../../shared/components/Popups/Popups";
import moment from "moment";
import { TableHeader } from "../../../../shared/components/BillsTable/EditableTableRow";
import ScreenHeader from "../BillsScreenHeader/BillsScreenHeader";
import BillsEditableTable from "./BillsTable/BillsTable";
import { useUnsavedChanges } from "../../../../shared/utilities/hooks/useUnsavedChanges";

interface TableRow {
  clientId: string;
  billId?: string;
  date?: string;
  billNumber?: string;
  bookType?: string;
  amount?: number;
  pendingAmount?: number;
  description?: string;
}

interface BankDetail {
  bankDetailId: string;
  bankName: string;
  accountNumber: string;
  accountType: string;
  ifscCode: string;
  micrCode: string;
  accountCategory: string;
  enterpriseId: string | null;
}

interface LedgerDetails {
  openingBalanceType: 'CR' | 'DR';
  description: string;
  openingBalance: number;
  panNumber: string;
  enterpriseId: string;
  accountCode: string;
  activeStatus: 'ACTIVE' | 'INACTIVE';
  ledgerHeadId: number;
  gstNumber: string;
  ledgerAccountId: string;
  accountType: string;
  isImportant: boolean | null;
  openingBillsCount: number;
  accountName: string;
  ledgerHeadName: string;
  bankDetails: BankDetail[];
}

interface ValidationErrors {
  required: { clientId: string; field: string }[];
  amountMismatch: { clientId: string }[];
  futureDate: { clientId: string }[];
  duplicateBills: { clientId: string; message: string }[];
}
export const BillsUpdatePopup = ({
  isOpen,
  onClose,
  ledgerAccountId = "",
  ledgerDetails,
  refreshOpeningBalance,
}: {
  isOpen: boolean;
  onClose: () => void;
  ledgerAccountId?: string;
  ledgerDetails?: LedgerDetails | null;
  refreshOpeningBalance?: () => void;
}) => {
  const [originalRows, setOriginalRows] = useState<TableRow[]>([]);
  const [rows, setRows] = useState<TableRow[]>([]);
  const [bookTypes, setBookTypes] = useState<{ value: string; label: string }[]>([]);
  const [saveClicked, setSaveClicked] = useState(false);
  const [validation, setValidation] = useState<ValidationErrors | null>(null);
  const [unsavedChangesAlertPopup, setUnsavedChangesAlertPopup] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState<{ startDate?: string; endDate?: string }>({});
  const [selectedBookIds, setSelectedBookIds] = useState<string[]>([]);
  const [isSubmitDone, setIsSubmitDone] = useState(false);
  const [sortBy, setSortBy] = useState<string>("updatedAt");
  const [sortDir, setSortDir] = useState<string>('DESC');
  // Lock scroll when open
  useEffect(() => {
    if (isOpen) {
      lockScroll();
    } else {
      unlockScroll();
    }
    return () => unlockScroll();
  }, [isOpen]);

  // Fetch Book Types
  useEffect(() => {
    if (!isOpen || !ledgerAccountId) return;

    const fetchBookTypes = async () => {
      try {
        const res = await getAllBookTypes();
        const books = res?.data?.rdata || [];
        setBookTypes(
          Array.isArray(books)
            ? books.map((item: any) => ({
              value: item.displayValue,
              label: item.displayName,
            }))
            : []
        );
      } catch (err) {
        console.error("Error fetching book types:", err);
      }
    };

    fetchBookTypes();
  }, [isOpen, ledgerAccountId]);
  const formatAmount = (value: any): string => {
    const num = parseFloat(String(value || "0"));
    return isNaN(num) ? "0.00" : num.toFixed(2);
  };
  // Fetch Bills
  const fetchBills = useCallback(async () => {
    if (!ledgerAccountId) return;

    const payload: IOpeningBillsPayload = {
      ledgerAccountId,
      searchText: searchTerm,
      bookIds: selectedBookIds.length ? selectedBookIds : undefined,
      startDate: dateRange.startDate ? moment(dateRange.startDate).format("YYYY-MM-DD") : undefined,
      endDate: dateRange.endDate ? moment(dateRange.endDate).format("YYYY-MM-DD") : undefined,
      sortDir: sortDir,
      sortBy: sortBy,
    };

    try {
      const res = await getAllOpeningBillsApi(payload);
      const data = res?.data?.rdata || [];

      const mappedRows: TableRow[] = data.map((bill: any) => ({
        clientId: bill.billId || `temp-${crypto.randomUUID()}`,
        billId: bill.billId || "",
        date: bill.date || "",
        billNumber: bill.billNo || "",
        bookType: bill.bookId || "",
        amount: formatAmount(bill.amount),
        description: bill.description || "",
      }));

      setOriginalRows(mappedRows);
      setRows(mappedRows);
      setSaveClicked(false);
      setValidation(null);
    } catch (err) {
      console.error("Error fetching bills:", err);
    }
  }, [ledgerAccountId, searchTerm, selectedBookIds, dateRange]);

  useEffect(() => {
    if (isOpen) fetchBills();
  }, [isOpen,sortDir,sortBy, fetchBills]);

  // Refresh
  const handleRefresh = useCallback(() => {
    setRows([...originalRows]);
    setSaveClicked(false);
    setValidation(null);
    setSearchTerm("");
    setDateRange({});
    setSelectedBookIds([]);
  }, [originalRows]);

  // Unsaved Changes
  const hasUnsavedChanges = useMemo(() => {
    if (rows.length !== originalRows.length) return true;
    return !rows.every((row, i) => {
      const orig = originalRows[i];
      if (!orig) return false;
      return (
        row.billId === orig.billId &&
        row.date === orig.date &&
        row.billNumber === orig.billNumber &&
        row.bookType === orig.bookType &&
        row.amount === orig.amount &&
        row.description === orig.description
      );
    });
  }, [rows, originalRows]);

  const { UnsavedChangesPopup, triggerUnsavedChangesGuard, } = useUnsavedChanges({
    hasUnsavedChanges: hasUnsavedChanges, isFormSubmitted: isSubmitDone, isDraftForm: false
  });

  const handleClose = async () => {
    if (hasUnsavedChanges) {
      const canClose = await triggerUnsavedChangesGuard();
      if (canClose) {
        handleRefresh?.();
        onClose();
      }
    } else {
      handleRefresh();
      onClose();
    }
  };


  // Validation
  const runValidation = useCallback(() => {
    const requiredFields = ["bookType", "date", "billNumber", "amount"];
    const required: ValidationErrors["required"] = [];
    const futureDate: ValidationErrors["futureDate"] = [];
    const duplicateBills: ValidationErrors["duplicateBills"] = [];

    rows.forEach((row) => {
      requiredFields.forEach((field) => {
        const val = (row as any)[field];

        if (!val || val === "" || val == null || Number(val) <= 0) {
          required.push({ clientId: row.clientId, field });
        }
      });

      if (row.date) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const selected = new Date(row.date);
        if (selected > today) {
          futureDate.push({ clientId: row.clientId });
        }
      }
    });

    // Duplicate Bills
    const dupMap = new Map<string, string[]>();
    rows.forEach((row) => {
      const key = `${row.bookType || ""}__${row.billNumber || ""}`.trim();
      if (key && key !== "__") {
        if (!dupMap.has(key)) dupMap.set(key, []);
        dupMap.get(key)!.push(row.clientId);
      }
    });

    dupMap.forEach((ids, key) => {
      if (ids.length > 1) {
        const [bookId, billNo] = key.split("__");
        const bookLabel = bookTypes.find((b) => b.value === bookId)?.label ?? bookId;
        duplicateBills.push({
          clientId: ids[1],
          message: `A bill number "${billNo}" already exists for "${bookLabel}". Please use a different bill number`,
        });
      }
    });

    const result: ValidationErrors = {
      required,
      amountMismatch: [],
      futureDate,
      duplicateBills,
    };


    setValidation(result);
    return result;
  }, [rows, bookTypes]);

  useEffect(() => {

    runValidation();

  }, [saveClicked]);

  const hasErrors = (v: ValidationErrors | null) =>
    v &&
    (v.required.length > 0 ||
      v.futureDate.length > 0 ||
      v.duplicateBills.length > 0);

  // Save
  const handleSave = async () => {
    setSaveClicked(true);
    const result = runValidation();

    if (hasErrors(result)) return;

    const bills = rows.map((row) => ({
      billId: row.billId || "",
      date: row.date || "",
      billNo: row.billNumber || "",
      bookId: row.bookType || "",
      amount: parseFloat(row.amount || "0"), // send as number
      pendingAmount: parseFloat(row.amount || "0"),
      description: row.description || "",
    }));
    if (bills.length === 0) return

    const payload: ISaveBillsPayload = { ledgerAccountId, bills };

    try {
      await addOpeningBillsApi(payload);
      setOriginalRows([...rows]);
      refreshOpeningBalance?.();
      setIsSubmitDone(true);
      onClose();
    } catch (error: any) {
      console.error("Save failed:", error.response?.data || error);
    }
  };

  const headers: TableHeader[] = [
    { key: "bookType", label: "Book", type: "select", width: "120px", options: bookTypes, },
    { key: "date", label: "Date", type: "date", width: "140px", align: "center" },
    { key: "billNumber", label: "Bill Number", type: "text", width: "100px", align: "center" },
    { key: "amount", label: "Amount", type: "number", width: "100px", align: "right" },
    { key: "description", label: "Description", type: "text", width: "1fr" },   // flex-grow
    { key: "createdAt", label: "Created At", type: "label", width: "150px" },   // flex-grow
    { key: "updatedAt", label: "Updated At", type: "label", width: "150px" },   // flex-grow
  ];



  return (
    <Overlay isActive={isOpen}>
      <div className={styles.BillsUpdatePopupContainer}>
        <div className={styles.BillsUpdatePopupHeader}>

          <h1 className={styles.BillsTitle}>Opening Bills</h1>
          <button className={styles.closeBtn} onClick={handleClose}>
            <img height={24} width={24} src={CloseCircle} alt="close" />
          </button>

        </div>

        <ScreenHeader
          screenName={ledgerDetails?.accountName || "Ledger Details"}
          itemName={ledgerDetails?.ledgerHeadName || "—"}
          GST={ledgerDetails?.gstNumber || ""}
          panNumber={ledgerDetails?.panNumber || ""}
          onEdit={handleSave}
          editButtonText="Save Details"
          disabled={hasErrors(validation)}
          hasUnsavedChanges={hasUnsavedChanges}
        />

        <BillsEditableTable
          headers={headers}
          data={rows}
          onSortChange={setSortDir}
          setSortBy={setSortBy}
          setRows={setRows}
          ledgerAccountId={ledgerAccountId}
          validationErrors={validation}
          duplicateBillErrors={validation?.duplicateBills}
          onRefresh={handleRefresh}
          hasUnsavedChanges={hasUnsavedChanges}
          onDateRangeChange={setDateRange}
          onBookFilterChange={setSelectedBookIds}
          selectedBookIds={selectedBookIds}
          dateRange={dateRange}
          onSearchChange={setSearchTerm}
          hasSubmitClicked={saveClicked}
          setHasSubmitClicked={() => setSaveClicked(false)}
          setValidationErrors={setValidation}
        />
      </div>
      {UnsavedChangesPopup}
    </Overlay>
  );
};