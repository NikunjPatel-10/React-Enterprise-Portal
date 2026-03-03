import React, { Suspense, useEffect, useState } from "react";
import styles from "./SelectResourcePopup.module.css";
import { Customer, IQuickCustomer } from "../../../../../../pages/SalesTransection/utilities/models/SelectCustomerPopup.model";
import { getAllCustomer } from "../../../../../../pages/Customer-Form/utilities/services/customer-form.service";
import { saveQuickCustomer } from "../../../../../../pages/SalesTransection/services/customer.service";

import ResourceSelectionList from "./components/customerSelectionList/ResourceSelectionList";
import Button from "../../../../Buttons/Button";
import { ArrowLeft } from "../../../../../utilities/assets/shared.assets";
import QuickResourceForm from "./ResourceForm/QuickResourceForm";
import { STRINGS } from "../../../../../../core/utilities/constants/strings";


type Resource = Customer;  //  have to create a union type of all possible resources  when we have multiple resources

interface SelectResourcePopupProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectResource: (resource: Resource) => void;
  resourceName?: string; // "customer", "vendor"
}

const quickFieldIds = [
  "branch",
  "legalName",
  "nickName",
  "gstRegistrationType",
  "panNumber",
  "gstNumber",
  "openingBalance",
  "openingBalanceType",
];

// Mapping the  resourceName to fetch function
const fetchFunctions: Record<string, () => Promise<any>> = {
  customer: getAllCustomer,
  // vendor: getAllVendor,
};

// Map resourceName to save function (for quick add)
const saveFunctions: Record<string, (payload: IQuickCustomer) => Promise<any>> = {
  customer: saveQuickCustomer,
  // vendor: saveQuickVendor,
};

export const SelectResourcePopup: React.FC<SelectResourcePopupProps> = ({
  isOpen,
  onClose,
  onSelectResource,
  resourceName = "customer", // default to customer
}) => {
  const [currentView, setCurrentView] = useState<"list" | "form">("list");
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [quickFormData, setQuickFormData] = useState<Record<string, any>>({});
  const isFormValidRef = React.useRef(true);
  const [validateTrigger, setValidateTrigger] = useState(0);
  const [resourcesList, setResourcesList] = useState<Resource[]>([]);
  const [resourceSaved, setResourceSaved] = useState(false);

  // Getting the appropriate fetch function
  const fetchResources = fetchFunctions[resourceName.toLowerCase()] || getAllCustomer;
  const saveQuickResource = saveFunctions[resourceName.toLowerCase()] || saveQuickCustomer;

  useEffect(() => {
    const fetchResourcesList = async () => {
      try {
        const response = await fetchResources();
        const res = response.data;
        if (res.rcode === 200) {
          setResourcesList(res.rdata);
          setResourceSaved(false);
        }
      } catch (error) {
        console.error(`Failed to fetch ${resourceName}s:`, error);
      }
    };
    if (isOpen) {
      fetchResourcesList();
    }
  }, [resourceSaved, isOpen, resourceName]); // Re-fetch when resourceName changes or new resource saved

  const handleSelectResource = (resource: Resource) => {
    onSelectResource(resource);
    onClose();
  };

  const handleRadioChange = (resourceId: string) => {
    const resource = resourcesList.find((r) => (r as any).customerId === resourceId) || null;
    setSelectedResource(resource);
  };

  const handleAddNewResource = () => setCurrentView("form");

  const handleBackToList = () => {
    setCurrentView("list");
    setValidateTrigger(0);
  };

  const handleSubmitAddNewResource = async (e: React.FormEvent) => {
    e.preventDefault();
    isFormValidRef.current = false;
    setValidateTrigger((prev) => prev + 1);
    await new Promise((resolve) => setTimeout(resolve, 0));

    if (!isFormValidRef.current) {
      console.log("Form is invalid. Please fix the errors.");
      return;
    }

    const payload: IQuickCustomer = {
      branchIdList: quickFormData.branch,
      legalName: quickFormData.legalName,
      nickName: quickFormData.nickName,
      gstRegistrationType: quickFormData.gstRegistrationType,
      panNumber: quickFormData.panNumber,
      gstNumber: quickFormData.gstNumber,
      openingBalance: quickFormData.openingBalance,
      openingBalanceType: quickFormData.openingBalanceType,
    };

    try {
      const response = await saveQuickResource(payload);
      if (response.data.rcode === 200) {
        setValidateTrigger(0);
        setCurrentView("list");
        setResourceSaved(true);
      }
    } catch (error) {
      console.error(`Failed to save ${resourceName}:`, error);
    }
  };

  const handleAddAndSelect = () => {
    onClose();
  };

  if (!isOpen) return null;

  const title = resourceName.charAt(0).toUpperCase() + resourceName.slice(1);

  return (
    <div className={styles.popupOverlay}>
      <div className={styles.popupContent}>
        {currentView === "list" ? (
          <>
            <h2 className={styles.popupTitle}>
              Choose {title} to Proceed Transaction Setup
            </h2>
            <ResourceSelectionList
              resources={resourcesList}
              handleAddNewCustomer={handleAddNewResource} // Rename prop if making list generic
              handleRadioChange={handleRadioChange}
              handleSelectCustomer={handleSelectResource}
              selectedCustomer={selectedResource}
            />

            <div className={styles.popupActions}>
              <Button
                variant="primary"
                onClick={() =>
                  selectedResource && handleSelectResource(selectedResource)
                }
                disabled={!selectedResource}
              >
               {STRINGS.START_CREATING_TRANSACTION}
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className={styles.verticalHeader}>
              <button className={styles.backButton} onClick={handleBackToList}>
                <img src={ArrowLeft} alt="Back" />
              </button>
              <h2 className={styles.popupTitle}>{STRINGS.ADD_NEW} {title}</h2>
            </div>
            <div style={{ minHeight: "280px" }}>
              <Suspense fallback={null}>
                <QuickResourceForm
                  setQuickFormData={setQuickFormData}
                  validateTrigger={validateTrigger}
                  onValidationResult={(isValid: boolean) => {
                    isFormValidRef.current = isValid;
                  }}
                  quickFieldIds={quickFieldIds}
                  resourceName={resourceName}
                />
              </Suspense>
            </div>
            <div className={styles.popupActions}>
              <Button variant="primary" onClick={handleSubmitAddNewResource}>
                {STRINGS.ADD} {title}
              </Button>

              {/* Will need this button later */}
              {/* <Button
                variant="primary"
                onClick={handleAddAndSelect}
                disabled={!quickFormData.legalName}
              >
                Add & Set This {title}
              </Button> */}
            </div>
          </>
        )}
      </div>
    </div>
  );
};