import React, { useState, useMemo, useEffect, useRef } from 'react';
import styles from './SystemUserDetail.module.css';
import { useLocation, useSearchParams } from 'react-router-dom';

import axiosInstance, { endpoints } from "../../utils/axios.ts";
import { useBreadcrumb } from "../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import { TabName } from "../../core/utilities/enums/core.enum.ts";
import { useKeyboardFocusNavigation } from '../../shared/utilities/functions/useKeyboardFocusNavigation';
import { useScrollObserver } from '../../shared/utilities/hooks/useScrollObserver';
import { lockScroll, unlockScroll } from '../../shared/utilities/functions/scrollLock';
import { useIsTabletView } from '../../shared/utilities/hooks/useIsTabletView';
import { useManualScrollDetection } from '../../shared/utilities/hooks/useManualScrollDetection.ts';

const ModuleMenuRolesComponent = ({ data, preSelectedRoleIds = [] }: any) => {
    const [selectedBaseModule, setSelectedBaseModule] = useState(null);
    const [selectedScreen, setSelectedScreen] = useState(null);
    const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
    const [roleMap, setRoleMap] = useState({});
    const [searchInput, setSearchInput] = useState("");

    // 🔹 Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
        }, 1000);
        return () => clearTimeout(timer);
    }, [searchInput]);

    // 🔹 Build / merge roleMap from API data
    useEffect(() => {
        const map = {};
        data?.forEach(group => {
            group.subModules.forEach(subModule => {
                subModule.menus.forEach(menu => {
                    menu.subMenus.forEach(subMenu => {
                        subMenu.roles.forEach(role => {
                            map[role.roleId] = {
                                value: role.roleId,
                                label: role.roleName,
                                screen: subMenu.subMenuName,
                            };
                        });
                    });
                });
            });
        });
        setRoleMap(prev => ({ ...prev, ...map }));
    }, [data]);

    // 🔹 Initialize preSelected roles only once
    useEffect(() => {
        if (preSelectedRoleIds.length > 0) {
            setSelectedRoles(preSelectedRoleIds);
        }
    }, [preSelectedRoleIds]);

    // 🔹 Derived lists
    // Filter modules based on selected roles
    const baseModules = useMemo(
        () => {
            // If no roles are selected, show no modules
            if (selectedRoles.length === 0) return [];

            // Get all modules that contain at least one of the selected roles
            return data?.flatMap(group =>
                group.subModules
                    .filter(subModule => {
                        // Check if this module contains any of the selected roles
                        return subModule.menus.some(menu =>
                            menu.subMenus.some(subMenu =>
                                subMenu.roles.some(role =>
                                    selectedRoles.includes(role.roleId)
                                )
                            )
                        );
                    })
                    .map(subModule => ({
                        value: subModule.subModuleId,
                        label: subModule.subModuleName,
                    }))
            ) || [];
        },
        [data, selectedRoles]
    );

    // Show screens from filtered data based on selected roles and selected base module
    const screensByModule = useMemo(
        () => {
            // If no roles are selected, show no screens
            if (selectedRoles.length === 0) return [];

            return selectedBaseModule
                ? data
                    .flatMap(group =>
                        group.subModules
                            .filter(subModule => subModule.subModuleId === selectedBaseModule)
                            .flatMap(subModule =>
                                subModule.menus.flatMap(menu =>
                                    menu.subMenus
                                        .filter(subMenu =>
                                            // Only include screens that have at least one of the selected roles
                                            subMenu.roles.some(role =>
                                                selectedRoles.includes(role.roleId)
                                            )
                                        )
                                        .map(subMenu => ({
                                            value: subMenu.subMenuId,
                                            label: subMenu.subMenuName,
                                        }))
                                )
                            )
                    )
                    .filter(Boolean) || []
                : data
                    .flatMap(group =>
                        group.subModules
                            .filter(subModule => {
                                // Only include modules that have at least one of the selected roles
                                return subModule.menus.some(menu =>
                                    menu.subMenus.some(subMenu =>
                                        subMenu.roles.some(role =>
                                            selectedRoles.includes(role.roleId)
                                        )
                                    )
                                );
                            })
                            .flatMap(subModule =>
                                subModule.menus.flatMap(menu =>
                                    menu.subMenus
                                        .filter(subMenu =>
                                            // Only include screens that have at least one of the selected roles
                                            subMenu.roles.some(role =>
                                                selectedRoles.includes(role.roleId)
                                            )
                                        )
                                        .map(subMenu => ({
                                            value: subMenu.subMenuId,
                                            label: subMenu.subMenuName,
                                        }))
                                )
                            )
                    )
                    .filter(Boolean) || [];
        },
        [data, selectedBaseModule, selectedRoles]
    );

    // 🔹 Auto-select first module & screen on initial load
    useEffect(() => {
        if (baseModules.length > 0 && !selectedBaseModule) {
            // Select the first module from the filtered list
            setSelectedBaseModule(baseModules[0].value);
        } else if (baseModules.length === 0) {
            // Reset selection if there are no modules
            setSelectedBaseModule(null);
        } else if (selectedBaseModule && !baseModules.some(m => m.value === selectedBaseModule)) {
            // If current selection is no longer in the list, select the first available
            setSelectedBaseModule(baseModules[0].value);
        }
    }, [baseModules, selectedBaseModule, selectedRoles]);

    // 🔹 Auto-select first screen when module changes or available screens change
    useEffect(() => {
        if (screensByModule.length > 0) {
            if (!selectedScreen || !screensByModule.some((s) => s.value === selectedScreen)) {
                // Select the first screen from the filtered list
                setSelectedScreen(screensByModule[0].value);
            }
        } else {
            // Reset selection if there are no screens
            setSelectedScreen(null);
        }
    }, [screensByModule, selectedScreen, selectedBaseModule, selectedRoles]);

    // 🔹 Reset to first module & screen when search is cleared
    useEffect(() => {
        if (searchInput.trim() === "" && baseModules.length > 0) {
            // Select first module from filtered list
            setSelectedBaseModule(baseModules[0].value);

            // The screen will be auto-selected by the other useEffect that watches screensByModule
        }
    }, [searchInput, baseModules]);

    return (
        <div className={styles.roleGroupSection}>
            {/* Selected Chips */}
            <div className={styles.selectedItems}>
                {selectedRoles.map((roleId) => {
                    const role = roleMap[roleId] || { value: roleId, label: "Unknown Role" };
                    return (
                        <div key={role.value} className={styles.selectedItem}>
                            <div className={styles.chipContent} style={{
                                padding: '10px 10px',
                                backgroundColor: '#7859ED',
                                borderRadius: '10px',
                            }}>
                                <span className={styles.roleLabel} style={{ color: "white" }}>{role.label}</span>
                            </div>
                            <button
                                type="button"
                                className={styles.removeButton}
                            >
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};


// TypeScript interfaces for type safety
interface BranchItem {
    branchId: string;
    branchName: string;
}

interface SysUserDetailDto {
    branchList: BranchItem[];
    departmentId: string;
    departmentName?: string;
    designationId: string;
    designationName?: string;
    reportingId?: string;
    reportingName?: string;
    reportingTo?: string;
    accessLevel: string;
    loginStartTime: string;
    loginEndTime: string;
    ipAddress: string | any;
    userStatus: string;
    status?: string;
}

interface FormData {
    userId: string | any;
    fullName: string;
    username: string;
    password: string;
    email: string;
    contactNumber: string;
    enterpriseId: string | null;
    keycloakOrganizationId: string | null;
    loginUserId: string | null;
    userDetailRequired: boolean;
    sysUserDetailDto: SysUserDetailDto;
    defaultRoleName: string;
    roleIdList: number[];
}

const SystemUserDetail = () => {
    const [isApiFailureOpen, setIsApiFailureOpen] = useState(false);
    const [responseData, setResponseData] = useState<any>(null);
    const [searchParams] = useSearchParams();
    const activeTab = searchParams.get("mainTab") || "Dashboard";
    const systemUserId = searchParams.get("systemUserId");
    const { setBreadcrumbs } = useBreadcrumb();
    const tab = searchParams.get("mainTab");
    useEffect(() => {
        setBreadcrumbs([
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            { label: ROUTE_LABELS[ROUTES.SYSTEM_USER_DASHBOARD], link: ROUTES.SYSTEM_USER_DASHBOARD },
            ...(tab === TabName.SYSTEM_USER_LIST
                ? [{ label: TabName.SYSTEM_USER_BREADCRUMB_LIST, link: `${ROUTES.SYSTEM_USER_DASHBOARD}?mainTab=${TabName.SYSTEM_USER_LIST}` }]
                : []),
            { label: ROUTE_LABELS[ROUTES.SYSTEM_USER_DETAILS], active: true },
        ]);
    }, [tab, setBreadcrumbs]);
    useEffect(() => {
        gerSystemUserGetByIdApi();
    }, []);

    const gerSystemUserGetByIdApi = async () => {
        try {
            const response: any = await axiosInstance.post(endpoints.dashboardSystemUser.dashboardSystemUserGetById, {
                systemUserId: systemUserId ?? ''
            });
            const res = response.data;
            if (res.rcode === 200) {
                const userData = res.rdata;
                // Update formData with API response data
                setFormData({
                    userId: userData.id || '',
                    username: userData.username || '-',
                    password: '',  // Don't set password from API for security reasons
                    email: userData.email || '-',
                    contactNumber: userData.mobileNumber || '-',
                    enterpriseId: userData.enterpriseId || null,
                    keycloakOrganizationId: userData.keycloakOrganizationId || null,
                    loginUserId: userData.loginUserId || null,
                    userDetailRequired: true,
                    sysUserDetailDto: {
                        branchList: userData.branchList?.map(branch => ({
                            branchId: typeof branch === 'object' ? branch.branchId : branch,
                            branchName: typeof branch === 'object' ? branch.branchName : ''
                        })) || [],
                        departmentId: userData.departmentId || '',
                        departmentName: userData.departmentName || '-',
                        designationId: userData.designationId || '',
                        designationName: userData.designationName || '-',
                        reportingId: userData.reportingId || '',
                        reportingName: userData.reportingName || '-',
                        reportingTo: userData.reportingTo || '',
                        accessLevel: userData.accessLevel || '',
                        loginStartTime: userData.loginStartTime || '',
                        loginEndTime: userData.loginEndTime || '',
                        ipAddress: userData.ipAddress || '-',
                        userStatus: userData.activeStatus || '-',
                        status: userData.status || '-',
                    },
                    defaultRoleName: userData.defaultRoleName || '-',
                    roleIdList: userData.userRoles?.map(role => typeof role === 'object' ? role.roleId : parseInt(role)) || [],
                    fullName: userData.displayName || '-',
                });
            }
        } catch (error) {
            console.log(error);
        }
    }
    // Default empty form data
    const defaultFormData: FormData = {
        userId: '-',
        username: '',
        password: '',
        email: '-',
        contactNumber: '-',
        enterpriseId: null,
        keycloakOrganizationId: null,
        loginUserId: null,
        userDetailRequired: true,
        sysUserDetailDto: {
            branchList: [],
            departmentId: '',
            departmentName: '-',
            designationId: '',
            designationName: '-',
            reportingId: '',
            reportingName: '-',
            reportingTo: '-',
            accessLevel: '-',
            loginStartTime: '-',
            loginEndTime: '-',
            ipAddress: '',
            userStatus: 'ACTIVE',
            status: 'ACTIVE',
        },
        defaultRoleName: 'USER',
        roleIdList: [],
        fullName: '-',
    };


    // Initialize formData with defaultFormData
    const [formData, setFormData] = useState<FormData>(defaultFormData);
    const [errors, setErrors] = useState<Partial<Record<keyof FormData | keyof SysUserDetailDto | 'loginEndTime' | 'workingTime', string>>>({});
    const [currentStep, setCurrentStep] = useState<any>('Primary Information');
    const [roleData, setRoleData] = useState<any[]>([]);
    const contentRef = useRef<HTMLDivElement | null>(null);
    const isTabletView = useIsTabletView();
    const { isManuallyClicked, setIsManuallyClicked, setProgrammaticScroll } =
        useManualScrollDetection({
            contentRef,
        });
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);


    const scrollToSection = (stepId: string) => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        setIsManuallyClicked(true);
        setProgrammaticScroll(true);
        setCurrentStep(stepId);
        const element = document.getElementById(`step-${stepId}`);
        const contentContainer = document.querySelector(
            `.${styles.formContent}`
        );
        if (element && contentContainer) {
            // Get the element's position relative to the content container
            const elementOffsetTop = element.offsetTop;

            // Scroll to the element with some padding from top
            contentContainer.scrollTo({
                top: elementOffsetTop - 200, // 20px padding from top
                behavior: "smooth",
            });
            timeoutRef.current = setTimeout(() => {
                setProgrammaticScroll(false);
            }, 1000);
        }
    };


    useKeyboardFocusNavigation({
        currentSectionId: currentStep,
        onSectionChange: scrollToSection,
        contentRef,
        sectionSelector: '.formSectionAnchor',
        enabled: true,
    })

    const { visibleSection } = useScrollObserver({
        contentRef,
        sectionSelector: '.formSectionAnchor',
        rootMargin: "0px 0px -70% 0px",
    });



    const getMenuRoles = async (search: string = "") => {
        try {
            const response = await axiosInstance.get(
                `${endpoints.systemRoleGroup.moduleMenuRole}?searchParam=${search}`
            );
            const res = response.data;
            if (res.rcode === 200) {
                setRoleData(res.rdata);
            }
            if (res.rcode !== 200) {
                setResponseData(res)
                setIsApiFailureOpen(true);
            }
        } catch (error) {
            console.log(error);
        }
    };


    useEffect(() => {
        getMenuRoles();
    }, []);

    // UseEffect to Lock the scroll of the body using lockscroll function
    useEffect(() => {
        lockScroll();
        return () => {
            unlockScroll();
        };
    }, []);

    // useEffect to scroll the form to app when screen size becomes greater than 1024 px to avoid overflow hidden
    useEffect(() => {
        if (!isTabletView) {
            window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
        }
    }, [isTabletView]);

    const steps = [
        { id: 'primaryInfo', title: 'Primary Information' },
        { id: 'rolesResponsibility', title: 'Roles & Responsibility' },
        { id: 'roleAssignments', title: 'Access Control' },
    ];



    return (

        <div className={styles.appContainer}>
            <div className={styles.pageContainer}>

                <div className={styles.formContainer}>
                    <div className={styles.formSidebar}>
                        {steps.map((section, index) => (
                            <React.Fragment key={section.id}>
                                <div
                                    className={`vertical-sidebar-item
                                        ${isTabletView && section.id === currentStep ? "active" : ""}
                                        ${!isTabletView &&
                                            isManuallyClicked &&
                                            section.id === currentStep
                                            ? "active"
                                            : ""
                                        }
                                        ${!isTabletView &&
                                            !isManuallyClicked &&
                                            section.id === visibleSection
                                            ? "active"
                                            : ""
                                        }
                                      `}
                                    onClick={() => scrollToSection(section.id)}
                                >
                                    {section.title}
                                </div>
                                <span className={styles.profileEditVerticalDivider}></span>
                            </React.Fragment>
                        ))}
                    </div>
                    <div ref={contentRef} className={`${styles.formContent} ${styles.hideScrollbar}`}>
                        {/* Primary Information Section */}
                        <div id="step-primaryInfo" className="formSectionAnchor">
                            <div className={styles.formSectionWrapper}>
                                <div className={styles.sectionHeader}>
                                    <h3>Primary Information</h3>
                                </div>
                                <div className="primary-info-section"
                                    style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                    <div style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(2, 1fr)',
                                        gap: '24px',
                                        alignItems: 'stretch',
                                        padding: '8px'
                                    }}>
                                        <div style={{
                                            gridColumn: 'span 1',
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '8px'
                                        }}>
                                            <label className="text-input-label">
                                                Full Name
                                            </label>
                                            <div
                                                className={styles.profileDetailsField}>{formData.fullName ?? '-'}</div>
                                        </div>
                                        <div style={{
                                            gridColumn: 'span 1',
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '8px'
                                        }}>
                                            <label className="text-input-label">
                                                Email Address
                                            </label>
                                            <div
                                                className={styles.profileDetailsField}>{formData.email ?? '-'}</div>
                                        </div>
                                        <div style={{
                                            gridColumn: 'span 1',
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '8px'
                                        }}>
                                            <label className="text-input-label">
                                                Contact Number
                                            </label>
                                            <div
                                                className={styles.profileDetailsField}>{formData.contactNumber ?? '-'}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Roles & Responsibility Section */}
                        <div id="step-rolesResponsibility" className="formSectionAnchor">

                            <div className={styles.formSectionWrapper}>
                                <div className={styles.sectionHeader}>
                                    <h3>Roles & Responsibility</h3>
                                </div>
                                <div className="roles-responsibility-section"
                                    style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                    <div style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(2, 1fr)',
                                        gap: '24px',
                                        alignItems: 'stretch',
                                    }}>
                                        <div style={{
                                            gridColumn: 'span 1',
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '8px'
                                        }}>
                                            <label className="text-input-label">
                                                Branch
                                            </label>
                                            <div className={styles.profileDetailsField}>
                                                {formData.sysUserDetailDto.branchList?.map(branch => branch.branchName).join(', ')}
                                            </div>
                                        </div>
                                        <div style={{
                                            gridColumn: 'span 1',
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '8px'
                                        }}>
                                            <label className="text-input-label">
                                                Department
                                            </label>
                                            <div
                                                className={styles.profileDetailsField}>{formData.sysUserDetailDto.departmentName ?? '-'}</div>
                                        </div>
                                        <div style={{
                                            gridColumn: 'span 1',
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '8px'
                                        }}>
                                            <label className="text-input-label">
                                                Designation
                                            </label>
                                            <div
                                                className={styles.profileDetailsField}>{formData.sysUserDetailDto.designationName ?? '-'}</div>
                                        </div>
                                        <div style={{
                                            gridColumn: 'span 1',
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '8px'
                                        }}>
                                            <label className="text-input-label">
                                                Reporting to
                                            </label>
                                            <div
                                                className={styles.profileDetailsField}>{formData.sysUserDetailDto.reportingName ?? '-'}</div>
                                        </div>
                                        <div style={{
                                            gridColumn: 'span 1',
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '8px'
                                        }}>
                                            <label className="text-input-label">
                                                Access Level
                                            </label>
                                            <div
                                                className={styles.profileDetailsField}>{formData.sysUserDetailDto.accessLevel ?? '-'}</div>
                                        </div>
                                        <div style={{
                                            gridColumn: 'span 1',
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column'
                                        }}>
                                            <label className="text-input-label">
                                                Working Time
                                            </label>
                                            <div
                                                className={styles.profileDetailsField}>{`${formData.sysUserDetailDto.loginStartTime} - ${formData.sysUserDetailDto.loginEndTime}`}</div>
                                        </div>
                                        <div style={{
                                            gridColumn: 'span 1',
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column'
                                        }}>
                                            <label className="text-input-label">
                                                IP Address for Login
                                            </label>
                                            <div
                                                className={styles.profileDetailsField}>{formData.sysUserDetailDto.ipAddress ?? '-'}</div>
                                        </div>
                                        <div style={{
                                            gridColumn: 'span 1',
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column'
                                        }}>
                                            <label className="text-input-label">
                                                Status
                                            </label>
                                            <div
                                                className={styles.profileDetailsField}>{formData.sysUserDetailDto.status ?? '-'}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Access Control Section */}
                        <div id="step-roleAssignments" className="formSectionAnchor">
                            <div className={styles.formSectionWrapper}>
                                <div className={styles.sectionHeader}>
                                    <h3>Access Control</h3>
                                </div>



                                <ModuleMenuRolesComponent
                                    data={roleData}
                                    preSelectedRoleIds={formData.roleIdList}
                                />
                                {errors.roleIdList &&
                                    <span className={styles.fieldError}>{errors.roleIdList}</span>}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>

    );
};

export default SystemUserDetail;