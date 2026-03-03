import { useState, useMemo, useEffect, useRef } from "react";
import Input from "../../../shared/components/Inputs/Input/Input.tsx";
import styles from "./CreateRoleGroup.module.css";
import Button from "../../../shared/components/Buttons/Button.tsx";
import TextArea from "../../../shared/components/Inputs/TextArea/TextArea.tsx";
import { saveRoleGroup } from "../utilities/services/role-group.service.ts";
import { RoleGroupValidationMessages } from "../utilities/constants/constants.ts";
import axiosInstance, { endpoints } from "../../../utils/axios.ts";
import { lockScroll, unlockScroll } from "../../../shared/utilities/functions/scrollLock.ts";
import { useKeyboardFocusNavigation } from "../../../shared/utilities/functions/useKeyboardFocusNavigation.ts";
import { useScrollObserver } from "../../../shared/utilities/hooks/useScrollObserver.ts";
import { useIsTabletView } from "../../../shared/utilities/hooks/useIsTabletView.ts";
import RoleGroupComponent from "./components/RoleGroupComponent/RoleGroupComponent.tsx";
import { STRINGS } from "../../../core/utilities/constants/strings.tsx";
import { SuccessMessagePopup } from "../../../shared/components/Popups/Popups.ts";
import { useManualScrollDetection } from "../../../shared/utilities/hooks/useManualScrollDetection.ts";
import { useBreadcrumb } from "../../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { ROUTES } from "../../../core/utilities/constants/routes.tsx";
import { useSearchParams } from "react-router-dom";
import { getAllRoleGroups } from "../../../shared/utilities/services/shared.service.ts";
import { deepEqual } from "../../../shared/utilities/functions/deepEqual.ts";
import { useUnsavedChanges } from "../../../shared/utilities/hooks/useUnsavedChanges.tsx";

const formSections = [
  { id: "groupDetails", title: "Role Group Details" },
  { id: "roleAssignments", title: "Assign Roles" },
];

