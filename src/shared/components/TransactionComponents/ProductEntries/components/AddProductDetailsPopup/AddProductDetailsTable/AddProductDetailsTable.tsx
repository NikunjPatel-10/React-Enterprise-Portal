import React, { useState, useEffect, useRef, use } from "react";
import "./AddProductDetailsTable.css";
import AddProductDetailsTableRow from "./AddProductDetailsTableRow";
import {
  FieldRow,
  FormulaContext,
  ProductContextApiResponse,
} from "../utilities/models/productDetail.model";
import { DEFAULT_FIELDS } from "../utilities/constants/defaultFields.constant";
import {
  ProductLineItem,
  useProductLineItems,
} from "../../../../../../../store/ProductLineItemsContext";
import { QueryParams } from "../../../../../../../pages/ProductSetup/models/product.model";
import {
  getAllBranchDDL,
  getAllGstGroupsDDL,
  getAllUnitDDL,
} from "../../../../../../../pages/ProductSetup/services/product.service";
import { getLedgerDDLApi } from "../../../..//../../../pages/OpeningBills-Setup/services/openingBalance.service";
import { buildReadableFormula } from "../../../../../../utilities/functions/buildReadableFormula";
import axiosInstance, { endpoints } from "../../../../../../../utils/axios";
import EmptyTable from "../../../../../EmptyTable/EmptyTable";
import Button from "../../../../../Buttons/Button";
import { useDispatch } from "react-redux";
import { CloseCircle } from "../../../../../../utilities/assets/shared.assets";
interface AddProductDetailsTableProps {
  onSave: (fieldValues: ProductLineItem) => void;
  apiResponse?: ProductContextApiResponse;
  screenName?: string;
  selectedProduct?: any;
  selectedLineItem?: ProductLineItem;
}
const FIELD_ERROR_MESSAGES: Record<string, string> = {
  mrp: "A MRP is required to proceed",
  ratePerItem: "A Rate per item is required to proceed",
  unitId: "An Unit is required to proceed",
  quantity: "A Quantity is required to proceed",
  taxInclusive: "A Tax Inclusive status is required to proceed",
  gstGroupId: "A GST Group is required to proceed",
  warehouseId: "A WareHouse is required to proceed",
};

