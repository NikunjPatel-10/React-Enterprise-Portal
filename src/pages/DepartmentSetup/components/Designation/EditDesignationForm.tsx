import React, { useState, useEffect, useCallback } from 'react';
import { useNodeContext } from '../../../../store/DepartmentNodeContext';
import Button from '../../../../shared/components/Buttons/Button';
import DesignationSuccessPopup from '../../../../shared/components/Popups/DesignationSuccessPopup/DesignationSuccessPopup';
import styles from './EditDesignationForm.module.css';
import SelectInput from '../../../../shared/components/Inputs/SelectInput/SelectInput';
import Input from '../../../../shared/components/Inputs/Input/Input';
import TimeRangePicker from '../../../../shared/components/TimeRangePicker/TimeRangePicker';
import TextArea from '../../../../shared/components/Inputs/TextArea/TextArea';
import { DesignationFormData, DesignationPayload } from '../../utilities/model/departmentAndDesignation.model';
import { saveUpdateDesignation } from '../../utilities/services/departmentSetup.service';
import Loader from '../../../../shared/components/Loader/Loader';
import { useLocation, useNavigate } from 'react-router-dom';
import moment from 'moment';
import { getAllDepartmentAndDesignation, getSystemUser } from '../../../../shared/utilities/services/shared.service';

