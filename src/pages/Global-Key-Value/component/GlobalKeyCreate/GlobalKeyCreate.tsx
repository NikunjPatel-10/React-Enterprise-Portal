"use client";

import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import styles from "./GlobalKeyCreate.module.css";
import Input from "../../../../shared/components/Inputs/Input/Input";
import GlobalKeyTable from "./component/KeysTable";
import Button from "../../../../shared/components/Buttons/Button";
import TextArea from "../../../../shared/components/Inputs/TextArea/TextArea";
import { globalKeyValue } from "../../utilities/models/global-key.model";
import { saveGlobalKey } from "../../utilities/services/global-key.service";
import Loader from "../../../../shared/components/Loader/Loader";
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";

import { useKeyboardFocusNavigation } from "../../../../shared/utilities/functions/useKeyboardFocusNavigation";
import { lockScroll, unlockScroll } from "../../../../shared/utilities/functions/scrollLock";
import { useScrollObserver } from "../../../../shared/utilities/hooks/useScrollObserver.ts";
import { useIsTabletView } from "../../../../shared/utilities/hooks/useIsTabletView";
const GlobalKeyValidationMessages = {
  KeyName_Required: STRINGS.KEY_NAME_REQUIRED,
  ModuleMasterId_Required: STRINGS.MODULE_MASTER_ID_REQUIRED,
  Description_Required: STRINGS.DESCRIPTION_REQUIRED,
  Values_Required: STRINGS.VALUES_REQUIRED,
};

const dummyData = [
  {
    id: "1",
    keyId: "key-1",
    values: "Value 1",
    isEditable: true,
    createdAt: "2025-07-12T05:02:05.471Z",
    updatedAt: "2025-07-12T05:02:05.471Z",
    createdBy: "user-1",
    updatedBy: "user-1",
  },
  {
    id: "2",
    keyId: "key-2",
    values: "Value 2",
    isEditable: false,
    createdAt: "2025-07-12T05:02:05.471Z",
    updatedAt: "2025-07-12T05:02:05.471Z",
    createdBy: "user-2",
    updatedBy: "user-2",
  },
  {
    id: "3",
    keyId: "key-3",
    values: "Value 3",
    isEditable: true,
    createdAt: "2025-07-12T05:02:05.471Z",
    updatedAt: "2025-07-12T05:02:05.471Z",
    createdBy: "user-3",
    updatedBy: "user-3",
  },
  {
    id: "4",
    keyId: "key-wich4",
    values: "Value 4",
    isEditable: false,
    createdAt: "2025-07-12T05:02:05.471Z",
    updatedAt: "2025-07-12T05:02:05.471Z",
    createdBy: "user-4",
    updatedBy: "user-4",
  },
  {
    id: "5",
    keyId: "key-5",
    values: "Value 5",
    isEditable: true,
    createdAt: "2025-07-12T05:02:05.471Z",
    updatedAt: "2025-07-12T05:02:05.471Z",
    createdBy: "user-5",
    updatedBy: "user-5",
  },
  {
    id: "6",
    keyId: "key-6",
    values: "Value 6",
    isEditable: true,
    createdAt: "2025-07-12T05:02:05.471Z",
    updatedAt: "2025-07-12T05:02:05.471Z",
    createdBy: "user-6",
    updatedBy: "user-6",
  },
  {
    id: "7",
    keyId: "key-7",
    values: "Value 7",
    isEditable: false,
    createdAt: "2025-07-12T05:02:05.471Z",
    updatedAt: "2025-07-12T05:02:05.471Z",
    createdBy: "user-7",
    updatedBy: "user-7",
  },
  {
    id: "8",
    keyId: "key-8",
    values: "Value 8",
    isEditable: true,
    createdAt: "2025-07-12T05:02:05.471Z",
    updatedAt: "2025-07-12T05:02:05.471Z",
    createdBy: "user-8",
    updatedBy: "user-8",
  },
  {
    id: "9",
    keyId: "key-9",
    values: "Value 9",
    isEditable: true,
    createdAt: "2025-07-12T05:02:05.471Z",
    updatedAt: "2025-07-12T05:02:05.471Z",
    createdBy: "user-9",
    updatedBy: "user-9",
  },
  {
    id: "10",
    keyId: "key-10",
    values: "Value 10",
    isEditable: false,
    createdAt: "2025-07-12T05:02:05.471Z",
    updatedAt: "2025-07-12T05:02:05.471Z",
    createdBy: "user-10",
    updatedBy: "user-10",
  },
];

