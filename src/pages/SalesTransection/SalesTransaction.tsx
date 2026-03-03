import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./SalesTransaction.module.css";
import Button from "../../shared/components/Buttons/Button.tsx";
import { products } from "./utilities/dummyData/customers.ts";
import SummaryPopup from "./components/SummaryPopup/SummaryPopup.tsx";
import { useBreadcrumb } from "../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import {
  lockScroll,
  unlockScroll,
} from "../../shared/utilities/functions/scrollLock.ts";
import ActionsSidePanel from "../../shared/ActionsSidePanel/ActionsSidePanel.tsx";
import { useNavigate, useSearchParams } from "react-router-dom";
import ShareEntry from "../ResourceEnrichmentDetails/components/ShareEntry/ShareEntry.tsx";
import {
  EntityState,
  EntityType,
  TabName,
  UiLabel,
} from "../../core/utilities/enums/core.enum.ts";
import TagsPopup, {
  TagsPopupRef,
} from "../../shared/components/Popups/AddTagsPopup/AddTagsPopup.tsx";
import { getBookDetailsApiService } from "../Book-Settings-Form/utilities/services/book-form.service.ts";
import { jsonSchemaModel } from "../Book-Settings-Form/model/json-schema.model.ts";
import BookSettingsFormRenderer from "../Book-Settings-Form/Dynamic-Form-Book-Settings/Book-Settings-Render_Form.tsx";
import { useUnsavedChanges } from "../../shared/utilities/hooks/useUnsavedChanges.tsx";
import PrimaryInvoiceDetails from "../../shared/components/TransactionComponents/PrimaryInvoiceDetails/PrimaryInvoiceDetails.tsx";
import TaxInformation from "../../shared/components/TransactionComponents/TaxInformation/TaxInformation.tsx";
import ProductEntries from "../../shared/components/TransactionComponents/ProductEntries/ProductEntries.tsx";
import AdditionalPlusMinus from "../../shared/components/TransactionComponents/AdditionalPlusMinus/AdditionalPlusMinus.tsx";
import Attachments from "../../shared/components/TransactionComponents/Attachments/Attachments.tsx";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { resetForm } from "../../shared/components/TransactionComponents/utilities/slices/transactionFormSlice.ts";
import { saveQuotationApi } from "./services/addProduct.service.ts";
import { resetAllCalculations } from "../../shared/components/TransactionComponents/utilities/slices/taxationCalculationSlice.ts";
import TransactionProfileHeader from "../../shared/components/TransactionComponents/TransactionProfileHeader/TransactionProfileHeader.tsx";
import { STRINGS } from "../../core/utilities/constants/strings.tsx";
import { useValidateAndFocus } from "../../shared/components/TransactionComponents/utilities/hooks/useValidateAndFocus.ts";
import { useTransactionUnsavedChanges } from "../../shared/components/TransactionComponents/utilities/hooks/useTransactionFormUnsavedChanges.ts";

// Validation messages object
export const SalesTransactionValidationMessages = {
  Customer_Required: "A customer is required to proceed.",
  Branch_Required: "A branch is required to proceed.",
  Book_Required: "A book is required to proceed.",
  InvoiceNumber_Required: "An Invoice number is required.",
  InvoiceDate_Required: "An Invoice date is required.",
  PlaceOfSupply_Required: "A Place of supply is required.",
  SourceOfSupply_Required: "A Source of supply is required.",
};

