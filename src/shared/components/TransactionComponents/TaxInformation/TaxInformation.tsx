// components/TaxInformation/TaxInformation.tsx
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import SelectInput from "../../Inputs/SelectInput/SelectInput";
import styles from "./TaxInformation.module.css";
import { getStates } from "../../../utilities/services/shared.service";
import { updateField } from "../utilities/slices/transactionFormSlice";
import { STRINGS } from "../../../../core/utilities/constants/strings";

const TaxInformation: React.FC = () => {
  const dispatch = useDispatch();
  
  // Get tax information from Redux
  const formData = useSelector((state: any) => state.transactionFormData.taxInformation);
  const errors = useSelector((state: any) => state.transactionFormData.errors);
   const selectedCustomer = useSelector((state: any) => state.transactionFormData.PrimaryInvoiceDetails.resourceId);
  
  // Local state for dropdown options
  const [states, setStates] = useState([]);
  
 useEffect(() => {
    // Only fetch states if customer is selected
    if (selectedCustomer) {
      getAllStates();
    }
  }, [selectedCustomer]);
  
  const getAllStates = async () => {
    try {
      const countryId = 1; // India
      const response = await getStates(countryId);
      const res = response.data;
      
      if (res.rcode === 200 && res.rdata) {
        const options = res.rdata.map((opt) => ({
          value: opt?.stateId,
          label: opt.stateName || "",
        }));
        setStates(options);
      }
    } catch (error) {
      console.error("Error fetching states:", error);
    }
  };
  
  // Handle field changes - dispatch to Redux
  const handleChange = (e: any) => {
    const { name, value } = e.target;
    dispatch(
      updateField({
        section: "taxInformation",
        field: name,
        value: value,
      })
    );
  };
  
  // Helper function to get error for a field
  const getError = (field: string) => errors[`taxInformation.${field}`];
  
  return (
    <div>
      <div className={styles.userProfileFormSection}>
        <h3 className={styles.sectionTitle} style={{ marginBottom: "8px" }}>
         {STRINGS.TAX_INFORMATION_TITLE}
        </h3>
        <div className={styles.taxInformation}>
          <div className={styles.taxInformationFieldWrapper}>
            <SelectInput
              name="placeOfSupply"
              label={STRINGS.PLACE_OF_SUPPLY_LABEL}
              placeholder={STRINGS.PLACE_OF_SUPPLY_PLACEHOLDER}
              value={formData.placeOfSupply}
              options={states}
              onChange={(value) =>
                handleChange({ target: { name: "placeOfSupply", value } })
              }
                  required
              errorMessage={getError("placeOfSupply")}
            />
          </div>
          <div className={styles.taxInformationFieldWrapper}>
            <SelectInput
              name="sourceOfSupply"
              label={STRINGS.SOURCE_OF_SUPPLY_LABEL}
              placeholder={STRINGS.SOURCE_OF_SUPPLY_PLACEHOLDER}
              value={formData.sourceOfSupply}
              options={states}
              onChange={(value) =>
                handleChange({ target: { name: "sourceOfSupply", value } })
              }
                  required
              errorMessage={getError("sourceOfSupply")}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaxInformation;