import React, { useEffect, useRef, useState } from 'react';
import Input from '../../../shared/components/Inputs/Input/Input.tsx';
import styles from './CreateRole.module.css';
import Button from '../../../shared/components/Buttons/Button.tsx';
import SearchableMultiSelectInput from '../../../shared/components/Inputs/SearchableMultiSelectInput/SearchableMultiSelectInput.tsx';
import TextArea from '../../../shared/components/Inputs/TextArea/TextArea.tsx';
import SelectInput from '../../../shared/components/Inputs/SelectInput/SelectInput.tsx';
import { CloseCircle } from '../../../shared/utilities/assets/shared.assets.ts';
import { RoleValidationMessages } from '../utilities/constants/constants.ts';
import { lockScroll, unlockScroll } from '../../../shared/utilities/functions/scrollLock.ts';
import { useIsTabletView } from '../../../shared/utilities/hooks/useIsTabletView.ts';
import { useScrollObserver } from '../../../shared/utilities/hooks/useScrollObserver.ts';
import { useKeyboardFocusNavigation } from '../../../shared/utilities/functions/useKeyboardFocusNavigation.ts';
import { SuccessMessagePopup } from '../../../shared/components/Popups/Popups.ts';
import { STRINGS } from '../../../core/utilities/constants/strings.tsx';
import { useManualScrollDetection } from '../../../shared/utilities/hooks/useManualScrollDetection.ts';
import {useBreadcrumb} from "../../../store/breadcrumbContext.tsx";
import {ROUTE_LABELS} from "../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {ROUTES} from "../../../core/utilities/constants/routes.tsx";

