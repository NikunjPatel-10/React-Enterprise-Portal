// Sidebar.tsx
import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./Sidebar.module.css";
import MenuItem from "../Navbar/MenuItem/MenuItem";
import { People } from "../../../shared/utilities/assets/shared.assets";
import { getSidebarOptions } from "../../../shared/utilities/services/shared.service";
import {
  defaultMenuOptions,
  iconMapping,
  urlMapping,
} from "./utitlites/constants"

interface SubMenu {
  subMenuId: number;
  subMenuName: string;
  description?: string;
  url?: string;
  icon?: string;
}

interface MenuItemType {
  menuId: number;
  menuName: string;
  description?: string;
  subMenus: SubMenu[];
  url?: string;
  icon?: string;
}

interface SidebarProps {
  closeSidebar: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ closeSidebar }) => {
  const [menuData, setMenuData] = useState<MenuItemType[]>([]);
  const [activePath, setActivePath] = useState<string[]>([]);
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const sidebarRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const navigate = useNavigate();

  // Fetch menu data and filter based on API response
  useEffect(() => {
    const fetchMenuData = async () => {
      try {
        const response = await getSidebarOptions();
        const res = response.data;
        if (res.rcode === 200 && res.rdata.length > 0) {
          const filteredMenuData = res.rdata
            .filter((menu) =>
              defaultMenuOptions.some((option) => option.menuId === menu.menuId)
            )
            .map((menu) => {
              const menuUrl = urlMapping[menu.menuId];
              const menuIcon = iconMapping[menu.menuId];
              const defaultMenu = defaultMenuOptions.find(
                (option) => option.menuId === menu.menuId
              );
              const defaultSubMenuIds = defaultMenu
                ? defaultMenu.subMenuId
                : [];

              const filteredSubMenus = menu.subMenus.filter((subMenu) =>
                defaultSubMenuIds.includes(subMenu.subMenuId)
              );

              return {
                ...menu,
                url: menuUrl,
                icon: menuIcon,
                subMenus: filteredSubMenus.map((subMenu) => ({
                  ...subMenu,
                  url: urlMapping[subMenu.subMenuId],
                  icon: iconMapping[subMenu.subMenuId],
                })),
              };
            });
          setMenuData(filteredMenuData);
          console.log("Filtered Menu Data:", filteredMenuData);
        } else {
          console.log(res.displayMessage);
        }
      } catch (error) {
        console.log(error);
      }
    };
    fetchMenuData();
  }, [navigate]);

  // Update sidebar height based on panel content
  useEffect(() => {
    const updateSidebarHeight = () => {
      if (sidebarRef.current && panelRefs.current.length > 0) {
        sidebarRef.current.style.height = "auto";
        const maxPanelHeight = panelRefs.current
          .filter((panel) => panel !== null)
          .reduce((max, panel) => {
            const height = panel!.getBoundingClientRect().height;
            return Math.max(max, height);
          }, 0);
        sidebarRef.current.style.height = `${maxPanelHeight}px`;
      }
    };

    updateSidebarHeight();

    const observer = new ResizeObserver(() => {
      updateSidebarHeight();
    });

    panelRefs.current.forEach((panel) => {
      if (panel) {
        observer.observe(panel);
      }
    });

    window.addEventListener("resize", updateSidebarHeight);

    return () => {
      panelRefs.current.forEach((panel) => {
        if (panel) {
          observer.unobserve(panel);
        }
      });
      window.removeEventListener("resize", updateSidebarHeight);
    };
  }, [menuData, activePath]);

  const handleMenuClick = (
    path: string[],
    hasChildren: boolean,
    url?: string
  ) => {
    if (!hasChildren && url) {
      try {
        navigate(url);
        closeSidebar();
      } catch (navError) {
        console.log(navError);
      }
    }
  };

  const handleMenuHover = (path: string[]) => {
    setActivePath(path);
  };

  const getMenuAtPath = (
    data: MenuItemType[],
    path: string[]
  ): SubMenu[] | null => {
    let current: MenuItemType | SubMenu | undefined = data.find(
      (item) => item.menuId.toString() === path[0]
    );
    if (!current) return null;

    for (let i = 1; i < path.length; i++) {
      if ("subMenus" in current) {
        current = current.subMenus.find(
          (item) => item.subMenuId.toString() === path[i]
        );
        if (!current) return null;
      } else {
        return null;
      }
    }
    return "subMenus" in current ? current.subMenus : null;
  };

  const getParentInfo = (path: string[]) => {
    if (path.length < 1) {
      return null;
    }

    let current: MenuItemType | SubMenu | undefined = menuData.find(
      (item) => item.menuId.toString() === path[0]
    );
    if (!current) {
      return null;
    }

    for (let i = 1; i < path.length; i++) {
      if ("subMenus" in current) {
        const next = current.subMenus.find(
          (item) => item.subMenuId.toString() === path[i]
        );
        if (!next) {
          return null;
        }
        if (i === path.length - 1) {
          return {
            title: "menuName" in current ? current.menuName : current.subMenuName,
            description: current.description || "",
          };
        }
        current = next;
      } else {
        return null;
      }
    }

    if (path.length === 1) {
      return {
        title: "menuName" in current ? current.menuName : current.subMenuName,
        description: current.description || "",
      };
    }

    return null;
  };

  const isPathActive = (itemPath: string[], currentActivePath: string[]) => {
    // Check if itemPath is a prefix of currentActivePath
    if (itemPath.length > currentActivePath.length) return false;
    return itemPath.every((segment, index) => segment === currentActivePath[index]);
  };

  const renderPanel = (
    data: MenuItemType[] | SubMenu[],
    level: number,
    parentPath: string[] = []
  ): React.ReactNode => {
    const parentInfo = level > 0 ? getParentInfo(parentPath) : null;

    return (
      <div
        key={level}
        className={`${level === 0 ? styles.menuPanel : styles.submenuPanel}`}
        style={{ left: level === 0 ? "24px" : `${24 + level * 346}px` }}
        ref={(el) => (panelRefs.current[level] = el)}
        onClick={(e) => e.stopPropagation()}
      >
        {parentInfo && level > 0 && (
          <div className={styles.parentInfo}>
            <h3 className={styles.parentTitle}>{parentInfo.title}</h3>
            {parentInfo.description && (
              <p className={styles.parentDescription}>{parentInfo.description}</p>
            )}
          </div>
        )}
        {data.map((item) => {
          const id = "menuId" in item ? item.menuId : item.subMenuId;
          const title = "menuName" in item ? item.menuName : item.subMenuName;
          const path = [...parentPath.slice(0, level), id.toString()];
          const hasChildren = "subMenus" in item && item.subMenus.length > 0;
          const icon = item.icon || People;
          const isActive = isPathActive(path, activePath); // Determine if this item is active

          return (
            <div
              key={path.join(".")}
              ref={(el) => (itemRefs.current[path.join(".")] = el)}
              onMouseEnter={() => hasChildren && handleMenuHover(path)}
            >
              <MenuItem
                title={title}
                description={item.description || ""}
                icon={
                  <img
                    src={icon}
                    alt={`${title} icon`}
                    height={24}
                    width={24}
                  />
                }
                hasChildren={hasChildren}
                onMenuClick={() => handleMenuClick(path, hasChildren, item.url)}
                level={level}
                url={item.url}
               isParentActive={isActive}
               isSubMenu={!hasChildren}
              />
            </div>
          );
        })}
      </div>
    );
  };

  const panels: React.ReactNode[] = [];
  if (menuData.length > 0) {
    panels.push(renderPanel(menuData, 0));

    let currentPath = activePath;
    for (let i = 0; i < currentPath.length; i++) {
      const nextMenu = getMenuAtPath(menuData, currentPath.slice(0, i + 1));
      if (nextMenu) {
        panels.push(renderPanel(nextMenu, i + 1, currentPath.slice(0, i + 1)));
      }
    }
  }

  return (
    <div className={styles.sidebarContainer}>
      <div className={styles.sidebarWrapper} ref={sidebarRef}>
        {panels}
      </div>
    </div>
  );
};

export default Sidebar;