const initialFormData: globalKeyValue = {
  keyName: "",
  moduleMasterId: "",
  description: "",
  values: [],
};

const GlobalKeyCreate = () => {
  const contentRef = useRef<HTMLDivElement | null>(null);
          const isTabletView = useIsTabletView();
          const [currentStep, setCurrentStep] = useState("globalKeyDetails");
  const { id } = useParams<{ id: string }>();
  const [formData, setFormData] = useState<globalKeyValue>(initialFormData);
  const [values, setValues] = useState<string[]>([]);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [errors, setErrors] = useState<Partial<globalKeyValue>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      const selectedData = dummyData.find((item) => item.id === id);
      if (selectedData) {
        setFormData({
          keyName: selectedData.keyId,
          moduleMasterId: selectedData.id,
          description: `Description for ${selectedData.keyId}`,
          values: selectedData.values,
        });
        setValues([selectedData.values]);
      }
    } else {
      setFormData(initialFormData);
      setValues([]);
    }
  }, [id]);

  const scrollToSection = (stepId: string) => {
      setCurrentStep(stepId);
      const element = document.getElementById(`step-${stepId}`);
      const contentContainer = document.querySelector(`.${styles.verticalFormContent}`);
  
      if (element && contentContainer) {
        // Get the element's position relative to the content container
        const elementOffsetTop = element.offsetTop;
  
        // Scroll to the element with some padding from top
        contentContainer.scrollTo({
          top: elementOffsetTop - 50, // 20px padding from top
          behavior: "smooth",
        });
      }
    };
      // UseEffect to Lock the scroll of the body using lockscroll function
      useEffect(() => {
        lockScroll();
        return () => {
          unlockScroll();
        };
      }, []);
  
  
  
  useKeyboardFocusNavigation({
      currentSectionId: currentStep,
          onSectionChange: scrollToSection,
          contentRef,
          sectionSelector: '.formSectionAnchor',
          enabled: true, 
  })
  
  //  scroll observer
      const { visibleSection } = useScrollObserver({
          contentRef,
          sectionSelector: '.formSectionAnchor',
          rootMargin: "0px 0px -85% 0px",
      });
  
  
  useEffect(() => {
    if (!isTabletView) {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  }, [isTabletView]);
  

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof globalKeyValue]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<globalKeyValue> = {};
    if (!formData.keyName)
      newErrors.keyName = GlobalKeyValidationMessages.KeyName_Required;
    if (!formData.moduleMasterId)
      newErrors.moduleMasterId =
        GlobalKeyValidationMessages.ModuleMasterId_Required;
    if (!formData.description)
      newErrors.description = GlobalKeyValidationMessages.Description_Required;
    if (!formData.values)
      newErrors.values = GlobalKeyValidationMessages.Values_Required;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (editIndex !== null) {
      setValues((prev) => {
        const updated = [...prev];
        updated[editIndex] = formData.values;
        return updated;
      });
      setEditIndex(null);
    } else {
      try {
        let saveGlobalKeyPayload = {
          keyName: formData.keyName,
          moduleMasterId: formData.moduleMasterId,
          description: formData.description,
          values: [formData.values],
        };
        const response = await saveGlobalKey(saveGlobalKeyPayload);
        const res = response.data;
        if (res.rcode === 200) {
          setLoading(false);
        }
      } catch (error) {
        console.log(error);
        setLoading(false);
      }
      console.log("formData", formData);
      setValues((prev) => [...prev, formData.values]);
    }

    setFormData(initialFormData); // Reset all fields after submission
  };

  const handleEdit = (rowData: Record<string, string | number | boolean>) => {
    setFormData((prev) => ({ ...prev, value: rowData.value.toString() }));
    setEditIndex(values.findIndex((val) => val === rowData.value));
  };

  const handleDelete = (rowData: Record<string, string | number | boolean>) => {
    setValues((prev) => prev.filter((val) => val !== rowData.value));
    if (editIndex !== null && values[editIndex] === rowData.value) {
      setFormData((prev) => ({ ...prev, value: "" }));
      setEditIndex(null);
    }
  };

  const tableData = values.map((value) => ({ value }));

  return (
   <div className={styles.pageContainer}>
    <div className={styles.formContainer}>
      {/* Side Menu */}
      <div className={styles.formSidebar}>
        {[
          { id: "globalKeyDetails", title: "Global Key Details" },
        ].map((section) => (
          <div key={section.id}>
            <div
              className={`vertical-sidebar-item ${
                isTabletView
                  ? section.id === currentStep
                    ? "active"
                    : ""
                  : section.id === (visibleSection || currentStep)
                  ? "active"
                  : ""
              }`}
              onClick={() => scrollToSection(section.id)}
            >
              {section.title}
            </div>
          </div>
        ))}
      </div>

      {/* Form Content */}
      <div
        ref={contentRef}
        className={`${styles.formContent} ${styles.hideScrollbar}`}
      >
        <form onSubmit={handleSubmit}>
          {/* Global Key Details Section */}
          <div id="step-globalKeyDetails" className="formSectionAnchor">
            <div className={styles.formSectionWrapper}>
              <h3>Global Key Details</h3>
              <div className={styles.gridFormSection}>
                <Input
                   label={STRINGS.GLOBAL_KEY_CREATE_FORM_STRINGS.KEY_NAME.LABEL}
              name="keyName"
                placeholder={STRINGS.GLOBAL_KEY_CREATE_FORM_STRINGS.KEY_NAME.PLACEHOLDER}
                  value={formData.keyName}
                  onChange={handleInputChange}
                  required
                  errorMessage={errors.keyName}
                  autoFocus={true}
                />
                <Input
                   label={STRINGS.GLOBAL_KEY_CREATE_FORM_STRINGS.MODULE_MASTER_ID.LABEL}
              name="moduleMasterId"
                placeholder={STRINGS.GLOBAL_KEY_CREATE_FORM_STRINGS.MODULE_MASTER_ID.PLACEHOLDER}
                  value={formData.moduleMasterId}
                  onChange={handleInputChange}
                  required
                  errorMessage={errors.moduleMasterId}
                />
                <div style={{gridColumn: "span 3"}}>

             
                <TextArea
                   label={STRINGS.GLOBAL_KEY_CREATE_FORM_STRINGS.DESCRIPTION.LABEL}
              name="description"
                placeholder={STRINGS.GLOBAL_KEY_CREATE_FORM_STRINGS.DESCRIPTION.PLACEHOLDER}
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  errorMessage={errors.description}
                />
                   </div>
                <Input
                  label={STRINGS.GLOBAL_KEY_CREATE_FORM_STRINGS.VALUES.LABEL}
              name="values"
                placeholder={STRINGS.GLOBAL_KEY_CREATE_FORM_STRINGS.VALUES.PLACEHOLDER}
                  value={formData.values}
                  onChange={handleInputChange}
                  required
                  errorMessage={errors.values}
                />
              </div>
            </div>
          </div>
<div className={styles.formSectionWrapper}>
          <GlobalKeyTable
            data={tableData}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </div>
          {/* Submit Button */}
          <div className={styles.formNavigation}>
             <Button type="submit" className={styles.submitButton}>
              {editIndex !== null ? STRINGS.UPDATE_VALUE : STRINGS.ADD_VALUE}
              {loading &&
                  <Loader size={20} color="inherit" />
                 }
            </Button>
          </div>
        </form>
        
      </div>
    </div>
  </div>
  );
};

export default GlobalKeyCreate;