const RoleGroupComponent = ({ baseModules, screens, roles, onRoleChange }) => {

  const [selectedBaseModule, setSelectedBaseModule] = useState<string | null>(null);
  const [selectedScreen, setSelectedScreen] = useState<string | null>(null);
  const [selectedRoles, setSelectedRoles] = useState<Array<{ value: string; label: string; screen: string }>>([]);
  const [roleToModule, setRoleToModule] = useState<{ [key: string]: string }>({});

  const filteredScreens = selectedBaseModule
    ? screens.filter((screen: { moduleId: string }) => screen.moduleId === selectedBaseModule)
    : [];

  const handleModuleChange = (moduleId: string) => {
    setSelectedBaseModule(moduleId);
    setSelectedScreen(null);
    onRoleChange([]);
  };

  const handleScreenChange = (screenId: string) => {
    setSelectedScreen(screenId);
    onRoleChange([]);
  };

  const handleSearchRoleChange = (selectedRoleIds: string[]) => {
    const newRoles = roles
      .filter((r: { value: string }) => selectedRoleIds.includes(r.value))
      .map((r: { value: string; label: string; screenId: string }) => ({
        ...r,
        screen: screens.find((s: { screenId: string }) => s.screenId === r.screenId)?.label || 'Unknown Screen',
      }));
    setSelectedRoles(newRoles);
    const newRoleToModule: { [key: string]: string } = {};
    newRoles.forEach((r) => {
      newRoleToModule[r.value] = r.screen;
    });
    setRoleToModule(newRoleToModule);
    onRoleChange(newRoles.map((r) => r.value));
  };

  const handleRemoveRole = (roleId: string) => {
    const updatedRoles = selectedRoles.filter((r) => r.value !== roleId);
    setSelectedRoles(updatedRoles);
    const newRoleToModule = { ...roleToModule };
    delete newRoleToModule[roleId];
    setRoleToModule(newRoleToModule);
    onRoleChange(updatedRoles.map((r) => r.value));
  };

  return (
    <div className={styles.createRoleSection}>
      <div className={styles.selectContainer}>
        <SelectInput
          label="Base Module"
          options={baseModules}
          value={selectedBaseModule}
          onChange={handleModuleChange}
          placeholder="Select a base module"
         
        />
        <SelectInput
          label="Screen"
          options={filteredScreens}
          value={selectedScreen}
          onChange={handleScreenChange}
          placeholder="Select a screen"
          disabled={!selectedBaseModule}
      
        />
      </div>
      <div className={styles.searchContainer}>
        <SearchableMultiSelectInput
          options={roles.map((r: { value: string; label: string }) => ({ value: r.value, label: r.label }))}
          value={selectedRoles.map((r) => r.value)}
          onChange={handleSearchRoleChange}
          placeholder="Search and add roles"
          showSelectedAsDisabled={true}
  
        />
        <div className={styles.selectedItems}>
          {selectedRoles.map((role) => (
            <div key={role.value} className={styles.selectedItem}>
              <div className={styles.chipContent}>
                <span className={styles.roleLabel}>{role.label}</span>
                <span className={styles.moduleLabel}>{roleToModule[role.value] || 'Unknown Screen'}</span>
              </div>
              <button type="button" className={styles.removeButton} onClick={() => handleRemoveRole(role.value)}>
                <img src={CloseCircle} alt="Remove" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const CreateRole = () => {
    const contentRef = useRef<HTMLDivElement | null>(null);
  const isTabletView = useIsTabletView();
       const { isManuallyClicked, setIsManuallyClicked, setProgrammaticScroll } = useManualScrollDetection({
          contentRef,
        });
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
   const formSections = [
    { id: "groupDetails", title: "Role Details" },
    { id: "roleAssignments", title: "Access Control" },
  ];
  const baseModules = [
    { value: '1', label: 'Entry Setup' },
    { value: '2', label: 'Inventory' },
    { value: '3', label: 'Finance' },
  ];

  const screens = [
    { screenId: '1', label: 'Customer setup', moduleId: '1' },
    { screenId: '2', label: 'Sales', moduleId: '1' },
    { screenId: '3', label: 'Stock Management', moduleId: '2' },
    { screenId: '4', label: 'Accounting', moduleId: '3' },
  ];

  const roles = [
    { value: '1', label: 'ORG_ADMIN_ROLE', screenId: '1', subMenuId: '1', subMenuName: 'Vendors' },
    { value: '2', label: 'CLAPCLE_DEFAULT_ROLE', screenId: '2', subMenuId: '3', subMenuName: 'General sale' },
    { value: '3', label: 'INVENTORY_MANAGER_ROLE', screenId: '3', subMenuId: '4', subMenuName: 'Products' },
    { value: '4', label: 'FINANCE_ROLE', screenId: '4', subMenuId: '5', subMenuName: 'Invoices' },
  ];

  const [formData, setFormData] = useState({
    groupName: '',
    groupCode: '',
    description: '',
    roleIds: [] as string[],
  });
  const [errors, setErrors] = useState<{ [key: string]: string | undefined }>({});
  const [hasSubmittedOnce, setHasSubmittedOnce] = useState(false);
  const [currentStep, setCurrentStep] = useState('groupDetails');
  const [isPopupActive, setIsPopupActive] = useState(false);


     const scrollToSection = (stepId: string) => {
        if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
         setIsManuallyClicked(true);
     setProgrammaticScroll(true);
    setCurrentStep(stepId);
    setCurrentStep(stepId);
    const element = document.getElementById(`step-${stepId}`);
    const contentContainer = document.querySelector(`.${styles.formContent}`);

    if (element && contentContainer) {
      // Get the element's position relative to the content container
      const elementOffsetTop = element.offsetTop;

      // Scroll to the element with some padding from top
      contentContainer.scrollTo({
        top: elementOffsetTop - 200, // 20px padding from top
        behavior: "smooth",
      });
    }
  };

  const { setBreadcrumbs } = useBreadcrumb(); // Add breadcrumb hook

  // Set breadcrumbs on component mount
  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.ROLES_SETUP] , // Fallback label if not defined
        link: ROUTES.ROLES_SETUP ,
      },{
        label: ROUTE_LABELS[ROUTES.CREATE_ROLE] , // Fallback label if not defined
        link: ROUTES.CREATE_ROLE ,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);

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
        rootMargin: "-200px 0px -52% 0px",
    });


useEffect(() => {
  if (!isTabletView) {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }
}, [isTabletView]);

  const validateField = (field: string, value: any): string | undefined => {
    switch (field) {
      case 'groupName':
        if (!value?.trim()) return RoleValidationMessages.GroupName_Required;
        if (value.length < 2) return RoleValidationMessages.GroupName_MinLength;
        if (value.length > 100) return RoleValidationMessages.GroupName_MaxLength;
        return undefined;
      case 'groupCode':
        if (!value?.trim()) return RoleValidationMessages.GroupCode_Required;
        if (value.length < 3) return RoleValidationMessages.GroupCode_MinLength;
        if (value.length > 10) return RoleValidationMessages.GroupCode_MaxLength;
        return undefined;
      case 'description':
        if (!value?.trim()) return RoleValidationMessages.Description_Required;
        if (value.length > 200) return RoleValidationMessages.Description_MaxLength;
        return undefined;
      case 'roleIds':
        if (value.length === 0) return RoleValidationMessages.RoleIds_Required;
        return undefined;
      default:
        return undefined;
    }
  };

  const validateForm = () => {
    const newErrors = {
      groupName: validateField('groupName', formData.groupName),
      groupCode: validateField('groupCode', formData.groupCode),
      description: validateField('description', formData.description),
      roleIds: formData.roleIds.length === 0 ? 'At least one role must be selected' : undefined,
    };
    setErrors(newErrors);
    return Object.values(newErrors).every((e) => !e);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (hasSubmittedOnce) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
  };

  const handleRoleChange = (updatedRoleIds: string[]) => {
    setFormData((prev) => ({ ...prev, roleIds: updatedRoleIds }));
    if (hasSubmittedOnce) {
      setErrors((prev) => ({
        ...prev,
        roleIds: updatedRoleIds.length === 0 ? 'At least one role must be selected' : undefined,
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSubmittedOnce(true);
    if (!validateForm()) {
      return;
    }

    const selectedRoles = roles.filter((role) => formData.roleIds.includes(role.value));
    const screenIds = [...new Set(selectedRoles.map((role) => role.screenId))];
    const menuDtoList = screenIds.map((screenId) => {
      const screen = screens.find((s) => s.screenId === screenId);
      const screenRoles = selectedRoles.filter((role) => role.screenId === screenId);
      const subMenus = screenRoles.reduce((acc: any[], role) => {
        const subMenu = acc.find((sm) => sm.subMenuId === role.subMenuId);
        if (subMenu) {
          subMenu.roles.push({ roleId: role.value, roleName: role.label });
        } else {
          acc.push({
            subMenuId: role.subMenuId,
            subMenuName: role.subMenuName,
            roles: [{ roleId: role.value, roleName: role.label }],
          });
        }
        return acc;
      }, []);

      return {
        menuId: screen?.screenId,
        menuName: screen?.label,
        subMenus,
      };
    });

    const submitData = {
      groupName: formData.groupName,
      groupCode: formData.groupCode,
      menuDtoList,
    };

    try {
      console.log('submitData', submitData);
      setIsPopupActive(true);
    } catch (error) {
      console.error('Error saving role:', error);
    }
  };

  const handleAddNewRoleGroup = () => {
    setFormData({
      groupName: '',
      groupCode: '',
      description: '',
      roleIds: [],
    });
    setErrors({});
    setHasSubmittedOnce(false);
    setIsPopupActive(false);
  };

  const handleClosePopup = () => {
    setIsPopupActive(false);
  };



  return (
    <div className={styles.appContainer}>

  
   <div className={styles.pageContainer}>
 
      <div className={styles.formContainer}>
        <div className={styles.formSidebar}>
          {formSections.map((section) => (
            <div key={section.id}>
              <div
               className={`vertical-sidebar-item
                  ${isTabletView && section.id === currentStep ? "active" : ""}
                  ${!isTabletView && isManuallyClicked && section.id === currentStep ? "active" : ""}
                  ${!isTabletView && !isManuallyClicked && section.id === visibleSection ? "active" : ""}
                `}
                onClick={() => scrollToSection(section.id)}
              >
                {section.title}
              </div>
               { formSections.length - 1 > formSections.indexOf(section)  && <span className="vertical-form-divider"></span>}
            </div>
          ))}
        </div>

        <div    ref={contentRef} className={`${styles.formContent} ${styles.hideScrollbar}`}>
          <form onSubmit={handleSubmit}>
            <div id="step-groupDetails" className="formSectionAnchor">
              <div className={styles.formSectionWrapper}>
                <h3>Role Details</h3>
                <div className={styles.gridFormSection}>
                  <Input
                    label="Role Name"
                    name="groupName"
                    value={formData.groupName}
                    onChange={handleChange}
                    errorMessage={errors.groupName}
                    placeholder="e.g., HR"
                    required={true}
                    autoFocus={true}
                  />
                  <Input
                    label="Role ID"
                    name="groupCode"
                    value={formData.groupCode}
                    onChange={handleChange}
                    errorMessage={errors.groupCode}
                    placeholder="e.g., HR001"
                    required={true}
                  />
                  <div style={{ gridColumn: "span 2" }}>
                    <TextArea
                      label="Roles Description"
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      errorMessage={errors.description}
                      placeholder="e.g., Human Resources"
                      required={true}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div id="step-roleAssignments"  className="formSectionAnchor">
              <div className={styles.formSectionWrapper}>
                <h3>Access Control</h3>
                <RoleGroupComponent
                  baseModules={baseModules}
                  screens={screens}
                  roles={roles}
                  onRoleChange={handleRoleChange}
                />
                {errors.roleIds && (
                  <span className={styles.error}>{errors.roleIds}</span>
                )}
              </div>
            </div>

            <div className={styles.formNavigation}>
              <Button type="submit" variant="primary">
                Save Role
              </Button>
            </div>
          </form>
          <SuccessMessagePopup
            isActive={isPopupActive}
            onClose={handleClosePopup}
            title={STRINGS.NEW_ROLE_ADDED}
            message={STRINGS.NEW_ROLE_ADDED_DESC}
            primaryLabel={STRINGS.ADD_ROLE_USER}
            secondaryLabel={STRINGS.VIEW_ROLE_DETAILS}
            onPrimaryAction={handleAddNewRoleGroup}
            onSecondaryAction={() => (window.location.href = "/roles-setup")}
          />
        </div>
      </div>
    </div>
      </div>
  );
};

export default CreateRole;