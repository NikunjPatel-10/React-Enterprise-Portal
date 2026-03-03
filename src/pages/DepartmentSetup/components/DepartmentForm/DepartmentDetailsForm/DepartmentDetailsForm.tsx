import React from "react";
import Input from "../../../../../shared/components/Inputs/Input/Input";
import SelectInput from "../../../../../shared/components/Inputs/SelectInput/SelectInput";
import TextArea from "../../../../../shared/components/Inputs/TextArea/TextArea";
import NewTimeRangePicker from "../../../../../shared/components/TimeRangePicker/NewTimeRangePicker/NewTimeRangePicker";
import styles from "../DepartmentForm.module.css";
import { STRINGS } from "../../../../../core/utilities/constants/strings.tsx";
import CommonSearchableSelect from "../../../../../shared/components/Inputs/CommonSearchableSelectInput/CommonSearchableSelect.tsx";

interface DepartmentDetailsFormProps {
  formData: {
    departmentTitle: string;
    departmentCode: string;
    parentDepartment: string;
    rolesAndResponsibilities: string;
    workingTime: {
      from: string;
      to: string;
    };
  };
  errors: {
    departmentTitle?: string;
    departmentCode?: string;
    rolesAndResponsibilities?: string;
  };
  parentOptions: Array<{ value: string; label: string }>;
  hasSubmittedOnce: boolean;
  editMode: boolean;
  departmentId:string
  handleChange: (field: string, value: any) => void;
}

const DepartmentDetailsForm: React.FC<DepartmentDetailsFormProps> = ({
  formData,
  errors,
  parentOptions,
  hasSubmittedOnce,
  handleChange,
  editMode,
  departmentId
}) => {

  return (
    <div className={styles.departmentFormSectionWrapper}>
      <h3>Department Details</h3>
      <div
        className={`${styles.departmentFormSection} ${styles.gridFormSection}`}
      >
        <Input
          label={STRINGS.DEPARTMENT_TITLE}
          value={formData.departmentTitle}
          name="departmentTitle"
          onChange={(e) => handleChange("departmentTitle", e.target.value)}
          placeholder="e.g., Operations"
          errorMessage={errors.departmentTitle}
          required={true}
          toolTipText={[
            STRINGS.ENTER_A_DEPARTMENT_NAME,
            STRINGS.MUST_BE_TWO_TO_FIFTY_CHAR,
            STRINGS.CAN_INCLUDE_LETTERS_NUMBERS_COMMAS_SPACE,
            STRINGS.EXAMPLE_OPERATIONS,
          ]}
          autoFocus={true}
        />
        <Input
          label={STRINGS.DEPARTMENT_CODE}
          disabled={editMode}
          value={formData.departmentCode}
          name="departmentCode"
          onChange={(e) => handleChange("departmentCode", e.target.value)}
          placeholder="e.g., SE-001"
          errorMessage={errors.departmentCode}
          required={true}
          toolTipText={[
            STRINGS.ENTER_A_DEPARTMENT_CODE,
            STRINGS.MUST_BE_TWO_TO_FIFTY_CHAR,
            STRINGS.CAN_INCLUDE_LETTERS_NUMBERS_COMMAS_SPACE_PERIODS_UNDERSCORE_HYPHENS,
            STRINGS.DEPARTMENT_CODE_CON_NOT,
            "Example: SE-001",
          ]}
        />

        <CommonSearchableSelect
          label={STRINGS.PARENT_DEPARTMENT}
          value={formData.parentDepartment}
          onChange={
            (value) => {
              handleChange("parentDepartment", value)
            }}
          behavior={"single-select"}
          showCheckbox={true}
          placeholder={STRINGS.SELECT_PARENT_DEPARTMENT}
          optionVariant="department"
          showClearButton={true}
          designationToExclude={departmentId}
        />

        <NewTimeRangePicker
          onChange={(value) => handleChange("workingTime", value)}
          value={formData.workingTime}
          required={false}
          label={STRINGS.WORKING_TIME}
        />
        <div style={{ gridColumn: "span 2" }}>
          <TextArea
            label={STRINGS.ROLE_AND_RESPONSIBILITIES}
            value={formData.rolesAndResponsibilities}
            onChange={(e) =>
              handleChange("rolesAndResponsibilities", e.target.value)
            }
            placeholder={STRINGS.ENTER_ROLE_AND_RESPONSIBILITIES}
            errorMessage={
              errors.rolesAndResponsibilities
            }
            required={false}
            toolTipText={
              [STRINGS.DO_NOT_INCLUDE_DOUBLE_QUOTES]
            }
          />
        </div>
      </div>
    </div>
  );
};

export default DepartmentDetailsForm;