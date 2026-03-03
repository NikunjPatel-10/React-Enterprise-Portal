import React, { useEffect, useState } from "react";
import styles from "./AdditionalPlusMinus.module.css";
import SelectInput from "../../Inputs/SelectInput/SelectInput";
import Input from "../../Inputs/Input/Input";
import Button from "../../Buttons/Button";
import { useDispatch, useSelector } from "react-redux";
import { setAdditionalPlusMinus } from "../utilities/slices/transactionFormSlice";
import { getLedgerDDLApi } from "../../../../pages/OpeningBills-Setup/services/openingBalance.service";
import { IProductCalculationRequest } from "../ProductEntries/components/AddProductDetailsPopup/utilities/models/productDetail.model";
import { getProductTaxationCalculationResultAPI } from "../../../../pages/SalesTransection/services/addProduct.service";
import { setCalculation } from "../utilities/slices/taxationCalculationSlice";
import { useShouldCalculateTaxation } from "../utilities/hooks/shouldCalculateTaxation";
import { DeletePopup } from "../../Popups/Popups";
import AdditionalPlusMinusTable from "./components/AdditionalPlusMinusTable/AdditionalPlusMinusListTable";
import { useValidateAndFocus } from "../utilities/hooks/useValidateAndFocus";
import { ADDITIONAL_PLUS_MINUS_STRINGS } from "./utilities/strings";

const plusMinusOptions = [
  { label: "ADD (+)", value: "ADD" },
  { label: "MINUS (-)", value: "MINUS" },
];

export interface ILedgerAdjustment {
  id: string; // only for internal UI edit/delete
  adjustment: "ADD" | "MINUS";
  ledgerId: string;
  amount: number;
  taxPercentage?: number;
}
interface IFormErrors {
  ledgerId?: string;
  amount?: string;
}