const CreateRoleGroup = () => {
  const [formData, setFormData] = useState({
    groupId: null,
    groupName: "",
    groupCode: "",
    description: "",
    roleIds: [],
  });
   const initialFormDataLoaded = useRef<any>({
    groupId: null,
    groupName: "",
    groupCode: "",
    description: "",
    roleIds: [],
  });
  const [errors, setErrors] = useState({});
  const [currentStep, setCurrentStep] = useState("groupDetails");
  const [isPopupActive, setIsPopupActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [roleData, setRoleData] = useState([]);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [loadingButton, setLoadingButton] = useState(false);
  const [roleGroupData, setRoleGroupData] = useState<any>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [searchParams] = useSearchParams();
  const groupId: any = searchParams.get("groupId");
  const { setBreadcrumbs } = useBreadcrumb();
  const [shouldScrollToError, setShouldScrollToError] = useState(false);

  // Set breadcrumbs
  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      { label: ROUTE_LABELS[ROUTES.ROLES_SETUP], link: ROUTES.ROLES_SETUP },
      {
        label: groupId
          ? ROUTE_LABELS[ROUTES.UPDATE_ROLEGROUP]
          : ROUTE_LABELS[ROUTES.CREATE_ROLEGROUP],
        link: groupId ? `${ROUTES.UPDATE_ROLEGROUP}?groupId=${groupId}` : ROUTES.CREATE_ROLEGROUP,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs, groupId]);

  const isTabletView = useIsTabletView();
  const { isManuallyClicked, setIsManuallyClicked, setProgrammaticScroll } = useManualScrollDetection({
    contentRef,
  });
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scrollToSection = (stepId: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsManuallyClicked(true);
    setProgrammaticScroll(true);
    setCurrentStep(stepId);
    const element = document.getElementById(`step-${stepId}`);
    const contentContainer = document.querySelector(`.${styles.verticalFormContent}`);

    if (element && contentContainer) {
      const elementOffsetTop = element.offsetTop;
      contentContainer.scrollTo({
        top: elementOffsetTop - 50,
        behavior: "smooth",
      });
      timeoutRef.current = setTimeout(() => setProgrammaticScroll(false), 1000);
    }
  };

  useEffect(() => {
    if (shouldScrollToError) {
      const errorSpans = document.querySelectorAll(".text-input-error");
      const firstErrorSpan = Array.from(errorSpans).find(
        (el) => el.textContent?.trim()
      );
      if (firstErrorSpan) {
        const nearestFormAnchor = firstErrorSpan.closest(".formSectionAnchor");
        const nearestFormAnchorId = nearestFormAnchor?.id;
        if (nearestFormAnchorId) {
          scrollToSection(nearestFormAnchorId.slice(5));
        }
      }
      setShouldScrollToError(false);
    }
  }, [shouldScrollToError]);

  useEffect(() => {
    lockScroll();
    return () => unlockScroll();
  }, []);

  useKeyboardFocusNavigation({
    currentSectionId: currentStep,
    onSectionChange: scrollToSection,
    contentRef,
    sectionSelector: '.formSectionAnchor',
    enabled: true,
  });

  const { visibleSection } = useScrollObserver({
    contentRef,
    sectionSelector: '.formSectionAnchor',
    rootMargin: "0px 0px -70% 0px",
  });

  useEffect(() => {
    if (!isTabletView) {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  }, [isTabletView]);

  // Fetch role group details (Edit Mode)
  useEffect(() => {
    if (!groupId) return;

    const getAllGroups = async () => {
      const payload = {
        searchText: "",
        groupId: Number(groupId),
        fieldType: 'GROUP',
        fieldId: Number(groupId),
        level: 4,
      };

      try {
        const response = await getAllRoleGroups(payload);
        const res = response.data;

        if (res.rcode === 200 && res.rdata?.length > 0) {
          const group = res.rdata[0];

          // Extract roleIds from menuDtoList
          const assignedRoleIds = group.menuDtoList
            .flatMap((menu: any) =>
              menu.subMenus.flatMap((subMenu: any) =>
                subMenu.roles.map((role: any) => role.roleId)
              )
            );
          setRoleGroupData({
            ...group,
            roleIds: [...new Set(assignedRoleIds)],
            description: group.description || "", // fallback
          });
        }
      } catch (error) {
        console.error("Error fetching role group:", error);
      }
    };

    getAllGroups();
  }, [groupId]);

  // Prefill form when roleGroupData is ready
  useEffect(() => {
    if (roleGroupData) {

         const populatedData = {
      groupId: roleGroupData.groupId || null,
      groupName: roleGroupData.groupName || "",
      groupCode: roleGroupData.groupCode || "",
      description: roleGroupData.description || "",
      roleIds: roleGroupData.roleIds || [],
    }

    setFormData(populatedData);
    initialFormDataLoaded.current = populatedData

      // Load all roles to show in UI
      fetchMenuRoles("");
      scrollToSection(formSections[0].id);
    }
  }, [roleGroupData]);

  // Fetch menu roles (with search)
  const fetchMenuRoles = async (search: string) => {
    try {
      setLoading(true);
      setIsSearching(true);
      const response = await axiosInstance.get(
        `${endpoints.systemRoleGroup.moduleMenuRole}?searchParam=${search}`
      );
      const res = response.data;

      if (res.rcode === 200 && res.rdata) {
        setRoleData(res.rdata);
      }
    } catch (error) {
      console.error("Error fetching menu roles:", error);
    } finally {
      setLoading(false);
      setIsSearching(false);
    }
  };

  const handleSearch = (query: string) => {
    fetchMenuRoles(query);
  };

  const validateField = (field: string, value: any) => {
    switch (field) {
      case "groupName":
        return !value || value.trim() === ""
          ? RoleGroupValidationMessages.GroupName_Required
          : value.length < 2
            ? RoleGroupValidationMessages.GroupName_MinLength
            : value.length > 100
              ? RoleGroupValidationMessages.GroupName_MaxLength
              : (!/^[a-zA-Z0-9.,\-\s]+$/.test(value)) ?
                RoleGroupValidationMessages.GroupName_Invalid
                : undefined;
      case "groupCode":
        return !value || value.trim() === ""
          ? RoleGroupValidationMessages.GroupCode_Required
          : value.length < 3
            ? RoleGroupValidationMessages.GroupCode_MinLength
            : value.length > 10
              ? RoleGroupValidationMessages.GroupCode_MaxLength
              : (!/^[a-zA-Z0-9.,_\-\s]+$/.test(value)) ?
                RoleGroupValidationMessages.GroupCode_Invalid
                : undefined;
      case "description":
        return !value || value.trim() === ""
          ? RoleGroupValidationMessages.Description_Required
            :(/["]/.test(value)) ?
            RoleGroupValidationMessages.Description_Invalid
          : value.length > 200
            ? RoleGroupValidationMessages.Description_MaxLength

            : undefined;
      case "roleIds":
        return value.length === 0
          ? RoleGroupValidationMessages.RoleIds_Required
          : undefined;
      default:
        return undefined;
    }
  };

  const isFormValid = useMemo(() => {
    const newErrors = {
      groupName: validateField("groupName", formData.groupName),
      groupCode: validateField("groupCode", formData.groupCode),
      description: validateField("description", formData.description),
      roleIds: formData.roleIds.length === 0 ? "At least one role must be selected" : undefined,
    };
    return !newErrors.groupName && !newErrors.groupCode && !newErrors.description && !newErrors.roleIds;
  }, [formData.groupName, formData.groupCode, formData.description, formData.roleIds]);

      // Check if form has changed
    const hasFormChanged = useMemo(() => {
    if (!initialFormDataLoaded.current) return false;
    const initial = initialFormDataLoaded.current;
    const current = formData;
    if (deepEqual(initial, current)) return false; //deepEqual function to check if objects are equal
    return true;
  }, [formData]);
  
  // Check if form has unsaved changes and show popup
   const { UnsavedChangesPopup } = useUnsavedChanges({
    hasUnsavedChanges: hasFormChanged,isFormSubmitted :  hasSubmitted
  });

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (hasSubmitted) {
      setErrors((prev) => ({
        ...prev,
        [name]: validateField(name, value),
      }));
    }
  };

  const handleRoleChange = (updateRoleIds: number[]) => {
    setFormData((prev: any) => ({
      ...prev,
      roleIds: updateRoleIds,
    }));

    if (hasSubmitted) {
      setErrors((prev) => ({
        ...prev,
        roleIds: updateRoleIds.length === 0 ? "At least one role must be selected" : undefined,
      }));
    }
  };

  const clearFields = () => {
    setFormData({
      groupId: null,
      groupName: "",
      groupCode: "",
      description: "",
      roleIds: [],
    });
    setErrors({});
 
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    
  
    const newErrors = {
      groupName: validateField("groupName", formData.groupName),
      groupCode: validateField("groupCode", formData.groupCode),
      description: validateField("description", formData.description),
      roleIds: formData.roleIds.length === 0 ? "At least one role must be selected." : undefined,
    };
  
    setErrors(newErrors);
  
    const hasErrors = Object.values(newErrors).some(Boolean);
  
    if (hasErrors) {
      setShouldScrollToError(true);
      return;
    }
    setHasSubmitted(true);

    setLoadingButton(true);
    const submitData = {
      groupId: formData.groupId,
      groupName: formData.groupName,
      groupCode: formData.groupCode,
      description: formData.description,
      roleIds: formData.roleIds,
    };

    try {
      const response = await saveRoleGroup(submitData);
      const res = response.data;
      if (res.rcode === 200) {
        setIsPopupActive(true);
      }
    } catch (error) {
      console.error("Submit error:", error);
    } finally {
      setLoadingButton(false);
    }
  };

  const handleAddNewRoleGroup = () => {
    setFormData({
      groupId: null,
      groupName: "",
      groupCode: "",
      description: "",
      roleIds: [],
    });
    setErrors({});
    setIsPopupActive(false);
    window.location.reload();
  };

  const handleClosePopup = () => {
    setIsPopupActive(false);
  };

  return (
    <div className={styles.appContainer}>
      <div className={styles.pageContainer}>
        <div className={styles.verticalFormContainer}>
          <div className={`${styles.verticalSidebar}`}>
            {formSections.map((section) => (
              <div
                key={section.id}
                className={`vertical-sidebar-item
                  ${isTabletView && section.id === currentStep ? "active" : ""}
                  ${!isTabletView && isManuallyClicked && section.id === currentStep ? "active" : ""}
                  ${!isTabletView && !isManuallyClicked && section.id === visibleSection ? "active" : ""}
                `}
                onClick={() => scrollToSection(section.id)}
              >
                {section.title}
              </div>
            ))}
          </div>

          <div ref={contentRef} className={`${styles.verticalFormContent} ${styles.hideScrollbar}`} id="FormContainer">
            <form onSubmit={handleSubmit}>
              <div id="step-groupDetails" className="formSectionAnchor">
                <div className={`${styles.roleGroupSection} group-details-section`} style={{ display: "flex", flexDirection: "column" }}>
                  <div className={styles.sectionHeader}>
                    <h3>Role Group Details</h3>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "16px" }}>
                    <div style={{ gridColumn: "span 1", height: "100%", display: "flex", flexDirection: "column" }}>
                      <Input
                        label="Role Group Name"
                        name="groupName"
                        value={formData.groupName}
                        onChange={handleChange}
                        errorMessage={errors.groupName}
                        placeholder="e.g., HR Group"
                        required
                        autoFocus={true}
                        toolTipText={[
                          'Enter a group code',
                          'Must be between 2 and 50 characters',
                          'Can include letters, numbers, commas, spaces, full stop and hyphens only',
                          'Example: HR-Group',
                        ]}
                      />
                    </div>
                    <div style={{ gridColumn: "span 1", height: "100%", display: "flex", flexDirection: "column" }}>
                      <Input
                        label="Role Group ID"
                        name="groupCode"
                        value={formData.groupCode}
                        onChange={handleChange}
                        errorMessage={errors.groupCode}
                        placeholder="e.g., HR001"
                        required
                        toolTipText={[
                          "Enter a group code",
                          "Must be between 3 and 50 characters",
                          "Can include letters, numbers, spaces, commas, periods, underscores, and hyphens.",
                          "Example: HR001",
                        ]}
                      />
                    </div>
                    <div style={{ gridColumn: "span 2", height: "100%", display: "flex", flexDirection: "column" }}>
                      <TextArea
                        label="Roles Description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        errorMessage={errors.description}
                        placeholder="e.g., Human Resources Group"
                        toolTipText={[
                          'Do not include double quotes (") in the description',
                        ]}
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div id="step-roleAssignments" className="formSectionAnchor">
                <div className={`${styles.roleGroupSection} role-assignments-section`}>
                  <div className={styles.sectionHeader}>
                    <h3>Assign Roles</h3>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "16px" }}>
                    <div style={{ gridColumn: "span 1", height: "100%", display: "flex", flexDirection: "column" }}>
                      <RoleGroupComponent
                        data={roleData}
                        onRoleChange={handleRoleChange}
                        onSearch={handleSearch}
                        isSearching={isSearching}
                        initialSelectedRoles={formData.roleIds}
                      />
                      {errors.roleIds && <span className={styles.fieldError}>{errors.roleIds}</span>}
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.formNavigation}>
              <Button
                type="button"
                variant="tertiary"
                tabIndex={-1}
                onClick={(e) => {
                  e.preventDefault();
                  window.location.reload();
                }}
              >
                {STRINGS.RESET_FIELDS}
              </Button>
                <Button type="button" variant="secondary" onClick={clearFields}>
                  {STRINGS.CLEAR_FIELD}
                </Button>
                <Button type="submit" variant="primary" disabled={loadingButton}>
                  {loadingButton ? "Saving..." : STRINGS.SAVE_ROLE_GROUP}
                </Button>
              </div>
            </form>

            <SuccessMessagePopup
              isActive={isPopupActive}
              onClose={handleClosePopup}
              title={STRINGS.NEW_ROLE_GROUP_ADDED}
              message={STRINGS.NEW_ROLE_GROUP_ADDED_DESC}
              primaryLabel={STRINGS.ADD_ROLE_GROUP_USER}
              secondaryLabel={STRINGS.VIEW_ROLE_GROUP_DETAILS}
              onPrimaryAction={handleAddNewRoleGroup}
              name={formData.groupName}
              onSecondaryAction={() => (window.location.href = "/roles-setup")}
            />
          </div>
        </div>
      </div>
      {UnsavedChangesPopup}
    </div>
  );
};

export default CreateRoleGroup;