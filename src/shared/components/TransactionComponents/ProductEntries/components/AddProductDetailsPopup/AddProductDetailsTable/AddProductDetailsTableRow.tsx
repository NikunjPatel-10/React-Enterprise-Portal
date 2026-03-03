import React, { useRef } from "react";
import { FieldRow } from "../utilities/models/productDetail.model";
import Tooltip from "../../../../../Tooltip/Tooltip";
import BillsTableSelectInput from "../../../../../BillsTableSelectInput/BillsTableSelectInput";
import { InfoCircle } from "../../../../../../utilities/assets/shared.assets";
import "./AddProductDetailsTable.css";

interface AddProductDetailsTableRowProps {
  fieldRow: FieldRow;
  onChange: (fieldId: string, value: any) => void;
  hasError?: boolean;
}

const AddProductDetailsTableRow: React.FC<AddProductDetailsTableRowProps> = ({
  fieldRow,
  onChange,
  hasError = false,
}) => {
  const targetRef = useRef<HTMLImageElement>(null);
  const renderValueInput = () => {
    const fieldType = fieldRow.fieldType.toUpperCase();

    let inputElement: React.ReactNode;

    // Handle SELECT, DROPDOWN, and BOOLEAN with BillsTableSelectInput
    if (fieldType === "SELECT" || fieldType === "DROPDOWN") {
      inputElement = (
        <BillsTableSelectInput
          options={fieldRow.options || []}
          value={fieldRow.value || ""}
          onChange={(val) => onChange(fieldRow.fieldId, val)}
          placeholder={`Select ${fieldRow.fieldName}`}
          dataFirstCell={false}
        />
      );
    } else if (fieldType === "BOOLEAN") {
      inputElement = (
        <BillsTableSelectInput
          options={[
            { value: "true", label: "Yes" },
            { value: "false", label: "No" },
          ]}
          value={fieldRow.value?.toString() || ""}
          onChange={(val) => onChange(fieldRow.fieldId, val === "true")}
          placeholder="Select"
          dataFirstCell={undefined}
        />
      );
    } else {
      // Handle all other types with native <input>
      let inputType = "text";
      let step: string | undefined = undefined;

      if (fieldType === "DATE") {
        inputType = "date";
      } else if (fieldType === "DECIMAL" || fieldType === "NUMBER") {
        inputType = "number";
        step = "0.01";
      } else if (fieldType === "INTEGER") {
        inputType = "number";
        step = "1";
      }

      inputElement = (
        <input
          type={inputType}
          value={fieldRow.value || ""}
          date-has-value={fieldRow.value ? "true" : "false"}
          onChange={(e) => onChange(fieldRow.fieldId, e.target.value)}
          onWheel={(e) => inputType === "number" && e.currentTarget.blur()}
          step={step}
          placeholder={
            fieldType === "DATE"
              ? "Select date"
              : `Enter ${fieldRow.fieldName.toLowerCase()}`
          }
          className="table-input"
        />
      );
    }

    // Wrap everything in consistent wrapper with error styling
    return (
        <td className={`table-cell  ${hasError ? "error" : ""}`}>
      <div className={`table-cell-input-wrapper`}>
        <div className="custom-select-wrapper">{inputElement}</div>
      </div>
      </td>
    );
  };

  return (
    <tr className="productDetailsTableInputRow">
      {/* Field Name */}
      <td className="table-cell key-cell">
        <div className="table-cell-input-wrapper">
          <p>{fieldRow.fieldName}</p>
          {fieldRow.isFormulaResult && fieldRow.displayFormula && (
            <span>
              <Tooltip content={fieldRow.displayFormula} targetRef={targetRef}>
                <span className="label-icon">
                  <img ref={targetRef} src={InfoCircle} height={18} alt="Formula info" />
                </span>
              </Tooltip>
            </span>
          )}
        </div>
      </td>

      {/* Value Input */}
    
        {renderValueInput()}
</tr>
  );
};

export default AddProductDetailsTableRow;