const SalesTransaction: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const transactionFormData = useSelector(
    (state: any) => state.transactionFormData
  );
  const taxCalculation = useSelector((state: any) => state.taxationCalculation.quotationCalculation);
  const [showTagsPopup, setShowTagsPopup] = useState(false);
  const tagsRef = useRef<TagsPopupRef | null>(null);
  const [showShareEntry, setShowShareEntry] = useState(false);
  const [searchParams] = useSearchParams();
  const approvedId = searchParams.get("approvedId") || null;
  const draftId = searchParams.get("draftId");
  const editMode = approvedId || draftId;
  const screenName = searchParams.get("screenName");
  const [showSummaryPopup, setShowSummaryPopup] = useState<boolean>(false);
  const footerRef = useRef<HTMLElement>(null);
  const pageContainerRef = useRef<HTMLFormElement>(null);
  const [isSubmitDone, setIsSubmitDone] = useState(false);
  const { setBreadcrumbs } = useBreadcrumb();
  const [branchFormData, setBranchFormData] = useState<any>(jsonSchemaModel);
  const tab = searchParams.get("mainTab");
  const [attachment, setAttachment] = useState<File | null>(null);
  const validateAndFocus = useValidateAndFocus();
  const { hasUnsavedChanges, resetUnsavedChanges } = useTransactionUnsavedChanges({
  localAttachment: attachment,
});

  // Check if form has unsaved changes and show popup
  const { UnsavedChangesPopup } = useUnsavedChanges({
    hasUnsavedChanges,
    isFormSubmitted: isSubmitDone,
    isDraftForm: true,
  });

  useEffect(() => {
    lockScroll();
    setBreadcrumbs([
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.INVOICE_DASHBOARD],
        link: ROUTES.INVOICE_DASHBOARD,
      },
      ...(tab === TabName.INVOICE_LIST
        ? [
            {
              label: TabName.INVOICE_BREADCRUMB_LIST,
              link: `${ROUTES.INVOICE_DASHBOARD}?mainTab=${TabName.INVOICE_LIST}`,
            },
          ]
        : []),
      {
        label: editMode
          ? TabName.EDIT_INVOICE
          : ROUTE_LABELS[ROUTES.CREATE_INVOICE],
        active: true,
      },
    ]);

    return () => {
      dispatch(resetForm());
      dispatch(resetAllCalculations())
      unlockScroll();
    };
  }, [tab, setBreadcrumbs]);

  useEffect(() => {
    if (transactionFormData.PrimaryInvoiceDetails.bookId) {
      getBookDetailsApi(transactionFormData.PrimaryInvoiceDetails.bookId);
    }
  }, [transactionFormData.PrimaryInvoiceDetails.bookId]);

  const getBookDetailsApi = async (bookId) => {
    try {
      const response = await getBookDetailsApiService({
        bookId: bookId ?? "",
        isActive: true,
      });
      const res = response.data;
      if (res.rcode === 200 && res.rdata) {
        console.log("branchFormData", res?.rdata?.json);
        setBranchFormData(res?.rdata?.json);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

const handleSaveQuatation = async (e: React.FormEvent) => {
  e.preventDefault();
  if(!validateAndFocus()) {
    return
  }
  const formData = new FormData();

  // Append other fields
  formData.append("primaryInvoiceDetails", JSON.stringify(transactionFormData.PrimaryInvoiceDetails));
  formData.append("productEntries", JSON.stringify(transactionFormData.productEntries));
  formData.append("additionalPlusMinus", JSON.stringify(transactionFormData.additionalPlusMinus));
  formData.append("taxInformation", JSON.stringify(transactionFormData.taxInformation));
  formData.append("terms", JSON.stringify(transactionFormData.terms));
 if (attachment) {
    formData.append("attachments", attachment);
  }

  try {
    const response = await saveQuotationApi(formData);  
    resetUnsavedChanges();
    console.log("Success:", response);
  } catch (error) {
    console.error("Upload failed:", error);
  }
};
  const handleSaveDraft = () => {
    // Save the current state regardless of validation
    console.log("Saving draft");
  };

  // Navigate to NOtes
  const navigateToNotes = async () => {
    navigate(
      `${ROUTES.NOTES_DOCUMENT}?mainTab=${tab}&screenName=${EntityState.INVOICE_APPROVED}&approvedId=${approvedId}&entityType=${EntityType.PRODUCT_ENTITY_TYPE}&notesOrDoc=${UiLabel.NOTES}`,
      {
        state: {
          from: "editForm",
          productData: products,
        },
      }
    );
  };

  // Navigate to Documents
  const navigateToDocuments = async () => {
    navigate(
      `${ROUTES.NOTES_DOCUMENT}?mainTab=${tab}&screenName=${EntityState.INVOICE_APPROVED}&approvedId=${approvedId}&entityType=${EntityType.PRODUCT_ENTITY_TYPE}&notesOrDoc=${UiLabel.DOCUMENTS}`,
      {
        state: {
          from: "editForm",
          productData: products,
        },
      }
    );
  };

  return (
    <div className={styles.appContainer}>
      <form
        ref={pageContainerRef}
        className={styles.pageContainer}
        onSubmit={handleSaveQuatation}
      >
        <div className={styles.formContainer}>
          <TransactionProfileHeader/>
          <PrimaryInvoiceDetails
            pageContainerRef={pageContainerRef}
            screenName="Quotation"
          />

          <TaxInformation />

          {/* PRODUCT ENTRY */}
          <ProductEntries />

          {/* Additional Plus-Minus */}
          <AdditionalPlusMinus />
        

          {/* ADDITIONAL INFO */}
          {branchFormData?.sections[0]?.fields.length > 0 && (
            <div>
              <BookSettingsFormRenderer
                screenName=""
                schema={branchFormData}
                // onSubmit={onSubmit}
                // onPrevious={onPrevious}
                // entityType={entityType}
              />
            </div>
          )}
        <Attachments
  attachment={attachment}
  onAttachmentChange={setAttachment}
/>
        </div>
        {/* FOOTER FIXED BAR */}
        <div className={styles.footerBar} ref={footerRef}>
          <div className={styles.footerLeft}>
            <span className={styles.footerLabel}>
              <span className={styles.totalLabel}>{STRINGS.GRAND_TOTAL}</span>
              <button
              type="button"
                className={styles.priceBreakdown}
                onClick={() => setShowSummaryPopup(true)}
              >
               {STRINGS.VIEW_PRICE_BREAKDOWN}
              </button>
            </span>
            <h3 className={styles.totalAmount}>
              ₹{taxCalculation?.grandTotal || 0.00}
            </h3>
          </div>
          <div className={styles.footerActions}>
            <Button
              variant="tertiary"
              type="button"
              onClick={() => navigate(-1)}
            >
             {STRINGS.CANCEL}
            </Button>
            <Button variant="secondary" type="button" onClick={handleSaveDraft}>
              {STRINGS.SAVE_DRAFT}
            </Button>
            <Button type="submit" onClick={handleSaveQuatation}>
              {STRINGS.CREATE_INVOICE}
            </Button>
          </div>
        </div>
      </form>

      <SummaryPopup
        isActive={showSummaryPopup}
        onClose={() => setShowSummaryPopup(false)}
      />
      {editMode && (
        <ActionsSidePanel
          onExport={() => console.log("export")}
          
          onShareEntry={() => setShowShareEntry(true)}
         
          onPrint={() => console.log("print")}
          onAddDocument={() => navigateToDocuments()}
          onAddNote={() => navigateToNotes()}
          onAddTags={() => setShowTagsPopup(true)}
        />
      )}
      <ShareEntry
        isActive={showShareEntry}
        resourceType={screenName}
        resourceId={approvedId}
        onCancel={() => setShowShareEntry(false)}
      />

      <TagsPopup
        ref={tagsRef}
        isActive={showTagsPopup}
        onClose={() => setShowTagsPopup(false)}
        resourceId={approvedId}
        resourceType={EntityState.PRODUCT_APPROVED}
        maxTags={5}
        allowClearAll={true}
        showFooter={false}
        onTagsUpdated={(updatedTags) => {
        
          console.log("tags changed", updatedTags);
        }}
        onError={(err) => {
         
          console.error("tags popup error:", err);
        }}
      />
      {UnsavedChangesPopup}
    </div>
  );
};

export default SalesTransaction;
