import { useEffect, useMemo, useState } from "react";
import styles from "./RoleGroupComponent.module.css";
import Input from "../../../../../shared/components/Inputs/Input/Input";
import { ArrowRightColored, CloseCircle, Plus } from "../../../../../shared/utilities/assets/shared.assets";
import { ROLE_GROUP_STRINGS } from "../../../utilities/constants/strings";

const RoleGroupComponent = ({
  data,
  onRoleChange,
  onSearch,
  isSearching,
  initialSelectedRoles
}: any) => {
  const [selectedBaseModule, setSelectedBaseModule] = useState(null);
  const [selectedScreen, setSelectedScreen] = useState(null);
  const [selectedRoles, setSelectedRoles] = useState<number[]>(() => {
    return Array.isArray(initialSelectedRoles) ? initialSelectedRoles : [];
  });
  // const [selectedRoles, setSelectedRoles] = useState([]);
  const [roleMap, setRoleMap] = useState({});
  const [searchInput, setSearchInput] = useState("");


// keep in sync when prop changes
useEffect(() => {
  if (Array.isArray(initialSelectedRoles)) {
    setSelectedRoles(initialSelectedRoles);
  }
}, [initialSelectedRoles]);

  useEffect(() => {
    if (Object.keys(roleMap).length && selectedRoles.length) {
      onRoleChange(selectedRoles);
    }
  }, [roleMap, selectedRoles, onRoleChange]);

  // 🔹 Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(searchInput);
    }, 1000);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // 🔹 Reset to first module & screen when search is cleared
  useEffect(() => {
    if (searchInput.trim() === "" && data?.length > 0) {
      const firstModule = data[0]?.subModules?.[0];
      if (firstModule) {
        setSelectedBaseModule(firstModule.subModuleId);
        const firstScreen = firstModule?.menus?.[0]?.subMenus?.[0];
        if (firstScreen) {
          setSelectedScreen(firstScreen.subMenuId);
        }
      }
    }
  }, [searchInput, data]);

  // 🔹 Build / merge roleMap from API data
  useEffect(() => {
    const map = {};
    data?.forEach((group) => {
      group.subModules.forEach((subModule) => {
        subModule.menus.forEach((menu) => {
          menu.subMenus.forEach((subMenu) => {
            subMenu.roles.forEach((role) => {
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
    setRoleMap((prev) => ({ ...prev, ...map }));
  }, [data]);

  // 🔹 Derived lists
  const baseModules = useMemo(
    () =>
      data?.flatMap((group) =>
        group.subModules.map((subModule) => ({
          value: subModule.subModuleId,
          label: subModule.subModuleName,
        }))
      ) || [],
    [data]
  );

  const screensByModule = useMemo(
    () =>
      selectedBaseModule
        ? data
            .flatMap((group) =>
              group.subModules
                .filter(
                  (subModule) => subModule.subModuleId === selectedBaseModule
                )
                .flatMap((subModule) =>
                  subModule.menus.flatMap((menu) =>
                    menu.subMenus.map((subMenu) => ({
                      value: subMenu.subMenuId,
                      label: subMenu.subMenuName,
                    }))
                  )
                )
            )
            .filter(Boolean) || []
        : data
            .flatMap((group) =>
              group.subModules.flatMap((subModule) =>
                subModule.menus.flatMap((menu) =>
                  menu.subMenus.map((subMenu) => ({
                    value: subMenu.subMenuId,
                    label: subMenu.subMenuName,
                  }))
                )
              )
            )
            .filter(Boolean) || [],
    [data, selectedBaseModule]
  );

  const rolesByScreen = useMemo(
    () =>
      selectedScreen
        ? data
            .flatMap((group) =>
              group.subModules
                .filter((subModule) =>
                  selectedBaseModule
                    ? subModule.subModuleId === selectedBaseModule
                    : true
                )
                .flatMap((subModule) =>
                  subModule.menus.flatMap((menu) =>
                    menu.subMenus
                      .filter((subMenu) => subMenu.subMenuId === selectedScreen)
                      .flatMap((subMenu) =>
                        subMenu.roles.map((role) => ({
                          value: role.roleId,
                          label: role.roleName,
                          screen: subMenu.subMenuName,
                        }))
                      )
                  )
                )
            )
            .filter(Boolean) || []
        : data
            .flatMap((group) =>
              group.subModules
                .filter((subModule) =>
                  selectedBaseModule
                    ? subModule.subModuleId === selectedBaseModule
                    : true
                )
                .flatMap((subModule) =>
                  subModule.menus.flatMap((menu) =>
                    menu.subMenus.flatMap((subMenu) =>
                      subMenu.roles.map((role) => ({
                        value: role.roleId,
                        label: role.roleName,
                        screen: subMenu.subMenuName,
                      }))
                    )
                  )
                )
            )
            .filter(Boolean) || [],
    [data, selectedBaseModule, selectedScreen]
  );

  // 🔹 Auto-select first module & screen on initial load
  useEffect(() => {
    if (data?.length > 0 && !selectedBaseModule) {
      const firstModule = data[0]?.subModules?.[0];
      if (firstModule) {
        setSelectedBaseModule(firstModule.subModuleId);
      }
    }
  }, [data, selectedBaseModule]);

  // 🔹 Auto-select first screen when module changes
  useEffect(() => {
    if (screensByModule.length > 0) {
      if (
        !selectedScreen ||
        !screensByModule.some((s) => s.value === selectedScreen)
      ) {
        setSelectedScreen(screensByModule[0].value);
      }
    }
  }, [screensByModule, selectedScreen]);

  // 🔹 Handlers
  const handleModuleChange = (moduleId) => {
    setSelectedBaseModule(moduleId);
    setSelectedScreen(null);
  };

  const handleScreenChange = (screenId) => {
    setSelectedScreen(screenId);
  };

  const handleRoleSelection = (role) => {
    if (!selectedRoles.includes(role.value)) {
      const updatedRoles = [...selectedRoles, role.value];
      setSelectedRoles(updatedRoles);
      onRoleChange(updatedRoles);
    }
  };

  const handleRemoveRole = (roleId) => {
    const updatedRoles = selectedRoles.filter((r) => r !== roleId);
    setSelectedRoles(updatedRoles);
    onRoleChange(updatedRoles);
  };

  return (
    <div className={styles.roleGroupSection}>
      {/* Selected Chips */}
      <div className={styles.selectedItems}>
        {selectedRoles.map((roleId) => {
          const role = roleMap[roleId] || {
            value: roleId,
            label: "Unknown Role",
          };
          return (
            <div
              key={role.value}
              className={`${styles.selectedItem} ${styles.selected}`}
            >
              <div className={styles.chipContent}>
                <span className={styles.roleLabel}>{role.label}</span>
              </div>
              <button
                type="button"
                className={`${styles.removeButton} ${styles.redRemoveButton}`}
                onClick={() => handleRemoveRole(role.value)}
              >
                <img src={CloseCircle} alt="Remove" />
              </button>
            </div>
          );
        })}
      </div>

      {/* 🔹 Search Box */}
      <div className={styles.searchContainer}>
        <div className={styles.inputWrapper}>
          <Input
            placeholder={ROLE_GROUP_STRINGS.SERACH_ROLES}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          {isSearching && (
            <div className={styles.loader}>
              <svg className={styles.spinner} viewBox="0 0 50 50">
                <circle
                  className={styles.path}
                  cx="25"
                  cy="25"
                  r="20"
                  fill="none"
                  strokeWidth="5"
                />
              </svg>
            </div>
          )}
        </div>
      </div>

      <div className={styles.columns}>
        {/* Base Modules */}
        <div className={styles.column}>
          <h3 className={styles.columnTitle}>Base Modules</h3>
          <ul className={styles.list}>
            {baseModules.map((module) => (
              <li
                key={module.value}
                className={`${styles.listItem} ${
                  selectedBaseModule === module.value ? styles.selected : ""
                }`}
                onClick={() => handleModuleChange(module.value)}
              >
                {module.label}
                <img src={ArrowRightColored} alt="Select" />
              </li>
            ))}
          </ul>
        </div>

        {/* Screens */}
        <div className={styles.column}>
          <h3 className={styles.columnTitle}>Screens</h3>
          <ul className={styles.list}>
            {screensByModule.map((screen) => (
              <li
                key={screen.value}
                className={`${styles.listItem} ${
                  selectedScreen === screen.value ? styles.selected : ""
                }`}
                onClick={() => handleScreenChange(screen.value)}
              >
                {screen.label}
                <img src={ArrowRightColored} alt="Select" />
              </li>
            ))}
          </ul>
        </div>

        {/* Roles */}
        {/* Roles */}
        <div className={styles.column}>
          <h3 className={styles.columnTitle}>Roles</h3>
          <ul className={styles.list}>
            {rolesByScreen.map((role) => {
              const isSelected = selectedRoles.includes(role.value);
              return (
                <li
                  key={role.value}
                  className={`${styles.listItem} ${
                    isSelected ? styles.selected : ""
                  }`}
                >
                  <span>{role.label}</span>

                  {isSelected ? (
                    <button
                      type="button"
                      className={`${styles.removeButton} ${styles.redRemoveButton}`}
                      onClick={() => handleRemoveRole(role.value)}
                    >
                      <img src={CloseCircle} alt="Remove" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={styles.addButton}
                      onClick={() => handleRoleSelection(role)}
                    >
                      <img src={Plus} alt="Add" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
};


export default RoleGroupComponent