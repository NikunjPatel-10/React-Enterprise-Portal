import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import styles from "./PrimaryInvoiceDetails.module.css";
import SelectInput from "../../Inputs/SelectInput/SelectInput";
import Input from "../../Inputs/Input/Input";

import {
  getAllBooksddlApi,
  getAllBranch,
} from "../../../utilities/services/shared.service";
import {
  PendingInvoiceOrder,
  PendingInvoiceOrdersPopup,
} from "../../../../pages/SalesTransection/components/PendingInvoiceOrderPopup/PendingInvoiceOrderPopup";
import { updateField } from "../utilities/slices/transactionFormSlice";
import { AddDeliveryAddressPopup } from "../../Popups/Popups";
import { STRINGS } from "../../../../core/utilities/constants/strings";

interface PrimaryInvoiceDetailsProps {
  pageContainerRef: React.RefObject<HTMLFormElement>;
  screenName: string;
}
const PrimaryInvoiceDetails: React.FC<PrimaryInvoiceDetailsProps> = ({
  pageContainerRef,
  screenName,
}) => {
  const dispatch = useDispatch();

  // Get form data from Redux
  const formData = useSelector(
    (state: any) => state.transactionFormData.PrimaryInvoiceDetails
  );
  const selectedResource = useSelector(
    (state: any) => state.transactionFormData.selectedResource
  )
  const errors = useSelector((state: any) => state.transactionFormData.errors);
  const [showAddAddressPopup, setShowAddAddressPopup] = useState(false);
  const primarySectionRef = useRef<HTMLDivElement>(null);
  const [showStickyBanner, setShowStickyBanner] = useState(false);
  const [branchList, setBranchList] = useState([]);
  const [isPendingInvoiceOrdersPopupOpen, setIsPendingInvoiceOrdersPopupOpen] =
    useState(false);
  const [booksData, setBooksData] = useState([]);

  // Banner data derived from form state
  const bannerData = {
    invoiceNumber: formData.invoiceNumber || STRINGS.N_A,
    invoiceDate: formData.invoiceDate || STRINGS.N_A,
    customerName: selectedResource?.legalName || STRINGS.NO_CUSTOMER,
  };

  useEffect(() => {
    const container = pageContainerRef.current;
    if (!container) return;

    const onScroll = () => {
      if (!primarySectionRef.current) return;
      const rect = primarySectionRef.current.getBoundingClientRect();
      const containerTop = container.getBoundingClientRect().top;
      const threshold = 180;

      if (rect.top < containerTop - threshold) {
        setShowStickyBanner(true);
      } else {
        setShowStickyBanner(false);
      }
    };

    container.addEventListener("scroll", onScroll);
    return () => container.removeEventListener("scroll", onScroll);
  }, []);

  const getBranchDDL = async () => {
    try {
      const response = await getAllBranch();
      const res = response.data;
      if (res.rcode === 200) {
        const options = res.rdata.map((opt) => ({
          value: opt?.displayValue,
          label: opt.displayName || "",
        }));
        setBranchList(options);
      }
    } catch (error) {
      console.error("Error fetching branches:", error);
    }
  };

  const getAllBooksDDL = async () => {
    try {
      const response = await getAllBooksddlApi();
      const res = response.data;
      if (res.rcode === 200 && res.rdata) {
        setBooksData(res.rdata);
      }
    } catch (error) {
      console.error("Error fetching PDF format data:", error);
    }
  };

  useEffect(() => {
    if (!selectedResource) return;
    getBranchDDL();
    getAllBooksDDL();
  }, [selectedResource]);

  // Handle field changes - dispatch to Redux
  const handleChange = (e: any) => {
    const { name, value } = e.target;
    dispatch(
      updateField({
        section: "PrimaryInvoiceDetails",
        field: name,
        value: value,
      })
    );
  };

  // Handle select input changes
  const handleSelectChange = (fieldName: string, value: any) => {
    dispatch(
      updateField({
        section: "PrimaryInvoiceDetails",
        field: fieldName,
        value: value,
      })
    );
  };


  const handlePendingOrderSelect = (orders: PendingInvoiceOrder[]) => {
    console.log(orders);
  };

  // Helper function to get error for a field
  const getError = (field: string) => errors[`PrimaryInvoiceDetails.${field}`];

  return (
    <div>
      {
        <div className={styles.newPendingInvoiceOrdersContainer}>
          <span className={styles.pendingAlert}>
            <p>{STRINGS.PENDING_SALES_ORDERS_FOUND}</p>
            <button
              className={styles.checkPendingOrderButton}
              onClick={() => setIsPendingInvoiceOrdersPopupOpen(true)}
            >
             {STRINGS.CHECK_PENDING_ORDER_BUTTON} 23
            </button>
          </span>
        </div>
      }
      <div ref={primarySectionRef} className={styles.userProfileFormSection}>
        <h3 className={styles.sectionTitle} style={{ marginBottom: "8px" }}>
         {STRINGS._PRIMARY_INVOICE_DETAILS_TITLE}
        </h3>
        <div className={styles.newPrimaryDetails}>
          <div className={styles.primaryInvoiceFieldsContainer}>
            <div className={styles.primaryInvoiceFieldWrapper}>
              <SelectInput
                name="branchId"
                label={STRINGS.SELECT_BRANCH_LABEL}
                options={branchList}
                value={formData.branchId}
                onChange={(value) => handleSelectChange("branchId", value)}
                required
                errorMessage={getError("branchId")}
              />
            </div>

            <div className={styles.primaryInvoiceFieldWrapper}>
              <SelectInput
                name="bookId"
                label={STRINGS.SELECT_BOOK_LABEL}
                options={
                  booksData?.map((item) => ({
                    label: item.displayName,
                    value: item.displayValue,
                  })) ?? []
                }
                value={formData.bookId}
                onChange={(value) => handleSelectChange("bookId", value)}
                required
                errorMessage={getError("bookId")}
              />
            </div>

            <div className={styles.primaryInvoiceFieldWrapper}>
              <span>
                <Input
                  name="invoiceNumber"
                  label={STRINGS.INVOICE_NUMBER_LABEL}
                  placeholder="Invoice Number"
                  value={formData.invoiceNumber}
                  onChange={handleChange}
                  required
                  errorMessage={getError("invoiceNumber")}
                />
              </span>
            </div>

            <div className={styles.primaryInvoiceFieldWrapper}>
              <Input
                name="invoiceDate"
                type="date"
                label={STRINGS.INVOICE_DATE_LABEL}
                required
                value={formData.invoiceDate}
                onChange={handleChange}
                errorMessage={getError("invoiceDate")}
              />
            </div>

            <div className={styles.primaryInvoiceFieldWrapper}>
              <Input
                name="validTillDate"
                type="date"
                label={STRINGS.VALID_TILL_DATE_LABEL}
                value={formData.validTillDate}
                onChange={handleChange}
                errorMessage={getError("validTillDate")}
                required
              />
            </div>
          </div>
        </div>
      </div>
      {showStickyBanner && (
        <div className={styles.stickyInvoiceBanner}>
          <div className={styles.bannerContent}>
            <span className={styles.bannerLabel}>{STRINGS.STICKY_BANNER_INVOICE_NUMBER}</span>
            <strong>{bannerData.invoiceNumber}</strong>
            <span className={styles.bannerSeparator}>|</span>
            <span className={styles.bannerLabel}>{STRINGS.STICKY_BANNER_INVOICE_DATE}</span>
            <strong>{bannerData.invoiceDate}</strong>
            <span className={styles.bannerSeparator}>|</span>
            <span className={styles.bannerLabel}>{STRINGS.STICKY_BANNER_CUSTOMER_NAME}</span>
            <strong>{bannerData.customerName}</strong>
          </div>
        </div>
      )}

      <PendingInvoiceOrdersPopup
        isOpen={isPendingInvoiceOrdersPopupOpen}
        onClose={() => setIsPendingInvoiceOrdersPopupOpen(false)}
        orders={selectedResource?.pendingInvoiceOrders}
        onPendingInvoiceOrdersSelect={handlePendingOrderSelect}
      />
      <AddDeliveryAddressPopup
        isActive={showAddAddressPopup}
        onCancel={() => setShowAddAddressPopup(false)}
        onSave={() => console.log("address save   ")}
        title={STRINGS.ADD_NEW_DELIVERY_ADDRESS}
      />
    </div>
  );
};

export default PrimaryInvoiceDetails;
