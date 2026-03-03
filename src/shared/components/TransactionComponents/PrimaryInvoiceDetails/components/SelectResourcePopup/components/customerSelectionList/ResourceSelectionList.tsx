
import { ArrowDown, Mail, Phone, PROFILE } from '../../../../../../../utilities/assets/shared.assets';
import Button from '../../../../../../Buttons/Button';
import SearchableSelectInput from '../../../../../../Inputs/SearchableSelectInput/SearchableSelectInput';
import RadioButton from '../../../../../../RadioButton/RadioButton';
import styles from './ResourceSelectionList.module.css'

interface IResourceSelectionList {
  resources: any;  
  handleSelectCustomer: (resource: any) => void;
  handleRadioChange: (customerId: any) => void;
  selectedCustomer: any;
  handleAddNewCustomer: () => void
}

const ResourceSelectionList: React.FC<IResourceSelectionList> = ({resources, handleSelectCustomer, handleRadioChange, selectedCustomer, handleAddNewCustomer}) => {
  return (
    <div>  <div className={styles.searchContainer}>
                  <SearchableSelectInput
                    options={resources.map((c) => ({
                      label: c.legalName,
                      value: c.customerId
                    }))}
                    placeholder="Search and add customer"
                    onChange={(value) => {
                      const resource = resources.find((c) => c.customerId === value);
                      if (resource) handleSelectCustomer(resource);
                    }}
                  />
                </div>
    
                <div className={styles.customerListWrapper}>
                  <div className={styles.customerList}>
                    {resources.map((resource) => (
                      <div
                        key={resource.customerId}
                        className={styles.customerItem}
                        onClick={(e) => {
                          if (
                            (e.target as HTMLElement).closest(
                              `.${styles.expandButton}`
                            )
                          )
                            return;
                          handleRadioChange(resource.customerId);
                        }}
                        style={{ cursor: "pointer" }}
                      >
                        <RadioButton
                          value={resource.customerId}
                          name="selectedCustomer"
                          checked={selectedCustomer?.customerId === resource.customerId}
                          onChange={() => handleRadioChange(resource.customerId)}
                        />
                        <div className={styles.customerInfoWrapper}>
                          <img src={PROFILE} alt="avatar" height={45} width={45} />
                          <div className={styles.customerInfo}>
  <div className={styles.customerName}>{resource.legalName}</div>

  <div className={styles.customerDetails}>
    {resource.nickName && <span>{resource.nickName}</span>}

    {resource.gstNumber && <span> | GST IN {resource.gstNumber}</span>}

    {resource.contactNumber && (
      <>
        {" | "}
        <span className={styles.contactInfo}>
          <img src={Phone} alt="Phone" />
          {resource.contactNumber}
        </span>
      </>
    )}

    {resource.email && (
      <>
        {" | "}
        <span className={styles.contactInfo}>
          <img src={Mail} alt="Mail" />
          {resource.email}
        </span>
      </>
    )}
  </div>
</div>

                        </div>
                        <button
                          className={styles.expandButton}
                          onClick={(e) => e.stopPropagation()}
                        >
                          Expand <img src={ArrowDown} alt="Expand" />
                        </button>
                      </div>
                    ))}
                  </div>
    
                  <div className={styles.addCustomerOption}>
                    <span>Can't find the resource? Add them here </span>
                    <Button variant="secondary" onClick={handleAddNewCustomer}>
                      Add New resource
                    </Button>
                  </div>
                </div></div>
  )
}

export default ResourceSelectionList;