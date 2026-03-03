import React, { useState, useCallback, useEffect } from 'react';
import styles from './ApproverPopup.module.css';
import SearchableMultiSelectInput from '../../../Inputs/SearchableMultiSelectInput/SearchableMultiSelectInput';
import {  ArrowRightColored, CloseCircle, Plus, } from '../../../../utilities/assets/shared.assets';
import Button from '../../../Buttons/Button';

interface Option {
  label: string;
  value: string;
}

interface SearchableMultiSelectProps {
  options: Option[];
  value: string[];
  onChange: (value: string[]) => void;
  label?: string;
  placeholder?: string;
  errorMessage?: string;
  required?: boolean;
  disabled?: boolean;
  showSelectedAsDisabled?: boolean;
  allSelectedValues?: string[];
}

interface ApproverFormProps {
  nodeId: string;
  onSubmit: (nodeId: string, values: { individuals: Option[], designations: Option[] }) => Promise<void>;
  onClose: () => void;
}

const departments: Option[] = [
  { label: 'Sales', value: 'sales' },
  { label: 'Human Resources (HR)', value: 'hr' },
  { label: 'Design / Creative', value: 'design' },
  { label: 'Information Technology (IT) / Engineering', value: 'it' },
  { label: 'Customer Support / Service', value: 'support' },
];

const designationsByDepartment: { [key: string]: Option[] } = {
  sales: [
    { label: 'Sales Executive', value: 'sales_executive' },
    { label: 'Sales Manager', value: 'sales_manager' },
  ],
  hr: [
    { label: 'HR Executive', value: 'hr_executive' },
    { label: 'HR Manager', value: 'hr_manager' },
    { label: 'Talent Acquisition Specialist', value: 'talent_acquisition_specialist' },
    { label: 'Learning and Development Manager', value: 'learning_development_manager' },
  ],
  design: [
    { label: 'Graphic Designer', value: 'graphic_designer' },
    { label: 'Creative Director', value: 'creative_director' },
  ],
  it: [
    { label: 'Software Engineer', value: 'software_engineer' },
    { label: 'IT Manager', value: 'it_manager' },
  ],
  support: [
    { label: 'Support Specialist', value: 'support_specialist' },
    { label: 'Service Manager', value: 'service_manager' },
  ],
};

const individuals: Option[] = [
  { label: 'Arun Kumar', value: 'arun_kumar' },
  { label: 'Akhin Varghese', value: 'akhin_varghese' },
];

// Flatten all designations for searchable input
const allDesignations: Option[] = Object.values(designationsByDepartment).flat();

// Create a reverse lookup for designation to department
const designationToDepartment: { [key: string]: string } = {};
Object.entries(designationsByDepartment).forEach(([deptValue, designations]) => {
  designations.forEach(designation => {
    designationToDepartment[designation.value] = departments.find(dept => dept.value === deptValue)?.label || '';
  });
});

