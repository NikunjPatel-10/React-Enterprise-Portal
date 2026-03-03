import React, { useState, useEffect, useRef } from "react";
import styles from "./AddBarCodesPopup.module.css";;
import { CloseCircle } from "../../../../shared/utilities/assets/shared.assets";
import AddBarCodesTable from "./AddBarCodesTable/AddBarCodesTable";

export interface TableHeader {
  key: string;
  label: string;
  type?: "text" | "number" | "email" | "tel" | "date" | "select";
  options?: { label: string; value: string }[];
}

export interface KeyValueRow {
  clientId: string;
  key: string;
  value: any;
  type?: TableHeader["type"];
  options?: TableHeader["options"];
}

interface KeyValueEditorPopupProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  headers?: TableHeader[]; // Only used for default input type
  initialRows?: KeyValueRow[];
  onSave?: (rows: KeyValueRow[]) => void;
}

const AddBarCodesPopup: React.FC<KeyValueEditorPopupProps> = ({
  isOpen,
  onClose,
  title = "BarCodes",
  headers = [],
  initialRows = [],
  onSave,
}) => {

  const popupRef = useRef<HTMLDivElement>(null);
  const [rows, setRows] = useState<KeyValueRow[]>(
    initialRows.length > 0
      ? initialRows
      : [
          { clientId: "1", key: "Name", value: "", type: "text" },
          { clientId: "2", key: "Email", value: "", type: "email" },
        ]
  );

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  const addRow = () => {
    const newRow: KeyValueRow = {
      clientId: `temp-${Date.now()}-${Math.random()}`,
      key: "",
      value: "",
      type: "text",
    };
    setRows((prev) => [...prev, newRow]);
  };

  const updateRow = (clientId: string, field: "key" | "value", value: any) => {
    setRows((prev) =>
      prev.map((r) => (r.clientId === clientId ? { ...r, [field]: value } : r))
    );
  };

  const deleteRow = (clientId: string) => {
    setRows((prev) => prev.filter((r) => r.clientId !== clientId));
  };

  const handleSave = () => {
    onSave?.(rows);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className={styles.popupOverlay}>
      <div className={styles.popupContent} ref={popupRef}>
        <h2 className={styles.popupTitle}>{title}<span className={styles.closeButton}>
         <button>
          <img src={CloseCircle}
          onClick={onClose}
          height={24}
          width={24}
          />
         </button>
          </span></h2>
  

        <div className={styles.tableContainer}>
          <AddBarCodesTable
            rows={rows}
            headers={headers}
            onAddRow={addRow}
            onUpdateRow={updateRow}
            onDeleteRow={deleteRow}
            onCancle={onClose}
            onSave={handleSave}
          />
        </div>
      </div>
    </div>
  );
};

export default AddBarCodesPopup