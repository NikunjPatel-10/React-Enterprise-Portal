
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import styles from "./ProductEntries.module.css";
import Button from "../../Buttons/Button";
import {
  setProductEntries,
} from "../utilities/slices/transactionFormSlice";
import AddProductDetailsPopup from "./components/AddProductDetailsPopup/AddProductPopup";
import ProductInvoiceListTableHeader from "./components/ProductInvoiceListTable/ProductInvoiceListTableHeader";
import ProductInvoiceListTable from "./components/ProductInvoiceListTable/ProductInvoiceListTable";
import { ProductLineItem } from "../../../../store/ProductLineItemsContext";
import { IProductCalculationRequest } from "./components/AddProductDetailsPopup/utilities/models/productDetail.model";
import { getProductTaxationCalculationResultAPI } from "../../../../pages/SalesTransection/services/addProduct.service";
import { setCalculation } from "../utilities/slices/taxationCalculationSlice";
import { DeletePopup } from "../../Popups/Popups";
import { useValidateAndFocus } from "../utilities/hooks/useValidateAndFocus";
import { STRINGS } from "../../../../core/utilities/constants/strings";
interface IProductEntries {
  validationKeysToRemove?: any;
  screenName?: any
}
const ProductEntries: React.FC<IProductEntries> = ({
  validationKeysToRemove ,
  screenName
}) => {
  const dispatch = useDispatch();
  // Get form data and validation state from Redux
  const formData = useSelector((state: any) => state.transactionFormData);
  const selectedResource = useSelector(
    (state: any) => state.transactionFormData.PrimaryInvoiceDetails.resourceId
  );
  const validateAndFocus = useValidateAndFocus(validationKeysToRemove);
    const [isAddProductPopupOpen, setIsAddProductPopupOpen] =
    React.useState(false);
  const [selectedLineItem, setSelectedLineItem] = React.useState<ProductLineItem | null>(null);
  const [lineItemToDelete, setLineItemToDelete] = useState<ProductLineItem | null>(null);

  const handleAddNewProduct = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setSelectedLineItem(null);
    if (!validateAndFocus()) {
      return;
    }
    setIsAddProductPopupOpen(true);
  };
  const handleEditProduct = (lineItem: ProductLineItem) => {
   if (!validateAndFocus()) {
      return;
    }
    setSelectedLineItem(lineItem);
    setIsAddProductPopupOpen(true);
  };
 
  // This is called when user clicks the delete icon/button in the table
  const openDeleteConfirmation = (lineItem: ProductLineItem) => {
    if (!validateAndFocus()) {
      return
    }
    setLineItemToDelete(lineItem);
  };

  // This is called when user confirms deletion in the popup
  const confirmDelete = () => {
    if (!lineItemToDelete) return;

    const updatedEntries = formData.productEntries.filter(
      (p: ProductLineItem) => p.productUniqueIdentifier !== lineItemToDelete.productUniqueIdentifier
    );

    dispatch(setProductEntries(updatedEntries));

    // Recalculate taxation
    const payload: IProductCalculationRequest = {
      bookId: formData.PrimaryInvoiceDetails.bookId,
      branchId: formData.PrimaryInvoiceDetails.branchId,
      placeOfSupply: formData.taxInformation.placeOfSupply,
      sourceOfSupply: formData.taxInformation.sourceOfSupply,
      resourceId: selectedResource,
      resourceType: "CUSTOMER_APPROVED",
      documentType: "SALE",
      flowType: "QUOTATION",
      ledgerAccountId: "521753ea-85ed-4541-a573-cb1fb9cc8e9c",
      ledgerAdjustmentDetails: formData.additionalPlusMinus,
      productLineItems: updatedEntries,
    };

    getProductTaxationCalculationResultAPI(payload)
      .then((response) => {
        const res = response.data;
        if (res.rcode === 200) {
          dispatch(
            setCalculation({
              key: "quotationCalculation",
              data: res.rdata,
            })
          );
        }
      })
      .catch((error) => {
        console.error("Taxation calculation failed:", error);
      })
      .finally(() => {
        setLineItemToDelete(null); // Close popup
      });
  };

  const closeDeletePopup = () => {
    setLineItemToDelete(null);
  };
  return (
    <div>
      <div className={styles.userProfileFormSection}>
        <div className={styles.sectionHeader} style={{ paddingBottom: "8px" }}>
          <h3 className={styles.sectionTitle}>{STRINGS.PRODUCT_ENTRIES_TITLE}</h3>
          <ProductInvoiceListTableHeader />
          <Button
            variant="secondary"
            className={styles.addButton}
            onClick={handleAddNewProduct}
          >
            {STRINGS.ADD_NEW_PRODUCT}
          </Button>
        </div>
        <div>
          <ProductInvoiceListTable
            onSortChange={() => {}}
            onEditProduct={handleEditProduct}
            onDeleteProduct={openDeleteConfirmation}
          />
        </div>
      </div>
      <AddProductDetailsPopup
        isOpen={isAddProductPopupOpen}
        onClose={() => setIsAddProductPopupOpen(false)}
        title="Add Product Details"
        invoiceDetails={{
          ...formData.PrimaryInvoiceDetails,
          placeOfSupply: formData.taxInformation.placeOfSupply,
          sourceOfSupply: formData.taxInformation.sourceOfSupply,
        }}
        resourceId={selectedResource}
        selectedLineItem={selectedLineItem}
      />
    <DeletePopup
        isActive={!!lineItemToDelete}
        onClose={closeDeletePopup}
        onConfirm={confirmDelete}
        message="Are you sure you want to delete this product entry?"
      />
    </div>
  );
};
export default ProductEntries;