const ApproverForm: React.FC<ApproverFormProps> = ({ nodeId, onSubmit, onClose }) => {
  const [selectedIndividuals, setSelectedIndividuals] = useState<Option[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('');
  const [selectedDesignations, setSelectedDesignations] = useState<Option[]>([]);
  const formRef = React.useRef<HTMLFormElement>(null);

  const handleIndividualChange = useCallback((values: string[]) => {
    console.log('Selected individuals:', values);
    const newIndividuals = individuals.filter(opt => values.includes(opt.value));
    setSelectedIndividuals(newIndividuals);
  }, []);

  const handleDesignationChange = useCallback((values: string[]) => {
    console.log('Selected designations via search:', values);
    const newDesignations = allDesignations.filter(opt => values.includes(opt.value));
    setSelectedDesignations(newDesignations);
  }, []);

  const handleAddDesignation = useCallback((designation: Option) => {
    if (!selectedDesignations.some(opt => opt.value === designation.value)) {
      setSelectedDesignations(prev => [...prev, designation]);
    }
  }, [selectedDesignations]);

  const handleRemoveDesignation = useCallback((value: string) => {
    setSelectedDesignations(prev => prev.filter(opt => opt.value !== value));
  }, []);

  const handleRemoveIndividual = useCallback((value: string) => {
    setSelectedIndividuals(prev => prev.filter(opt => opt.value !== value));
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(nodeId, {
      individuals: selectedIndividuals,
      designations: selectedDesignations,
    });
    onClose();
  }, [nodeId, selectedIndividuals, selectedDesignations, onSubmit, onClose]);

  useEffect(() => {
formRef.current?.focus();
  }
  , []);  

  return (
    <form ref={formRef} tabIndex={0}  className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.header}>
        <h2 className={styles.title}>Approver</h2>
        <button type="button" className={styles.closeButton} onClick={onClose}>
          ✕
        </button>
      </div>

      <div className={styles.section}>
        <label className={styles.label}>Individual</label>
        <div className={styles.searchContainer} onClick={(e) => e.stopPropagation()}>
          <SearchableMultiSelectInput
            options={individuals}
            value={selectedIndividuals.map(ind => ind.value)}
            onChange={handleIndividualChange}
            placeholder="Search and add"
            showSelectedAsDisabled={true}
          />
        </div>
        <div className={styles.selectedItems}>
          {selectedIndividuals.map(individual => (
            <div key={individual.value} className={styles.selectedItem}>
              <span>{individual.label}</span>
              <button
                type="button"
                className={styles.removeButton}
                onClick={() => handleRemoveIndividual(individual.value)}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.section}>
        <label className={styles.label}>Search designations</label>
        <div className={styles.searchContainer} onClick={(e) => e.stopPropagation()}>
          <SearchableMultiSelectInput
            options={allDesignations}
            value={selectedDesignations.map(designation => designation.value)}
            onChange={handleDesignationChange}
            placeholder="Search and add designations"
            showSelectedAsDisabled={true}
          />
        </div>
        <div className={styles.selectedItems}>
          {selectedDesignations.map(designation => (
            <div key={designation.value} className={styles.selectedItem}>
              <div className={styles.chipContent}>
                <span className={styles.designationLabel}>{designation.label}</span>
                <span className={styles.departmentLabel}>
                  {designationToDepartment[designation.value] || 'Unknown Department'}
                </span>
              </div>
              <button
                type="button"
                className={styles.removeButton}
                onClick={() => handleRemoveDesignation(designation.value)}
              >
                <img src={CloseCircle} alt="Remove"/>
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.columns}>
        <div className={styles.column}>
          <h3 className={styles.columnTitle}>Departments</h3>
          <ul className={styles.list}>
            {departments.map(dept => (
              <li
                key={dept.value}
                className={`${styles.listItem} ${selectedDepartment === dept.value ? styles.selected : ''}`}
                onClick={() => setSelectedDepartment(dept.value)}
              >
                {dept.label}
                <img src={ArrowRightColored}/>
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.column}>
          <h3 className={styles.columnTitle}>Designations</h3>
          <ul className={styles.list}>
            {selectedDepartment && designationsByDepartment[selectedDepartment]?.map(designation => (
              <li key={designation.value} className={styles.listItem}>
                <span>{designation.label}</span>
                {selectedDesignations.some(opt => opt.value === designation.value) ? (
                  <button
                    type="button"
                    className={styles.removeButton}
                    onClick={() => handleRemoveDesignation(designation.value)}
                  >
                    <img src={CloseCircle} alt="Remove"/>
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles.addButton}
                    onClick={() => handleAddDesignation(designation)}
                  >
                    <img src={Plus}/>
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={styles.footer}>
        <Button variant='secondary' type="button"  onClick={onClose}>
          Cancel
        </Button>
  <Button type="submit" >
          Save
        </Button>
      </div>
    </form>
  );
};

export default ApproverForm;