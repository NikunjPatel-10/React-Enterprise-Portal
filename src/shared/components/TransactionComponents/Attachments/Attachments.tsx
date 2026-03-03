// components/Attachments/Attachments.tsx
import React from "react";
import styles from "./Attachments.module.css";
import FileUploader from "../../FileUploader/FileUploader";
import TextArea from "../../Inputs/TextArea/TextArea";
import { STRINGS } from "../../../../core/utilities/constants/strings";
import { useDispatch } from "react-redux";
import { updateField } from "../utilities/slices/transactionFormSlice";
import { useSelector } from "react-redux";

interface AttachmentsProps {
  attachment: File | null; 
  onAttachmentChange: (file: File | null) => void;
}

const Attachments: React.FC<AttachmentsProps> = ({
  attachment,
  onAttachmentChange,
}) => {
  const dispatch =  useDispatch();
   const formData = useSelector((state: any) => state.transactionFormData.terms);
  const handleFileChange = (data: any) => {
    // FileUploader calls onChange with { selectedFile } or null
    const file = data?.selectedFile || null;
    onAttachmentChange(file);
  };
   const handleChange = (e: any) => {
      const { name, value } = e.target;
      dispatch(
        updateField({
          section: "terms",
          field: name,
          value: value,
        })
      );
    };
    

  return (
    <div>
      <div className={styles.section}>
        <div className={styles.additionalAttachment}>
          <h3 className={styles.sectionTitle} style={{ marginBottom: "8px" }}>
            {STRINGS.SECTION_TITLE_TERMS_OTHERS}
          </h3>

          <div className={styles.termsWrapper}>
            <div>
              <TextArea name="paymentTerms" value={formData.paymentTerms} label={STRINGS.PAYMENT_TERM_LABEL} onChange={handleChange}/>
            </div>
            <div>
              <TextArea name="deliveryTerms" value={formData.deliveryTerms} label={STRINGS.DELIVERY_TERMS_LABEL} onChange={handleChange} />
            </div>
            <div>
              <TextArea name="remarks" value={formData.remarks} label={STRINGS.REMARKS_LABEL} onChange={handleChange} />
            </div>

            <div className={styles.formUploaderWrapper}>
              <label>{STRINGS.ATTACHMENTS_LABEL}</label>
              <FileUploader
                acceptedFileTypes={[
                  ".pdf", ".doc", ".docx", ".xls", ".xlsx",
                  ".jpg", ".jpeg", ".png"
                ]}
                onChange={handleFileChange}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Attachments;