const EditDesignationForm: React.FC = () => {
  const location = useLocation();
  const nodeData = location.state?.nodeData;
  const { nodes, updateNode } = useNodeContext();
  const navigate = useNavigate();

  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [parentDepartmentOptions, setParentDepartmentOptions] = useState<{ value: string; label: string }[]>([]);
  const [parentDesignationOptions, setParentDesignationOptions] = useState<{ value: string; label: string }[]>([]);
  const [reportingData, setReportingData] = useState<{ value: string; label: string }[]>([]);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [currentStep, setCurrentStep] = useState('basicInfo');

  const [formData, setFormData] = useState<DesignationFormData>({
    designationName: nodeData?.designationName || '',
    designationCode: nodeData?.designationCode || '',
    parentDepartment: nodeData?.parentId || '',
    parentDesignation: nodeData?.parentDesignationId || '',
    reportingTo: nodeData?.reportingTo || '',
    hrSalaryCode: nodeData?.hrSalaryCode || '',
    rolesAndResponsibilities: nodeData?.rolesAndResponsibilities || '',
    workingTime: nodeData
      ? {
          from: { hour: nodeData.workingTime.from.hour, minute: nodeData.workingTime.from.minute, meridiem: nodeData.workingTime.from.meridiem || 'AM' },
          to: { hour: nodeData.workingTime.to.hour, minute: nodeData.workingTime.to.minute, meridiem: nodeData.workingTime.to.meridiem || 'PM' },
        }
      : {
          from: { hour: 10, minute: 0, meridiem: 'AM' },
          to: { hour: 7, minute: 0, meridiem: 'PM' },
        },
  });

  const [errors, setErrors] = useState<Partial<Record<keyof DesignationFormData, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof DesignationFormData, boolean>>>({});
  const [hasHadValue, setHasHadValue] = useState<Partial<Record<keyof DesignationFormData, boolean>>>({});

  useEffect(() => {
    const getReportingToData = async () => {
      try {
        const systemUserPayload = {
          searchText: '',
          page: 1,
          size: 30,
        };
        const response = await getSystemUser(systemUserPayload);
        const res = response.data;
        if (res.rcode === 200 && res.rdata) {
          const responseData = res.rdata.map((item: any) => ({
            label: item.name,
            value: item.userId,
          }));
          setReportingData(responseData);
        } 
      } catch (error) {
        console.error('Error fetching reporting data:', error);
      }
    };
    getReportingToData();
  }, []);

  useEffect(() => {
    const getAllDepartmentAndDesignationApi = async () => {
      try {
        const response = await getAllDepartmentAndDesignation();
        const res = response.data;
        if (res.rcode === 200) {
          const departmentOptions = res.rdata.departmentList
            .filter((node: any) => node.id !== nodeData?.id)
            .map((node: any) => ({
              value: node.id,
              label: node.title || '',
            }));
          const designationOptions = res.rdata.designationList
            .filter((node: any) => node.id !== nodeData?.id && (!formData.parentDepartment || node.parentDepartmentId === formData.parentDepartment))
            .map((node: any) => ({
              value: node.id,
              label: node.name || '',
            }));
          setParentDepartmentOptions(departmentOptions);
          setParentDesignationOptions(designationOptions);
        } else {
          console.error('API returned error code:', res.rcode);
        }
      } catch (error) {
        console.error('Error fetching department and designation data:', error);
      }
    };
    getAllDepartmentAndDesignationApi();
  }, [formData.parentDepartment, nodeData?.id]);

  useEffect(() => {
    const departmentOptions = nodes
      .filter((node) => node.data?.type === 'department' && node.data.departmentTitle && node.id !== nodeData?.id)
      .map((node) => ({
        value: node.id,
        label: node.data.departmentTitle || '',
      }));
    setParentDepartmentOptions(departmentOptions);

    const designationOptions = nodes
      .filter((node) => 
        node.data?.type === 'designation' && 
        node.data.designationName && 
        node.id !== nodeData?.id &&
        (!formData.parentDepartment || node.data.parentId === formData.parentDepartment)
      )
      .map((node) => ({
        value: node.id,
        label: node.data.designationName || '',
      }));
    setParentDesignationOptions(designationOptions);
  }, [formData.parentDepartment, nodes, nodeData?.id]);

  const validateField = (fieldId: keyof DesignationFormData, value: any): string | undefined => {
    const validationRules: Partial<Record<keyof DesignationFormData, { required: boolean; minLength?: number; maxLength?: number }>> = {
      designationName: { required: true, minLength: 2, maxLength: 50 },
      designationCode: { required: true, minLength: 2, maxLength: 20 },
      parentDepartment: { required: true },
      parentDesignation: { required: false },
      reportingTo: { required: false },
      hrSalaryCode: { required: false },
      workingTime: { required: true },
      rolesAndResponsibilities: { required: false, maxLength: 500 },
    };

    const rules = validationRules[fieldId];
    if (!rules) return undefined;

    if (rules.required && (!value || (typeof value === 'string' && value.trim() === ''))) {
      return `${fieldId.charAt(0).toUpperCase() + fieldId.slice(1).replace(/([A-Z])/g, ' $1').trim()} is required`;
    }

    if (typeof value === 'string' && value.trim() !== '') {
      if (rules.minLength && value.length < rules.minLength) {
        return `${fieldId.charAt(0).toUpperCase() + fieldId.slice(1).replace(/([A-Z])/g, ' $1').trim()} must be at least ${rules.minLength} characters`;
      }
      if (rules.maxLength && value.length > rules.maxLength) {
        return `${fieldId.charAt(0).toUpperCase() + fieldId.slice(1).replace(/([A-Z])/g, ' $1').trim()} must be less than ${rules.maxLength} characters`;
      }
    }

    return undefined;
  };

  const validateForm = useCallback(() => {
    const newErrors: Partial<Record<keyof DesignationFormData, string>> = {};
    Object.entries(formData).forEach(([key, value]) => {
      const fieldKey = key as keyof DesignationFormData;
      const error = validateField(fieldKey, value);
      if (error) {
        newErrors[fieldKey] = error;
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleChange = (field: keyof DesignationFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setTouched((prev) => ({ ...prev, [field]: true }));
    if (value && (typeof value === 'string' && value.trim() !== '') || typeof value !== 'string') {
      setHasHadValue((prev) => ({ ...prev, [field]: true }));
    }

    if (field === 'parentDepartment' && formData.parentDesignation) {
      setFormData((prev) => ({ ...prev, parentDesignation: '' }));
    }

    if (hasSubmitted) {
      const error = validateField(field, value);
      setErrors((prev) => ({ ...prev, [field]: error }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHasSubmitted(true);

    const isValid = validateForm();
    if (isValid) {
      const parentId = formData.parentDesignation || formData.parentDepartment || '';
      if (parentId) {
        const parentNode = nodes.find((n: any) => n.id === parentId);
        if (!parentNode) {
          return;
        }
      }

      const formattedData: DesignationPayload = {
        id: nodeData?.id || null,
        name: formData.designationName,
        code: formData.designationCode,
        parentDepartmentId: formData.parentDepartment,
        parentDesignationId: formData.parentDesignation,
        reportingId: formData.reportingTo,
        salaryCode: formData.hrSalaryCode,
        rolesResponsibilities: formData.rolesAndResponsibilities,
        workingFromTime: moment(`${formData.workingTime.from.hour}:${formData.workingTime.from.minute} ${formData.workingTime.from.meridiem}`, 'h:mm A').format('HH:mm:ss'),
        workingToTime: moment(`${formData.workingTime.to.hour}:${formData.workingTime.to.minute} ${formData.workingTime.to.meridiem}`, 'h:mm A').format('HH:mm:ss'),
      };

      try {
        setLoading(true);
        const response = await saveUpdateDesignation(formattedData);
        const res = response.data;
        if (res.rcode === 200) {
          updateNode(nodeData.id, {
            designationName: formData.designationName,
            designationCode: formData.designationCode,
            parentId,
            reportingTo: formData.reportingTo,
            hrSalaryCode: formData.hrSalaryCode,
            rolesAndResponsibilities: formData.rolesAndResponsibilities,
            workingTime: formData.workingTime,
          });
          setShowSuccessPopup(true);
          navigate('/department-setup');
        }
      } catch (error) {
        console.error('Error updating designation:', error);
      } finally {
        setLoading(false);
      }
    } 
  };

  const handleAddDesignation = () => {
    setFormData({
      designationName: '',
      designationCode: '',
      parentDepartment: '',
      parentDesignation: '',
      reportingTo: '',
      hrSalaryCode: '',
      rolesAndResponsibilities: '',
      workingTime: { from: { hour: 10, minute: 0, meridiem: 'AM' }, to: { hour: 7, minute: 0, meridiem: 'PM' } },
    });
    setErrors({});
    setTouched({});
    setHasHadValue({});
    setHasSubmitted(false);
    setShowSuccessPopup(false);
  };

  const scrollToSection = (stepId: string) => {
    setCurrentStep(stepId);
    const element = document.getElementById(`step-${stepId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isCurrentStepValid = () => {
    const stepRequiredFields: Record<string, (keyof DesignationFormData)[]> = {
      basicInfo: ['designationName', 'designationCode', 'parentDepartment'],
      workDetails: ['workingTime'],
      responsibilities: [],
    };

    const requiredFields = stepRequiredFields[currentStep] || [];
    return requiredFields.every((field) => {
      const value = formData[field];
      const error = errors[field];
      return value !== undefined && value !== null && (typeof value !== 'string' || value.trim() !== '') && !error;
    });
  };

  const steps = [
    { id: 'basicInfo', title: 'Basic Information' },
    { id: 'workDetails', title: 'Work Details' },
    { id: 'responsibilities', title: 'Roles & Responsibilities' },
  ];

  const handleFocus = (fieldId: keyof DesignationFormData) => {
    setTouched((prev) => ({ ...prev, [fieldId]: true }));
    validateForm();
  };

  return (
    <div className={styles.editDesignationFormContainer}>
      <div className={styles.editDesignationFormSidebar}>
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            <div
              className={`${styles.editDesignationFormSidebarItem} ${step.id === currentStep ? styles.active : ''}`}
              onClick={() => scrollToSection(step.id)}
            >
              {step.title}
            </div>
            {index < steps.length - 1 && <span className={styles.editDesignationFormSidebarDivider}></span>}
          </React.Fragment>
        ))}
      </div>

      <div className={styles.editDesignationFormContent}>
        <form onSubmit={handleSubmit}>
          <div id="step-basicInfo" className={styles.editDesignationFormSectionAnchor}>
            <div className={styles.editDesignationFormSection}>
              <div className={styles.sectionHeader}>
                <h3>Basic Information</h3>
              </div>
              <div className={styles.fieldsContainer}>
                <div className={styles.fieldRow}>
                  <div className={styles.fieldColumn}>
                    <Input
                      label="Designation Name"
                      value={formData.designationName || ''}
                      onChange={(e) => handleChange('designationName', e.target.value)}
                      onFocus={() => handleFocus('designationName')}
                      required={true}
                      errorMessage={
                        (hasSubmitted || (touched.designationName && hasHadValue.designationName))
                          ? errors.designationName
                          : undefined
                      }
                      placeholder="Enter designation name"
                      autoFocus={true}
                    />
                  </div>
                  <div className={styles.fieldColumn}>
                    <Input
                      label="Designation Code"
                      value={formData.designationCode || ''}
                      onChange={(e) => handleChange('designationCode', e.target.value)}
                      onFocus={() => handleFocus('designationCode')}
                      required={true}
                      errorMessage={
                        (hasSubmitted || (touched.designationCode && hasHadValue.designationCode))
                          ? errors.designationCode
                          : undefined
                      }
                      placeholder="Enter designation code"
                    />
                  </div>
                </div>
                <div className={styles.fieldRow}>
                  <div className={styles.fieldColumn}>
                    <SelectInput
                      label="Parent Department"
                      value={formData.parentDepartment || ''}
                      onChange={(value) => handleChange('parentDepartment', value)}
                      required={true}
                      options={parentDepartmentOptions}
                      placeholder="Select parent department"
                      errorMessage={
                        (hasSubmitted || (touched.parentDepartment && hasHadValue.parentDepartment))
                          ? errors.parentDepartment
                          : undefined
                      }
                    />
                  </div>
                  <div className={styles.fieldColumn}>
                    <SelectInput
                      label="Parent Designation"
                      value={formData.parentDesignation || ''}
                      onChange={(value) => handleChange('parentDesignation', value)}
                      required={false}
                      options={parentDesignationOptions}
                      placeholder="Select parent designation"
                    />
                  </div>
                </div>
                <div className={styles.fieldRow}>
                  <div className={styles.fieldColumn}>
                    <SelectInput
                      label="Reporting To"
                      value={formData.reportingTo || ''}
                      onChange={(value) => handleChange('reportingTo', value)}
                      required={false}
                      options={reportingData}
                      placeholder="Select reporting designation"
                    />
                  </div>
                  <div className={styles.fieldColumn}>
                    <Input
                      label="HR Salary Code"
                      value={formData.hrSalaryCode || ''}
                      onChange={(e) => handleChange('hrSalaryCode', e.target.value)}
                      onFocus={() => handleFocus('hrSalaryCode')}
                      required={false}
                      errorMessage={
                        (hasSubmitted || (touched.hrSalaryCode && hasHadValue.hrSalaryCode))
                          ? errors.hrSalaryCode
                          : undefined
                      }
                      placeholder="Enter HR salary code"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div id="step-workDetails" className={styles.editDesignationFormSectionAnchor}>
            <div className={styles.editDesignationFormSection}>
              <div className={styles.sectionHeader}>
                <h3>Work Details</h3>
              </div>
              <div className={styles.fieldsContainer}>
                <div className={styles.fieldRowSingle}>
                  <div className={styles.fieldColumn}>
                    <label className={styles.editDesignationFormFieldLabel}>Working Hours</label>
                    <TimeRangePicker
                      onChange={(value: any) => handleChange('workingTime', value)}
                      value={formData.workingTime}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div id="step-responsibilities" className={styles.editDesignationFormSectionAnchor}>
            <div className={styles.editDesignationFormSection}>
              <div className={styles.sectionHeader}>
                <h3>Roles & Responsibilities</h3>
              </div>
              <div className={styles.fieldsContainer}>
                <div className={styles.fieldRowSingle}>
                  <div className={styles.fieldColumn}>
                    <TextArea
                      label="Roles and Responsibilities"
                      value={formData.rolesAndResponsibilities || ''}
                      onChange={(e) => handleChange('rolesAndResponsibilities', e.target.value)}
                      onFocus={() => handleFocus('rolesAndResponsibilities')}
                      required={false}
                      errorMessage={
                        (hasSubmitted || (touched.rolesAndResponsibilities && hasHadValue.rolesAndResponsibilities))
                          ? errors.rolesAndResponsibilities
                          : undefined
                      }
                      rows={4}
                      placeholder="Enter roles and responsibilities"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.editDesignationFormNavigation}>
            <Button type="submit" variant="primary" disabled={loading || !isCurrentStepValid()}>
              {loading ? (
                <div className={styles.loaderContainer}>
                  <Loader size={24} color="inherit" />
                </div>
              ) : (
                'Update Designation'
              )}
            </Button>
          </div>
        </form>
        <DesignationSuccessPopup
          isActive={showSuccessPopup}
          onClose={() => setShowSuccessPopup(false)}
          onAddDesignation={handleAddDesignation}
        />
      </div>
    </div>
  );
};

export default EditDesignationForm;