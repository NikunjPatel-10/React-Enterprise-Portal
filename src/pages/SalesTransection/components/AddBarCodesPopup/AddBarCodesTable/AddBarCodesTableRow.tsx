import React from "react";
import BillsTableSelectInput from "../../../../../shared/components/BillsTableSelectInput/BillsTableSelectInput";
import { KeyValueRow, TableHeader } from "../AddBarCodesPopup";


interface BarCodeTableRowProps {
  row: KeyValueRow;
  headers: TableHeader[];
  onChange: (id: string, field: "key" | "value", val: any) => void;
  onDelete: (id: string) => void;
}

const AddBarCodesTableRow: React.FC<BarCodeTableRowProps> = ({
  row,
  headers,
  onChange,
  onDelete,
}) => {
  // Find header for Value column (we assume first header is for value)
  const valueHeader = headers[0] || { type: "text", options: [] };

  const renderValueInput = () => {
    const type = row.type || valueHeader.type || "text";

    if (type === "select") {
      return (
        <div className="custom-select-wrapper">
          <BillsTableSelectInput
            options={row.options || valueHeader.options || []}
            value={row.value || ""}
            onChange={(val) => onChange(row.clientId, "value", val)}
            placeholder={`Select ${row.key}`}
            dataFirstCell={undefined}
          />
        </div>
      );
    }

    return (
      <input
        type={type === "date" ? "date" : type}
        value={row.value ?? ""}
        onChange={(e) => {
          const val = e.target.value;
          onChange(row.clientId, "value", val);
        }}
        placeholder="Enter value"
        className="table-input"
        onWheel={(e) => e.currentTarget.blur()}
        step={1}
      />
    );
  };

  return (
    <tr className="hovered">
      {/* Key */}
      

      {/* Value – dynamic input */}
      <td className="table-cell">
        <div className="table-cell-input-wrapper">
          {renderValueInput()}
        </div>
      </td>

      {/* Delete
      <td className="table-cell">
        <button
          className="menu-option visible"
          onClick={() => onDelete(row.clientId)}
        >
          <img src={Delete} alt="Delete" className="table-menu-icon" />
        </button>
      </td> */}
    </tr>
  );
};

export default AddBarCodesTableRow