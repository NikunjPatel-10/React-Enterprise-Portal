import React, { useEffect } from "react";
import ReactDOM from "react-dom";
import styles from "./SummaryPopup.module.css";
import { InfoCircle } from "../../../../shared/utilities/assets/shared.assets";
import { useSelector } from "react-redux";
import { STRINGS } from "../../../../core/utilities/constants/strings";

interface SummaryPopupProps {
  isActive: boolean;
  onClose: () => void;

}

const SummaryPopup: React.FC<SummaryPopupProps> = ({
  isActive,
  onClose,
}) => {
   const taxCalculation = useSelector((state: any) => state.taxationCalculation.quotationCalculation);
  useEffect(() => {
    if (isActive) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isActive]);

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isActive) return null;


  return ReactDOM.createPortal(
    <div className={styles.popupOverlay} onClick={handleOverlayClick}>
      <div className={styles.exampleClass}>
        <h2 className={styles.summaryTitle}>{STRINGS.SUMMARY_TITLE}</h2>
        <div className={styles.summaryItem}>
          <span>{STRINGS.SUBTOTAL_BEFORE_TAX}</span>
          <span className={styles.summaryValues}>₹ {0}</span>
        </div>
        <div className={styles.summaryItem}>
          <span>{STRINGS.TOTAL_QUANTITY}</span>
          <span className={styles.summaryValues}>{taxCalculation?.productBreakdown?.length} items</span>
        </div>
        <div className={styles.summaryItem}>
          <span>{STRINGS.TOTAL_DISCOUNT}</span>
          <span className={`${styles.summaryValues} ${styles.discountValue}`}>- ₹ {0}</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.taxInfo}>{STRINGS.CGST_9} <span className={styles.infoIcon}><img src={InfoCircle}/></span></span>
          <span className={styles.summaryValues}>₹{taxCalculation?.finalCgstAmount}</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.taxInfo}>{STRINGS.SGST_9} <span className={styles.infoIcon}><img src={InfoCircle}/></span></span>
          <span className={styles.summaryValues}>₹ {taxCalculation?.finalSgstAmount}</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.taxInfo}>{STRINGS.IGST_0} <span className={styles.infoIcon}><img src={InfoCircle}/></span></span>
          <span className={styles.summaryValues}>₹{taxCalculation?.finalIgstAmount}</span>
        </div>
        <div className={styles.summaryItem}>
          <span>{STRINGS.ROUND_OFF_ADJUSTMENT}</span>
          <span className={styles.summaryValues}>₹ 0</span>
        </div>
        <div className={styles.summaryItem + " " + styles.grandTotal}>
          <span>{STRINGS.GRAND_TOTAL}</span>
          <span className={styles.summaryValues}>₹ {taxCalculation?.grandTotal}</span>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default SummaryPopup;