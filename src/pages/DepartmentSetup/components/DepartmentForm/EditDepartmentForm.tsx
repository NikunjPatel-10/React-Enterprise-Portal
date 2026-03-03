import  { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useNodeContext } from '../../../../store/DepartmentNodeContext';
import Button from '../../../../shared/components/Buttons/Button';
import DepartmentSuccessPopup from '../Popups/DepartmentSuccessPopup/DepartmentSuccessPopup';
import styles from './DepartmentForm.module.css';
import SelectInput from '../../../../shared/components/Inputs/SelectInput/SelectInput';
import Input from '../../../../shared/components/Inputs/Input/Input';
import PhoneInput from '../../../../shared/components/Inputs/PhoneInput/PhoneInput';
import TimeRangePicker from '../../../../shared/components/TimeRangePicker/TimeRangePicker';
import TextArea from '../../../../shared/components/Inputs/TextArea/TextArea';
import moment from 'moment';
import axiosInstance, { endpoints } from '../../../../utils/axios.ts';

const EditDepartmentForm = () => {
  const { nodes, updateNode } = useNodeContext();
  const navigate = useNavigate();
  const location = useLocation();
  const nodeData = location.state?.nodeData;
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [hasSubmittedOnce, setHasSubmittedOnce] = useState(false);
  const [parentOptions, setParentOptions] = useState([]);
  const [formData, setFormData] = useState({
    id: nodeData?.id || null,
    departmentTitle: nodeData?.departmentTitle || '',
    departmentCode: nodeData?.departmentCode || '',
    parentDepartment: nodeData?.parentId || '',
    rolesAndResponsibilities: nodeData?.rolesAndResponsibilities || '',
    contactPersonName: nodeData?.contactDetails?.contactPersonName || '',
    emailAddress: nodeData?.contactDetails?.emailAddress || '',
    contactNumber: nodeData?.contactDetails?.contactNumber?.number || '',
    countryCode: nodeData?.contactDetails?.contactNumber?.countryCode || '+91',
    workingTime: nodeData?.workingTime || {
      from: { hour: 10, minute: 0, meridiem: 'AM' },
      to: { hour: 7, minute: 0, meridiem: 'PM' }
    }
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [hasHadValue, setHasHadValue] = useState({});
  const [currentStep, setCurrentStep] = useState('departmentDetails');

  useEffect(() => {
    const options = nodes
      .filter(node => node.data && node.data.type === 'department' && node.data.departmentTitle && node.id !== nodeData?.id)
      .map(node => ({
        value: node.id,
        label: node.data.departmentTitle
      }));
    setParentOptions(options);
  }, [nodes, nodeData]);

  const validateField = (field, value) => {
    switch (field) {
      case 'departmentTitle':
        if (!value?.trim()) return 'Department title is required';
        if (value.length < 2) return 'Department title must be at least 2 characters';
        if (value.length > 100) return 'Department title must be under 100 characters';
        return undefined;
      case 'departmentCode':
        if (!value?.trim()) return 'Department code is required';
        if (value.length < 3) return 'Department code must be at least 3 characters';
        if (value.length > 10) return 'Department code must be under 10 characters';
        if (!/^[A-Za-z0-9]+$/.test(value)) return 'Department code can only contain letters and numbers';
        return undefined;
      case 'rolesAndResponsibilities':
        if (!value?.trim()) return 'Roles and responsibilities are required';
        if (value.length > 200) return 'Roles and responsibilities must be under 200 characters';
        return undefined;
      case 'contactPersonName':
        if (!value?.trim()) return 'Contact person name is required';
        if (value.length < 2) return 'Contact person name must be at least 2 characters';
        if (value.length > 100) return 'Contact person name must be under 100 characters';
        return undefined;
      case 'contactNumber':
        if (!value?.trim()) return 'Contact number is required';
        if (!/^\d{10}$/.test(value)) return 'Please enter a valid 10-digit phone number';
        return undefined;
      case 'emailAddress':
        if (!value?.trim()) return 'Email address is required';
        if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value))
          return 'Please enter a valid email address';
        return undefined;
      default:
        return undefined;
    }
  };

  const validateForm = useCallback(() => {
    const newErrors = {
      departmentTitle: validateField('departmentTitle', formData.departmentTitle),
      departmentCode: validateField('departmentCode', formData.departmentCode),
      rolesAndResponsibilities: validateField('rolesAndResponsibilities', formData.rolesAndResponsibilities),
      contactPersonName: validateField('contactPersonName', formData.contactPersonName),
      contactNumber: validateField('contactNumber', formData.contactNumber),
      emailAddress: validateField('emailAddress', formData.emailAddress)
    };
    setErrors(newErrors);
    return Object.values(newErrors).every(error => !error);
  }, [formData]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setTouched(prev => ({ ...prev, [field]: true }));
    if (value && typeof value === 'string' && value.trim() !== '') {
      setHasHadValue(prev => ({ ...prev, [field]: true }));
    }
    if (hasSubmittedOnce) {
      setErrors(prev => ({ ...prev, [field]: validateField(field, value) }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setHasSubmittedOnce(true);
    const isValid = validateForm();
    if (isValid) {
      if (formData.parentDepartment) {
        const parentNode = nodes.find(n => n.id === formData.parentDepartment);
        if (!parentNode || parentNode.data.type !== 'department') {
          return;
        }
      }

      const formattedData = {
        id: formData.id || '',
        title: formData.departmentTitle,
        code: formData.departmentCode,
        parentDepartmentId: formData.parentDepartment || '',
        rolesResponsibilities: formData.rolesAndResponsibilities,
        contactPersonName: formData.contactPersonName,
        contactEmail: formData.emailAddress,
        contactPhone: formData.contactNumber,
        workingFromTime: moment(formData.workingTime.from, 'HH:mm').format('HH:mm:ss'),
        workingToTime: moment(formData.workingTime.to, 'HH:mm').format('HH:mm:ss'),
      };

      try {
        const response = await axiosInstance.post(
          endpoints.departmentAndDesignationSetup.saveUpdateDepartment,
          formattedData,
          { screenName: 'edit-department' }
        );
        const res = response.data;
        if (res.rcode === 200) {
          updateNode(nodeData.id, {
            departmentTitle: formData.departmentTitle,
            departmentCode: formData.departmentCode,
            reportingTo: formData.parentDepartment || '',
            contactDetails: {
              contactPersonName: formData.contactPersonName,
              emailAddress: formData.emailAddress,
              contactNumber: {
                countryCode: formData.countryCode || '+91',
                number: formData.contactNumber
              }
            },
            workingTime: formData.workingTime,
            rolesAndResponsibilities: formData.rolesAndResponsibilities
          });
          setShowSuccessPopup(true);
          navigate('/department-setup');
        } 
      } catch (error) {
        console.error('Error updating department:', error);
      }
    }
    
  };

  const handleAddDepartment = () => {
    setFormData({
      id: null,
      departmentTitle: '',
      departmentCode: '',
      parentDepartment: '',
      rolesAndResponsibilities: '',
      contactPersonName: '',
      emailAddress: '',
      contactNumber: '',
      countryCode: '+91',
      workingTime: {
        from: { hour: 10, minute: 0, meridiem: 'AM' },
        to: { hour: 7, minute: 0, meridiem: 'PM' }
      }
    });
    setErrors({});
    setTouched({});
    setHasHadValue({});
    setHasSubmittedOnce(false);
    setShowSuccessPopup(false);
  };

  const scrollToSection = (stepId) => {
    setCurrentStep(stepId);
    const element = document.getElementById(`step-${stepId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isCurrentStepValid = () => {
    const requiredFields = currentStep === 'departmentDetails'
      ? ['departmentTitle', 'departmentCode', 'rolesAndResponsibilities']
      : ['contactPersonName', 'contactNumber', 'emailAddress'];
    return requiredFields.every(field => {
      const value = formData[field];
      const error = errors[field];
      return value !== undefined && value !== null && (typeof value !== 'string' || value.trim() !== '') && !error;
    });
  };

  return (
    <div className={styles.departmentFormContainer}>
      <div className={styles.departmentFormSidebar}>
        <div
          className={`${styles.departmentFormSidebarItem} ${currentStep === 'departmentDetails' ? styles.active : ''}`}
          onClick={() => scrollToSection('departmentDetails')}
        >
          Department Details
        </div>
        <span className={styles.departmentFormSidebarDivider}></span>
        <div
          className={`${styles.departmentFormSidebarItem} ${currentStep === 'contactDetails' ? styles.active : ''}`}
          onClick={() => scrollToSection('contactDetails')}
        >
          Contact Details
        </div>
      </div>
      <div className={styles.departmentFormContent}>
        <form onSubmit={handleSubmit}>
          <div id="step-departmentDetails" className={styles.departmentFormSectionAnchor}>
            <div className={`${styles.departmentFormSection} department-details-section`}>
              <h3>Department Details</h3>
              <Input
                label="Department Title"
                value={formData.departmentTitle}
                onChange={(e) => handleChange('departmentTitle', e.target.value)}
                placeholder="e.g., Operations"
                errorMessage={errors.departmentTitle}
                autoFocus={true}
                required
              />
              <Input
                label="Department Code"
                value={formData.departmentCode}
                onChange={(e) => handleChange('departmentCode', e.target.value)}
                placeholder="e.g., 003"
                errorMessage={errors.departmentCode}
                required
              />
              <SelectInput
                label="Parent Department"
                value={formData.parentDepartment}
                onChange={(value) => handleChange('parentDepartment', value)}
                options={parentOptions}
                placeholder="Select parent department"
              />
              <TimeRangePicker
                onChange={(value) => handleChange('workingTime', value)}
                value={formData.workingTime}
              />
              <TextArea
                label="Roles and Responsibilities"
                value={formData.rolesAndResponsibilities}
                onChange={(e) => handleChange('rolesAndResponsibilities', e.target.value)}
                placeholder="Enter roles and responsibilities"
                errorMessage={errors.rolesAndResponsibilities}
                required
              />
            </div>
          </div>
          <div id="step-contactDetails" className={styles.departmentFormSectionAnchor}>
            <div className={`${styles.departmentFormSection} ${styles.contactDetailsSection}`}>
              <h3>Contact Details</h3>
              <Input
                label="Contact Person Name"
                value={formData.contactPersonName}
                onChange={(e) => handleChange('contactPersonName', e.target.value)}
                placeholder="e.g., Arun Kumar"
                errorMessage={errors.contactPersonName}
                required
              />
              <PhoneInput
                label="Contact Number"
                value={formData.contactNumber}
                onChange={(value) => handleChange('contactNumber', value)}
                placeholder="e.g., 9876543210"
                errorMessage={errors.contactNumber}
                required
              />
              <Input
                label="Email Address"
                value={formData.emailAddress}
                onChange={(e) => handleChange('emailAddress', e.target.value)}
                placeholder="e.g., abc.company@gmail.com"
                errorMessage={errors.emailAddress}
                required
                type="email"
              />
            </div>
          </div>
          <div className={styles.departmentFormNavigation}>
            <Button
              type="submit"
              variant="primary"
              disabled={!isCurrentStepValid() || Object.keys(errors).some(key => errors[key])}
            >
              Update Department
            </Button>
          </div>
        </form>
        <DepartmentSuccessPopup
          isActive={showSuccessPopup}
          onClose={() => setShowSuccessPopup(false)}
          onAddDepartment={handleAddDepartment}
        />
      </div>
    </div>
  );
};

export default EditDepartmentForm;