const AddProductDetailsTable: React.FC<AddProductDetailsTableProps> = ({
  onSave,
  apiResponse,
  screenName,
  selectedProduct,
  selectedLineItem,
}) => {
  const debounceTimers = useRef<Map<string, NodeJS.Timeout>>(new Map());
  const DEBOUNCE_DELAY = 500;
  const [fieldRows, setFieldRows] = useState<FieldRow[]>([]);
  const [formulaMap, setFormulaMap] = useState<Map<string, FormulaContext[]>>(
    new Map()
  );
  const fieldChangedRef = useRef(false);
  const [dropdownOptions, setDropdownOptions] = useState({
    unitsOptions: [],
    warehouses: [],
    ledgers: [],
    gstGroups: [],
  });

  const [showErrorBanner, setShowErrorBanner] = useState(false);
  const [errorMessages, setErrorMessages] = useState<string[]>([]);
  const [validationErrors, setValidationErrors] = useState<Map<string, string>>(
    new Map()
  );
  const [initializedEditingData, setInitializedEditingData] = useState(false);

  const defaultQueryParams: QueryParams = {
    searchParam: "",
    page: 1,
    pageSize: 100,
    isActive: true,
  };

  useEffect(() => {
    if (!apiResponse) return;
    const fetchDropdownData = async () => {
      try {
        const [warehouseRes, ledgerRes, gstRes] = await Promise.all([
          getAllUnitDDL(defaultQueryParams),
          getAllBranchDDL(defaultQueryParams),
          getLedgerDDLApi(),
          getAllGstGroupsDDL(defaultQueryParams),
        ]);
        const unitsData =
          apiResponse?.productItemContext?.unitSeparateList || [];
        const warehouses = warehouseRes?.data?.rdata || [];
        const ledgers = ledgerRes?.data?.rdata || [];
        const gstGroups = gstRes?.data?.rdata || [];
        setDropdownOptions({
          unitsOptions: unitsData.map((u: any) => ({
            value: u.unitId,
            label: u.unitName,
          })),
          warehouses: warehouses.map((w: any) => ({
            value: w.displayValue,
            label: w.displayName,
          })),
          ledgers: ledgers.map((l: any) => ({
            value: l.ledgerAccountId,
            label: l.ledgerHeadName,
          })),
          gstGroups: gstGroups.map((g: any) => ({
            value: g.displayValue,
            label: g.displayName,
          })),
        });
      } catch (err: any) {
        console.error("Failed to load dropdown data:", err);
      }
    };
    fetchDropdownData();
  }, [apiResponse]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      debounceTimers.current.forEach((timer) => clearTimeout(timer));
      debounceTimers.current.clear();
      fieldChangedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!apiResponse?.productItemContext) return;

    // --- Build formula fields and dependency map ---
    const formulaFieldsMap = new Map<string, FieldRow>();
    const dependencyMap = new Map<string, FormulaContext[]>();

    apiResponse.productItemContext.formulaContextList?.forEach(
      (formulaContext) => {
        const resultFieldIdMatch =
          formulaContext.formula.match(/^#([a-f0-9-]+)\s*=/);
        const resultFieldId = resultFieldIdMatch?.[1];

        formulaContext.formulaFieldDetails.forEach((field) => {
          if (!formulaFieldsMap.has(field.fieldId)) {
            formulaFieldsMap.set(field.fieldId, {
              fieldId: field.fieldId,
              fieldName: field.fieldName,
              fieldType: field.fieldType,
              value: "",
              isFormulaResult: field.fieldId === resultFieldId,
              displayFormula:
                field.fieldId === resultFieldId
                  ? buildReadableFormula(
                      formulaContext.formula,
                      formulaContext.formulaFieldDetails
                    )
                  : undefined,
            });
          }
          if (resultFieldId && field.fieldId !== resultFieldId) {
            const existing = dependencyMap.get(field.fieldId) || [];
            dependencyMap.set(field.fieldId, [...existing, formulaContext]);
          }
        });
      }
    );

    // --- Enhance default fields with dropdown options ---
    const enhancedDefaultFields = DEFAULT_FIELDS.map((field) => {
      if (field.fieldId === "unitId")
        return { ...field, options: dropdownOptions.unitsOptions };
      if (field.fieldId === "warehouseId")
        return { ...field, options: dropdownOptions.warehouses };
      if (field.fieldId === "ledgerAccountId")
        return { ...field, options: dropdownOptions.ledgers };
      if (field.fieldId === "gstGroupId")
        return { ...field, options: dropdownOptions.gstGroups };
      return field;
    });

    const baseFields = [
      ...enhancedDefaultFields,
      ...Array.from(formulaFieldsMap.values()),
    ];

    // --- If in edit mode (selectedLineItem exists), pre-fill values ---
    let finalFields = baseFields;

    if (selectedLineItem) {
      const formulaValueMap = new Map<string, any>();
      (selectedLineItem.formulaVariables || []).forEach((fv: any) => {
        formulaValueMap.set(fv.fieldId, fv.fieldName);
      });

      finalFields = baseFields.map((row) => {
        let value: any = "";

        if (DEFAULT_FIELDS.some((df) => df.fieldId === row.fieldId)) {
          // Special handling for mismatched keys/types
          if (row.fieldId === "warehouseId") {
            value = selectedLineItem.wareHouse || "";
          } else if (row.fieldId === "gstGroupId") {
            const gstId = selectedLineItem.gstGroupId;
            value = gstId != null ? String(gstId) : "";
          } else {
            value = (selectedLineItem as any)[row.fieldId] ?? "";
          }
        } else {
          // Formula field
          value = formulaValueMap.get(row.fieldId) ?? "";
        }

        // Ensure SELECT values are strings
        if (row.fieldType === "SELECT" && value !== "") {
          value = String(value);
        }

        return { ...row, value };
      });
    }

    // --- Update state ---
    setFieldRows(finalFields);
    setFormulaMap(dependencyMap);
    setInitializedEditingData(!!selectedLineItem); // true if editing
  }, [apiResponse, dropdownOptions, selectedLineItem]);

  const evaluateFormula = async (
    formulaContext: FormulaContext,
    currentValues: Record<string, any>
  ) => {
    const resultFieldIdMatch = formulaContext.formula.match(
      /^#([a-f0-9-]+)\s*=\s*/
    );
    if (!resultFieldIdMatch) return null;
    const resultFieldId = resultFieldIdMatch[1];
    const expressionMatch = formulaContext.formula.match(/=\s*(.+)$/);
    if (!expressionMatch) return null;
    const expression = expressionMatch[1].trim();
    const inputFields = formulaContext.formulaFieldDetails.filter(
      (f) => f.fieldId !== resultFieldId
    );
    const hasMissingValue = inputFields.some((f) => {
      const val = currentValues[f.fieldId];
      return val === "" || val === null || val === undefined;
    });
    if (hasMissingValue) {
      return { fieldId: resultFieldId, value: "" };
    }
    try {
      const payload = {
        formula: expression,
        values: inputFields.map((f) => ({
          fieldId: f.fieldId,
          fieldValue: String(currentValues[f.fieldId] ?? ""),
        })),
      };
      const response = await axiosInstance.post(
        endpoints.formula.evaluate,
        payload
      );
      const result = response.data?.rdata?.result;
      return { fieldId: resultFieldId, value: result ?? "" };
    } catch (error: any) {
      console.error(
        "Formula evaluation failed:",
        error.response?.data || error.message
      );
      return { fieldId: resultFieldId, value: "" };
    }
  };
  const triggerFormulaEvaluation = async (
    triggeredFieldId: string,
    currentRows: FieldRow[]
  ) => {
    const currentValues: Record<string, any> = {};
    currentRows.forEach((row) => {
      currentValues[row.fieldId] = row.value;
    });
    const dependentFormulas = formulaMap.get(triggeredFieldId) || [];
    if (dependentFormulas.length === 0) return;
    const results = await Promise.all(
      dependentFormulas.map((formula) =>
        evaluateFormula(formula, currentValues)
      )
    );
    let updated = false;
    let newRows = currentRows;
    results.forEach((result) => {
      if (result && result.value !== null && result.value !== "") {
        const existing = newRows.find((r) => r.fieldId === result.fieldId);
        if (existing && existing.value !== result.value) {
          updated = true;
          newRows = newRows.map((r) =>
            r.fieldId === result.fieldId
              ? { ...r, value: result.value, isFormulaResult: true }
              : r
          );
        }
      }
    });
    if (updated) {
      setFieldRows(newRows);
    }
  };
  const handleFieldChange = (fieldId: string, value: any) => {
    // Immediate UI update
    const updatedRows = fieldRows.map((row) =>
      row.fieldId === fieldId ? { ...row, value } : row
    );
    setFieldRows(updatedRows);

    // Clear validation error for this field if it now has a value
    if (value !== "" && value !== null && value !== undefined) {
      setValidationErrors((prev) => {
        const next = new Map(prev);
        next.delete(fieldId);
        return next;
      });
      setErrorMessages((prev) =>
        prev.filter((message) => !message.includes(fieldId))
      );
    }

    // Clear previous timer
    if (debounceTimers.current.has(fieldId)) {
      clearTimeout(debounceTimers.current.get(fieldId)!);
    }
    // Set new debounced evaluation
    const timer = setTimeout(() => {
      triggerFormulaEvaluation(fieldId, updatedRows);
      debounceTimers.current.delete(fieldId);
    }, DEBOUNCE_DELAY);
    debounceTimers.current.set(fieldId, timer);
  };

  // Validation logic
  const validateRequiredFields = (): { isValid: boolean } => {
    const errors = new Map<string, string>();

    const errorFieldIds = new Set<string>();

    // Build current values map
    const currentValues: Record<string, any> = {};
    const fieldOptions: Record<string, any[]> = {}; // to store options

    fieldRows.forEach((row) => {
      currentValues[row.fieldId] = row.value;
      if (row.options) {
        fieldOptions[row.fieldId] = row.options;
      }
    });

    fieldRows.forEach((row) => {
      let isRequired = row.required || false;

      // Special conditional rule for taxExclusiveRatePerItem
      if (row.fieldId === "taxExclusiveRatePerItem") {
        const taxInclusive = currentValues["taxInclusive"];
        const gstGroupOptions = fieldOptions["gstGroupId"] || [];
        const hasMultipleGstGroups = gstGroupOptions.length > 1;

        if (taxInclusive === true && hasMultipleGstGroups) {
          isRequired = true;
        }
      }

      if (isRequired) {
        const isEmpty =
          row.value === "" ||
          row.value === null ||
          row.value === undefined ||
          (typeof row.value === "string" && row.value.trim() === "");
        console.log("isEmpty", isEmpty, row.fieldName, row.fieldId);
        if (isEmpty) {
          errors.set(
            row.fieldId,
            FIELD_ERROR_MESSAGES[row.fieldId] || `${row.fieldName} is required`
          );
          errorFieldIds.add(row.fieldId);
        }
      }
    });

    setValidationErrors(errors);

    return { isValid: errors.size === 0 };
  };

  const handleSave = () => {
    const { isValid } = validateRequiredFields();

    if (isValid) {
      setShowErrorBanner(false);

      const formulaVariables: { fieldId: string; fieldName: any }[] = [];
      const regularFields: Record<string, any> = {};

      fieldRows.forEach((row) => {
        const isFormulaField =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
            row.fieldId
          );
        if (isFormulaField && row.value !== "" && row.value !== null) {
          formulaVariables.push({ fieldId: row.fieldId, fieldName: row.value });
        } else {
          regularFields[row.fieldId] = row.value;
        }
      });

      const productLineItem: ProductLineItem = {
        ...(selectedLineItem || {}),
        productUniqueIdentifier:
          selectedLineItem?.productUniqueIdentifier || crypto.randomUUID(),
        productId:
          apiResponse?.productItemContext?.productId || regularFields.productId,
        mrp: Number(regularFields.mrp) || 0,
        ratePerItem: Number(regularFields.ratePerItem) || 0,
        quantity: Number(regularFields.quantity) || 1,
        unitId: regularFields.unitId || "252c6b53-bb82-4750-92e5-f3f39ba8c7f7",
        discountPercentage: Number(regularFields.discountPercentage) || 0,
        discountAmount: Number(regularFields.discountAmount) || 0,
        taxInclusive: regularFields.taxInclusive ?? true,
        taxExclusiveRatePerItem:
          Number(regularFields.taxExclusiveRatePerItem) || 0,
        barcode: regularFields.barcode || "",
        wareHouse: regularFields.warehouseId || "",
        ledgerAccountId: regularFields.ledgerAccountId,
        gstGroupId: Number(regularFields.gstGroupId),
        formulaVariables: formulaVariables,
      };
      onSave(productLineItem);
    } else {
      setShowErrorBanner(true);
    }
  };
  return (
    <div className="add-product-info-table-wrapper">
      {/* Dynamic Fields Table */}
      <div className="stock-table-section">
        <table className="stock-table">
          <thead>
            <tr>
              <th style={{ width: "40%" }}>Particulars</th>
              <th style={{ width: "55%" }}>Value</th>
             
            </tr>
          </thead>
          <tbody>
            {fieldRows.map((row) => (
              <AddProductDetailsTableRow
                key={row.fieldId}
                fieldRow={row}
                onChange={handleFieldChange}
                hasError={validationErrors.has(row.fieldId)}
              />
            ))}
          </tbody>
        </table>
        {fieldRows.length === 0 && <EmptyTable />}
      </div>

      {/* ERROR BANNER */}
      {showErrorBanner && validationErrors.size > 0 && (
        <div className="error-banner">
          <div className="error-banner-content">
            <strong>Validation Errors:</strong>
            <ul className="error-list">
              {[...validationErrors.values()].map((msg, i) => (
                <li key={i}>{msg}</li>
              ))}
            </ul>
          </div>
          <button
            className="error-banner-close"
            onClick={() => setShowErrorBanner(false)}
          >
            <img src={CloseCircle} alt="Close" />
          </button>
        </div>
      )}

      {/* Footer */}
      {fieldRows.length !== 0 && (
        <div className="add-product-table-footer">
          <div className="footer-actions">
            <Button type="button" variant="primary" onClick={handleSave}>
              Save
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
export default AddProductDetailsTable;
