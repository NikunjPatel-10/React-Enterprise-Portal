import { useMemo, useState } from "react";
import styles from "./RoleGroupComponent.module.css";
import SearchableMultiSelectInput from "../../../../shared/components/Inputs/SearchableMultiSelectInput/SearchableMultiSelectInput";
import { CloseCircle } from "../../../../shared/utilities/assets/shared.assets";
import { CREATE_USER_FORM_STRINGS } from "../../utilities/constants/strings";

type RoleGroupItem = {
  groupId: number;
  groupName: string;
  groupCode?: string;
  menuDtoList: Array<{
    menuId: number;
    menuName: string;
    subMenus: Array<{
      subMenuId: number;
      subMenuName: string;
      roles: Array<{ roleId: number; roleName: string }>;
    }>;
  }>;
};

interface RoleGroupComponentProps {
  data: RoleGroupItem[]; // rdata from Role Group API
  onRoleChange?: (roleIds: number[]) => void; // will emit all roleIds from selected groups
  onGroupsChange?: (groupIds: number[]) => void; // optional: if the parent wants group ids too
  userFormData: any;
  params: any;
  onRoleGroupChange: (roleIds: number[]) => void;
  setSelectedRoleGroups:any,
  selectedRoleGroups:any
}


const RoleGroupComponent  = ({
  data,
  onRoleChange,
  userFormData,
  params,
  onRoleGroupChange,
  setSelectedRoleGroups,
  selectedRoleGroups
}:RoleGroupComponentProps) => {

  


  const roleGroups = useMemo(
    () =>
      data.map((group) => ({
        value: group.groupId,
        label: group.groupName,
        id: `ID-${String(group.groupId).padStart(4, "0")}`,
      })),
    [data]
  );

  const handleRoleGroupChange = (selectedGroupIds) => {
    const newRoleGroups = roleGroups.filter((g) =>
      selectedGroupIds.includes(g.value)
    );
    setSelectedRoleGroups(newRoleGroups);

    // Extract role IDs from selected role groups
    const selectedGroupData = data.filter((group) =>
      selectedGroupIds.includes(group.groupId)
    );

    const roleIds = selectedGroupData.flatMap((group) =>
      group.menuDtoList.flatMap((menu) =>
        menu.subMenus.flatMap((subMenu) =>
          subMenu.roles.map((role) => role.roleId)
        )
      )
    );

    // Pass role IDs to parent or ModuleMenuRolesComponent
    onRoleGroupChange([...new Set(roleIds)]);
  };

  const handleSearch = (searchTerm, optionType) => {
    const filteredOptions =
      optionType === "roles"
        ? allRoles.filter((r) =>
            r.label.toLowerCase().includes(searchTerm.toLowerCase())
          )
        : roleGroups.filter((g) =>
            g.label.toLowerCase().includes(searchTerm.toLowerCase())
          );
    return filteredOptions;
  };

  return (
    <div className={styles.roleGroupSection}>
      {selectedRoleGroups.length > 0 && (
        <div className={styles.selectedItemsSection}>
          <h4>Role Groups</h4>
          <div className={styles.selectedItems}>
            {selectedRoleGroups.map((group) => (
              <div key={group.value} className={styles.selectedItem}>
                <div className={styles.chipContent}>
                  <span className={styles.roleLabel}>{group.label}</span>
                  {/* <span className={styles.groupId}>{group.id}</span> */}
                </div>
                <button
                  type="button"
                  className={styles.removeButton}
                  onClick={() => {
                    const updatedGroups = selectedRoleGroups.filter(
                      (g) => g.value !== group.value
                    );
                    setSelectedRoleGroups(updatedGroups);
                    const updatedGroupData = data.filter((group) =>
                      updatedGroups.map((g) => g.value).includes(group.groupId)
                    );
                    const updatedRoleIds = updatedGroupData.flatMap((group) =>
                      group.menuDtoList.flatMap((menu) =>
                        menu.subMenus.flatMap((subMenu) =>
                          subMenu.roles.map((role) => role.roleId)
                        )
                      )
                    );
                    onRoleGroupChange([... new Set(updatedRoleIds)]);
                  }}
                >
                  <img src={CloseCircle} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className={styles.searchContainer}>
        <SearchableMultiSelectInput
          options={roleGroups}
          value={selectedRoleGroups.map((g) => g.value)}
          onChange={handleRoleGroupChange}
          onSearch={(searchTerm) => handleSearch(searchTerm, "groups")}
          placeholder={CREATE_USER_FORM_STRINGS.SEARCH_AND_ADD_ROLE_GROUPS}
          showSelectedAsDisabled={true}
        />
      </div>
    </div>
  );
};


export default RoleGroupComponent;