const AdditionalPlusMinus = () => {
  const dispatch = useDispatch();
  const shouldCalculate = useShouldCalculateTaxation();
  const transactionFormData = useSelector(
    (state: any) => state.transactionFormData
  );
  const validateAndFocus = useValidateAndFocus();

  const [additionalEntries, setAdditionalEntries] = useState<
    ILedgerAdjustment[]
  >([]);

  const [plusMinusForm, setPlusMinusForm] = useState<
    Omit<ILedgerAdjustment, "id">
  >({
    adjustment: "ADD",
    ledgerId: "",
    amount: 0,
    taxPercentage:0
  });

  const [editingAdditionalId, setEditingAdditionalId] = useState<string | null>(
    null
  );

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [ledgerAccountOptions, setLedgerAccountOptions] = useState<any[]>([]);
  const [errors, setErrors] = useState<IFormErrors>({});
  const selectedResource = useSelector(
    (state: any) => state.transactionFormData.PrimaryInvoiceDetails.resourceId
  );

  useEffect(() => {
    if (selectedResource) getLedgerAccountOptions();
  }, [selectedResource]);

  const getLedgerAccountOptions = async () => {
    const response = await getLedgerDDLApi();
    const res = response.data;

    if (res.rcode === 200 && res.rdata) {
      setLedgerAccountOptions(
        res.rdata.map((item: any) => ({
          label: item.ledgerHeadName,
          value: item.ledgerAccountId,
        }))
      );
    }
  };

  // ---------------------------
  // ADD / UPDATE HANDLER
  // ---------------------------
  const handleAddOrUpdateAdditional = () => {
    const errors: IFormErrors = {};

    if (!plusMinusForm.ledgerId) {
      errors.ledgerId = ADDITIONAL_PLUS_MINUS_STRINGS.LEDGER_REQUIRED_MESSAGE;
    }

    if (!plusMinusForm.amount || plusMinusForm.amount <= 0) {
      errors.amount = ADDITIONAL_PLUS_MINUS_STRINGS.AMOUNT_GREATER_THAN_ZERO_REQUIRED_MESSAGE;
    }
    setErrors(errors);

    if (Object.keys(errors).length > 0 || !validateAndFocus()) return;

    if (editingAdditionalId) {
      // EDIT
      setAdditionalEntries((prev) =>
        prev.map((e) =>
          e.id === editingAdditionalId ? { ...e, ...plusMinusForm } : e
        )
      );
      setEditingAdditionalId(null);
    } else {
      // ADD NEW
      const newEntry: ILedgerAdjustment = {
        id: Date.now().toString(),
        adjustment: plusMinusForm.adjustment,
        ledgerId: plusMinusForm.ledgerId,
        amount: plusMinusForm.amount,
        taxPercentage: plusMinusForm.taxPercentage,
      };

      setAdditionalEntries((prev) => [...prev, newEntry]);
    }

    // RESET FORM
    setPlusMinusForm({
      adjustment: "ADD",
      ledgerId: "",
      amount: 0,
      taxPercentage: 0,
    });
  };
  // Edit row
  const handleEditAdditional = (id: string) => {
    const entry = additionalEntries.find((e) => e.id === id);
    if (!entry) return;

    setPlusMinusForm({
      adjustment: entry.adjustment,
      ledgerId: entry.ledgerId,
      amount: entry.amount,
      taxPercentage: entry.taxPercentage,
    });

    setEditingAdditionalId(id);
  };

  // Delete row
  const confirmDelete = () => {
    if (!deleteId) return;
    setAdditionalEntries((prev) => prev.filter((e) => e.id !== deleteId));
  };
  const openDeleteConfirmation = (id: string) => {
    setDeleteId(id);
  };

  const closeDeletePopup = () => {
    setDeleteId(null);
  };

  useEffect(() => {
    // Remove `id` from each item before sending to redux
    const cleanData = additionalEntries.map(({ id, ...rest }) => rest);
    dispatch(setAdditionalPlusMinus(cleanData));
  }, [additionalEntries, dispatch]);

  useEffect(() => {
    if (shouldCalculate) {
      handleSave();
    }
  }, [transactionFormData.additionalPlusMinus]);

  const handleSave = async () => {
    const productCalculationRequestPayload: IProductCalculationRequest = {
      bookId: transactionFormData.PrimaryInvoiceDetails.bookId,
      branchId: transactionFormData.PrimaryInvoiceDetails.branchId,
      placeOfSupply: transactionFormData.taxInformation.placeOfSupply,
      sourceOfSupply: transactionFormData.taxInformation.sourceOfSupply,
      resourceId: transactionFormData.PrimaryInvoiceDetails.resourceId,
      resourceType: "CUSTOMER_APPROVED",
      documentType: "SALE",
      flowType: "QUOTATION",
      ledgerAccountId: "148f4707-9c9c-4695-9997-70f22ed0b991",
      ledgerAdjustmentDetails: transactionFormData.additionalPlusMinus,
      productLineItems: transactionFormData.productEntries,
    };

    const response = await getProductTaxationCalculationResultAPI(
      productCalculationRequestPayload
    );
    const res = response.data;
    if (res.rcode === 200) {
      dispatch(
        setCalculation({
          key: "quotationCalculation",
          data: res.rdata,
        })
      );
    }
  };
  return (
    <div>
      <div className={styles.additionalPlusMinusSection}>
        <h3 className={styles.sectionTitle} style={{ marginBottom: "8px" }}>
         {ADDITIONAL_PLUS_MINUS_STRINGS.ADDITIONAL_PLUS_MINUS_TITLE}
        </h3>

        <div className={styles.additionalPlusMinusGridWrapper}>
          {/* LEFT PANEL */}
          <div className={styles.additionalPlusMinusGridLeft}>
            <div className={styles.additionalPlusMinusGridLeftFieldsWrapper}>
              {/* Adjustment */}
                <div className={styles.additionalPlusMinusFieldWrapper}>
                  <SelectInput
                    name="adjustment"
                    label={ADDITIONAL_PLUS_MINUS_STRINGS.SELECT_ADJUSTMENT_LABEL}
                    required
                    placeholder={ADDITIONAL_PLUS_MINUS_STRINGS.SELECT_ADJUSTMENT_PLACEHOLDER_TEXT}
                    options={plusMinusOptions}
                    value={plusMinusForm.adjustment}
                    onChange={(v) => {
                      setPlusMinusForm((p) => ({ ...p, adjustment: v }));
                    }}
                  />
             
              </div>

              {/* Ledger */}
         
                <div className={styles.additionalPlusMinusFieldWrapper}>
                  <SelectInput
                    name="ledgerId"
                    placeholder={ADDITIONAL_PLUS_MINUS_STRINGS.SELECT_LEDGER_PLACEHOLDER_TEXT}
                    label={ADDITIONAL_PLUS_MINUS_STRINGS.SELECT_LEDGER_LABEL}
                    required
                    options={ledgerAccountOptions}
                    value={plusMinusForm.ledgerId}
                    onChange={(v) => {
                      setPlusMinusForm((p) => ({ ...p, ledgerId: v }));
                      setErrors((p) => ({ ...p, ledgerId: "" }));
                    }}
                    errorMessage={errors.ledgerId}
                  />
            
              </div>

              {/* Amount */}
             
                <div className={styles.additionalPlusMinusFieldWrapper}>
                  <Input
                    name="amount"
                    label={ADDITIONAL_PLUS_MINUS_STRINGS.ENTER_AMOUNT_LABEL}
                    placeholder={ADDITIONAL_PLUS_MINUS_STRINGS.ENTER_AMOUNT_PLACEHOLDER_TEXT}
                    required
                    type="number"
                  
                    value={plusMinusForm.amount}
                    onChange={(e) => {
                      setPlusMinusForm((p) => ({
                        ...p,
                        amount: Number(e.target.value),
                      }));
                      setErrors((p) => ({ ...p, amount: "" }));
                    }}
                    errorMessage={errors.amount}
                  />
                </div>
                
       
                 <div className={styles.additionalPlusMinusFieldWrapper}>
                  <Input
                    name="taxPercentage"
                    label={ADDITIONAL_PLUS_MINUS_STRINGS.TAX_PERCENTAGE_LABEL}
                    placeholder={ADDITIONAL_PLUS_MINUS_STRINGS.TAX_PERCENTAGE_PLACEHOLDER_TEXT}
                    type="number"
                    value={plusMinusForm.taxPercentage}
                    onChange={(e) => {
                      setPlusMinusForm((p) => ({
                        ...p,
                        taxPercentage: Number(e.target.value),
                      }));
                      setErrors((p) => ({ ...p, taxPercentage: "" }));
                    }}
                   
                  />
                </div>
             
            </div>

            {/* ADD / UPDATE BUTTON */}
            <div className={styles.addButtonWrapper}>
              <Button
                
                onClick={handleAddOrUpdateAdditional}
              >
                {editingAdditionalId ? "Update" : "Add New"}
              </Button>
            </div>
          </div>

          {/* RIGHT PANEL TABLE */}
          <div
            id="table-wrapper"
            className={styles.additionalPlusMinusGridRight}
          >
            <div className={styles.additionalPlusMinusTableWrapper}>
              <AdditionalPlusMinusTable
                AdditionalPlusMinusData={
                  additionalEntries.map((e) => ({
                    id: e.id,
                    adjustment: e.adjustment === "ADD" ? "ADD(+)" : "MINUS(−)",
                    ledgerId:
                      ledgerAccountOptions.find((o) => o.value === e.ledgerId)
                        ?.label ?? e.ledgerId,
                    amount: `₹ ${e.amount.toFixed(2)}`,
                  })) || []
                }
                onEdit={handleEditAdditional}
                onDelete={openDeleteConfirmation}
                loading={false}
                onSortChange={() => {}}
              />
            </div>
          </div>
        </div>
      </div>
      <DeletePopup
        isActive={!!deleteId}
        onClose={closeDeletePopup}
        onConfirm={confirmDelete}
        message={ADDITIONAL_PLUS_MINUS_STRINGS.DELETE_ENTRY_MESSAGE}
      />
    </div>
  );
};

export default AdditionalPlusMinus;
