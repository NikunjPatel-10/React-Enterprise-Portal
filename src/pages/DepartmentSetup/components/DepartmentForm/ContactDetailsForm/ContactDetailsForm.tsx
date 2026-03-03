import React from "react";
import Input from "../../../../../shared/components/Inputs/Input/Input";
import PhoneInput from "../../../../../shared/components/Inputs/PhoneInput/PhoneInput";
import styles from "../DepartmentForm.module.css";
import { DEPARTMENT_FORM_STRINGS } from "../../../utilities/constants/strings";

interface ContactDetailsFormProps {
  formData: {
    contactPersonName: string;
    emailAddress: string;
    contactNumber: string;
  };
  errors: {
    contactPersonName?: string;
    emailAddress?: string;
    contactNumber?: string;
  };
  handleChange: (field: string, value: any) => void;
}

const ContactDetailsForm: React.FC<ContactDetailsFormProps> = ({
  formData,
  errors,
  handleChange,
}) => {
  return (
    <div className={styles.departmentFormSectionWrapper}>
      <h3>Contact Details</h3>
      <div
        className={`${styles.departmentFormSection} ${styles.gridFormSection}`}
      >
        <Input
          label={DEPARTMENT_FORM_STRINGS.CONTACT_PERSON_NAME}
          value={formData.contactPersonName}
          onChange={(e) => handleChange("contactPersonName", e.target.value)}
          placeholder={DEPARTMENT_FORM_STRINGS.CONTACT_PERSON_NAME_PLACEHOLDER_TEXT}
          errorMessage={ errors.contactPersonName }
          required={false}
          toolTipText={DEPARTMENT_FORM_STRINGS.CONTACT_PERSON_NAME_TOOLTIP_TEXT}
        />
        <PhoneInput
          label={DEPARTMENT_FORM_STRINGS.CONTACT_NUMBER}
          value={formData.contactNumber}
          onChange={(value) => handleChange("contactNumber", value)}
          placeholder={DEPARTMENT_FORM_STRINGS.CONTACT_NUMBER_PLACEHOLDER_TEXT}
          errorMessage={ errors.contactNumber }
          required={false}
          toolTipText={DEPARTMENT_FORM_STRINGS.CONTACT_NUMBER_TOOLTIP_TEXT}
        />
        <Input
          label={DEPARTMENT_FORM_STRINGS.EMAIL}
          value={formData.emailAddress}
          onChange={(e) => handleChange("emailAddress", e.target.value)}
          placeholder={DEPARTMENT_FORM_STRINGS.EMAIL_PLACEHOLDER_TEXT}
          errorMessage={ errors.emailAddress }
          required={false}
          toolTipText={DEPARTMENT_FORM_STRINGS.EMAIL_TOOLTIP_TEXT}
        />
      </div>
    </div>
  );
};

export default ContactDetailsForm;