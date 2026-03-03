import React, { useState } from 'react'
import styles from "./TransactionProfileHeader.module.css";
import { Mail, Phone, PROFILE } from '../../../utilities/assets/shared.assets';
import AddressSelectInput from '../../Inputs/AddressSelectInput/AddressSelectInput';
import { useSelector } from 'react-redux';
import { Customer } from '../../../../pages/SalesTransection/utilities/models/SelectCustomerPopup.model';
import { SelectResourcePopup } from '../PrimaryInvoiceDetails/components/SelectResourcePopup/SelectResourcePopup';
import { saveSelectedResource, updateField } from '../utilities/slices/transactionFormSlice';
import { useDispatch } from 'react-redux';
import { AddDeliveryAddressPopup } from '../../Popups/Popups';
import { STRINGS } from '../../../../core/utilities/constants/strings';
const deliveryAddresses = [
  {
    addressName: "Home",
    city: "Bengaluru",
    state: "Karnataka",
    country: "India",
    zipCode: "560103",
    registeredAddress:
      "3rd Floor, Tower B, Cyber Tech Park, " +
      "DLF Phase III, Udyog Vihar, Gurugram, Haryana, " +
      "Landmark: Near Rapid Metro Station, India",
  },
  {
    addressName: "Office",
    city: "Gurugram",
    state: "Haryana",
    country: "India",
    zipCode: "122002",
    registeredAddress:
      "3rd Floor, Tower B, Cyber Tech Park, " +
      "DLF Phase III, Udyog Vihar, Gurugram, Haryana, " +
      "Landmark: Near Rapid Metro Station, India",
  },
  {
    addressName: "Warehouse",
    city: "Mumbai",
    state: "Maharashtra",
    country: "India",
    zipCode: "400093",
    registeredAddress:
      "Plot No. 18, Industrial Estate, MIDC Andheri East, " +
      "Near SEEPZ Gate No. 2, Mumbai, Maharashtra, " +
      "Landmark: Behind HP Petrol Pump, India",
  },
];


const TransactionProfileHeader = () => {
    const dispatch = useDispatch();
      const errors = useSelector((state: any) => state.transactionFormData.errors);
      const [selectedResource, setSelectedResource] = useState<Customer | null>(
        null
      );
      const [isSelectCustomerPopupOpen, setIsSelectCustomerPopupOpen] =
        useState(true);
  const [selectedAddressName, setSelectedAddressName] = useState<string>("");
    const [showAddAddressPopup, setShowAddAddressPopup] = useState(false);

    const handleSelectResource = (resource: Customer) => {
        setSelectedResource(resource);
        setIsSelectCustomerPopupOpen(false);
        // Store customer ID in Redux if needed
        dispatch(
          updateField({
            section: "PrimaryInvoiceDetails",
            field: "resourceId",
            value: resource.customerId || "",
          }),
        )
     dispatch(saveSelectedResource(resource));
      };
    
          const getError = (field: string) => errors[`PrimaryInvoiceDetails.${field}`];
  return (
    <div className={styles.userProfileFormSection} >
         <div className={styles.newPrimaryDetails}>
          <div className={styles.newPrimaryDetailsRight}>
            <div className={styles.newCustomerCard}>
              <img src={PROFILE} alt="Customer" className={styles.avatar} />
              <div className={styles.newCustomerText}>
                <div className={styles.customerNameWrapper}>
                  <span className={styles.customerName}>
                    {selectedResource
                      ? selectedResource.legalName
                      : STRINGS.NO_CUSTOMER_SELECTED}
                  </span>
                  <span>
                    <button
                      type="button"
                      className={styles.changeCustomerBtn}
                      onClick={() => setIsSelectCustomerPopupOpen(true)}
                    >
                      {STRINGS.CHANGE_CUSTOMER}
                    </button>
                  </span>
                </div>
                <div className={styles.customerMeta}>
                  <div className={styles.customerInfo}>
                    {selectedResource ? (
                      <>
                        {selectedResource.nickName && (
                          <div className={styles.infoItem}>
                            {selectedResource.nickName}
                          </div>
                        )}
                        <span className={styles.verticalDivider}></span>
                        {selectedResource.gstNumber && (
                          <div className={styles.infoItem}>
                            {STRINGS.GSTIN_LABEL}{" "}
                            <span className={styles.infoItemHighlightValue}>
                              {selectedResource.gstNumber}
                            </span>
                          </div>
                        )}

                        {selectedResource.contactNumber && (
                          <div className={styles.infoItem}>
                            <img src={Phone} alt="Phone" />
                            <span>{selectedResource.contactNumber}</span>
                          </div>
                        )}

                        {selectedResource.email && (
                          <div className={styles.infoItem}>
                            <img src={Mail} alt="Email" />
                            <span>{selectedResource.email}</span>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className={styles.placeholder}>
                       {STRINGS.PLEASE_SELECT_CUSTOMER}
                      </div>
                    )}
                  </div>

                  {getError("customer") && (
                    <span className={styles.error}>{getError("customer")}</span>
                  )}
                </div>
              </div>
            </div>
            <span className={styles.verticalDivider}></span>
            <AddressSelectInput
              options={[
                {
                  addressName: selectedResource?.addressName || "",
                  registeredAddress:
                    selectedResource?.registeredAddress || " 123 Main Street",
                  city: selectedResource?.cityName || "",
                  state: selectedResource?.stateName || "",
                  zipCode: selectedResource?.zipCode || "",
                  country: selectedResource?.countryName || "",
                },
              ]}
              onChange={setSelectedAddressName}
              label={STRINGS.PRIMARY_ADDRESS_LABEL}
              disabled={true}
              onAddNew={() => console.log("")}
              valueKey="primaryAddress"
            />
            <span className={styles.verticalDivider}></span>

            <AddressSelectInput
              options={deliveryAddresses}
              value={selectedAddressName}
              onChange={setSelectedAddressName}
              label={STRINGS.DELIVERY_ADDRESS_LABEL}
              onAddNew={() => setShowAddAddressPopup(true)}
            />
          </div>
        </div>
             <SelectResourcePopup
                isOpen={isSelectCustomerPopupOpen}
                onClose={() => setIsSelectCustomerPopupOpen(false)}
                onSelectResource={handleSelectResource}
              />
                 <AddDeliveryAddressPopup
        isActive={showAddAddressPopup}
        onCancel={() => setShowAddAddressPopup(false)}
        onSave={() => console.log("address save   ")}
        title={STRINGS.ADD_NEW_ADDRESS}
      />
    </div>
  )
}

export default TransactionProfileHeader