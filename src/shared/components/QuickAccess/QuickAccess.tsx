import React, { useState, useRef, } from 'react';
import './QuickAccess.css';
import { ArrowRightGray, ArrowRightV2, CloseCircle, Plus } from '../../../shared/utilities/assets/shared.assets';
import SearchBar from '../Inputs/SearchBar/SearchBar';
import QuickAccessMenuItem from './components/QuickAccessMenuItem';
import Button from '../Buttons/Button';

export interface QuickAccessMenuItemType {
  id: string;
  title: string;
  hasChildren?: boolean;
  children?: QuickAccessMenuItemType[];
  selectedSubMenu?: string;
}

interface QuickAccessItem {
  id: string;
  title: string;
  description: string;
  category: string;
}

const menuData: QuickAccessMenuItemType[] = [
  {
    id: 'customer-setup',
    title: 'Customer Setup',
    hasChildren: true,
    children: [
      {
        id: 'customer-profile',
        title: 'Profile',
        hasChildren: false,
      },
      {
        id: 'customer-contacts',
        title: 'Contacts',
        hasChildren: false,
      },
      {
        id: 'customer-preferences',
        title: 'Preferences',
        hasChildren: false,
      },
    ],
  },
  {
    id: 'entry',
    title: 'Entry Setup',
    hasChildren: true,
    children: [
      {
        id: 'customers',
        title: 'Customers',
        hasChildren: false,
      },
      {
        id: 'vendors',
        title: 'Vendors',
        hasChildren: false,
      },
      {
        id: 'products',
        title: 'Products',
        hasChildren: false,
      },
    ],
  },
  {
    id: 'purchase',
    title: 'Purchase',
    hasChildren: true,
    children: [
      {
        id: 'purchase-orders',
        title: 'Orders',
        hasChildren: false,
      },
      {
        id: 'purchase-invoices',
        title: 'Invoices',
        hasChildren: false,
      },
    ],
  },
  {
    id: 'sales',
    title: 'Sales',
    hasChildren: true,
    children: [
      {
        id: 'sales-orders',
        title: 'Orders',
        hasChildren: false,
      },
      {
        id: 'sales-invoices',
        title: 'Invoices',
        hasChildren: false,
      },
    ],
  },
  {
    id: 'finance',
    title: 'Finance',
    hasChildren: true,
    children: [
      {
        id: 'finance-ledgers',
        title: 'Ledgers',
        hasChildren: false,
      },
      {
        id: 'finance-expenses',
        title: 'Expenses',
        hasChildren: false,
      },
    ],
  },
  {
    id: 'reports',
    title: 'Reports',
    hasChildren: true,
    children: [
      {
        id: 'report-sales',
        title: 'Sales Reports',
        hasChildren: false,
      },
      {
        id: 'report-purchase',
        title: 'Purchase Reports',
        hasChildren: false,
      },
    ],
  },
];

const QuickAccess: React.FC = () => {
  const [isEditMode, setIsEditMode] = useState(false);
  const [activePath, setActivePath] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItems, setSelectedItems] = useState<QuickAccessMenuItemType[]>([]);
  const [myFavorites, setMyFavorites] = useState<QuickAccessMenuItemType[]>([
    { id: 'manage-orders', title: 'Manage Orders', selectedSubMenu: 'Orders' },
    { id: 'view-invoices', title: 'View Invoices', selectedSubMenu: 'Invoices' },
    { id: 'product-list', title: 'Product List', selectedSubMenu: 'Products' },
    { id: 'customer-contacts', title: 'Customer Contacts', selectedSubMenu: 'Contacts' },
  ]);
  const [recentlyUsed, setRecentlyUsed] = useState<QuickAccessMenuItemType[]>([
    { id: 'sales-dashboard', title: 'Sales Dashboard', selectedSubMenu: 'Orders' },
    { id: 'expense-summary', title: 'Expense Summary', selectedSubMenu: 'Expenses' },
    { id: 'ledger-overview', title: 'Ledger Overview', selectedSubMenu: 'Ledgers' },
    { id: 'vendor-entry', title: 'Vendor Entry', selectedSubMenu: 'Vendors' },
  ]);

  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const handleMenuClick = (path: string[], hasChildren: boolean | undefined) => {
    if (hasChildren) {
      setActivePath(path);
    }
  };

  const getMenuAtPath = (data: QuickAccessMenuItemType[], path: string[]): QuickAccessMenuItemType[] | null => {
    let current: QuickAccessMenuItemType[] = data;
    for (const segment of path) {
      const match = current.find((item) => item.id === segment);
      if (!match || !match.children) return null;
      current = match.children;
    }
    return current;
  };

  const isPathWithin = (parentPath: string[], fullPath: string[]): boolean => {
    return fullPath.join('.').startsWith(parentPath.join('.'));
  };

  const findMenuItemById = (id: string, menu: QuickAccessMenuItemType[]): QuickAccessMenuItemType | null => {
    for (const item of menu) {
      if (item.id === id) return item;
      if (item.children) {
        const found = findMenuItemById(id, item.children);
        if (found) return found;
      }
    }
    return null;
  };

  const getParentTitle = (id: string): string => {
    for (const parent of menuData) {
      if (parent.children) {
        const child = parent.children.find(child => child.id === id);
        if (child) return parent.title;
      }
    }
    return '';
  };

  const handleAddItem = (item: QuickAccessMenuItemType) => {
    if (!selectedItems.some(selected => selected.id === item.id)) {
      setSelectedItems([...selectedItems, item]);
    }
  };

  const handleRemoveItem = (id: string) => {
    setSelectedItems(selectedItems.filter(item => item.id !== id));
  };

  const handleSave = () => {
    const newFavorites = selectedItems.map(item => {
      const fullItem = findMenuItemById(item.id, menuData) || item;
      return {
        id: fullItem.id,
        title: fullItem.title,
        selectedSubMenu: fullItem.children ? fullItem.children[0]?.title : fullItem.title
      };
    });
    setMyFavorites(newFavorites);
    setIsEditMode(false);
    setSelectedItems([]);
  };

  const renderEditPanel = (data: QuickAccessMenuItemType[], level: number): React.ReactNode => {
    return (
      <div
        key={level}
        className="edit-submenu-panel"
        style={{ left: level === 0 ? '0px' : `${level * 360}px` }}
      >
        {data.map((item) => {
          const path = [...activePath.slice(0, level), item.id];
          const isActive = activePath.join('.') === path.join('.');
          const isParentActive = isPathWithin(path, activePath);
          const isSelected = selectedItems.some(selected => selected.id === item.id);

          return (
            <div
              key={path.join('.')}
              ref={(el) => (itemRefs.current[path.join('.')] = el)}
              className="edit-menu-item-container"
            >
              <div className="edit-menu-item">
                <QuickAccessMenuItem
                  title={item.title}
                  icon={<img src={ArrowRightV2} alt="icon" />}
                  isActive={isActive}
                  isParentActive={isParentActive}
                  hasChildren={item.hasChildren}
                  onQuickAccessMenuItemClick={() => handleMenuClick(path, item.hasChildren)}
                  level={0}
                  children={item.children}
                />
                {!item.hasChildren && (
                  <button 
                    className="sub-menu-add-button"
                    onClick={(e) => {
                      e.stopPropagation();
                      isSelected ? handleRemoveItem(item.id) : handleAddItem(item);
                    }}
                  >
                    <img src={isSelected ? CloseCircle : Plus} alt={isSelected ? "remove" : "add"} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderInitialView = () => (
    <div className="quick-access-container">
      <div className="quick-access-content">
        <div className="quick-access-left">
          <div className='favorite-header'>
            <h4>My Favourite</h4>
            <Button variant='tertiary' onClick={() => {
              setIsEditMode(true);
              setSelectedItems(myFavorites.map(fav => ({ id: fav.id, title: fav.title })));
            }}>
              Add/Edit
            </Button>
          </div>
          <div className="favorites-list">
            {myFavorites.map((item) => (
              <QuickAccessMenuItem
                key={item.id}
                title={item.title}
                icon={<img src={ArrowRightV2} alt="icon" />}
                isActive={false}
                isParentActive={false}
                hasChildren={false}
                onQuickAccessMenuItemClick={() => console.log('Favorite clicked:', item.id)}
                level={0}
                selectedSubMenu={item.selectedSubMenu}
              />
            ))}
          </div>
        </div>
        <div className='quick-access-divider'/>
        <div className="quick-access-right">
          <h4>Recently Used</h4>
          <div className="recent-list">
            {recentlyUsed.map((item) => (
              <QuickAccessMenuItem
                key={item.id}
                title={item.title}
                icon={<img src={ArrowRightGray} alt="icon" />}
                isActive={false}
                isParentActive={false}
                hasChildren={false}
                onQuickAccessMenuItemClick={() => console.log('Recent clicked:', item.id)}
                level={0}
                selectedSubMenu={item.selectedSubMenu}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderEditView = () => {
    const panels: React.ReactNode[] = [];
    panels.push(renderEditPanel(menuData, 0));

    for (let i = 0; i < activePath.length; i++) {
      const nextMenu = getMenuAtPath(menuData, activePath.slice(0, i + 1));
      if (nextMenu) {
        panels.push(renderEditPanel(nextMenu, i + 1));
      }
    }

    return (
      <div className="quick-access-edit-container">
        <div className="edit-header">
          <div className="search-container">
            <SearchBar
              searchValue={searchTerm}
              onChange={(e) => setSearchTerm(e)}
            />
            <Button>Search</Button>
          </div>
          <div className="edit-header-content">
            <div className="selected-tags">
              {selectedItems.map((item) => (
                <div key={item.id} className="tag">
                  <div className='tag-menu'>
                    <span>{item.title}</span>
                    <span className="tag-category">{getParentTitle(item.id)}</span>
                  </div>
                  <button 
                    className="tag-close"
                    onClick={() => handleRemoveItem(item.id)}
                  >
                    <img src={CloseCircle} alt="close" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="edit-sidebar-wrapper">
          {panels}
        </div>
        
        <div className="edit-footer">
          <Button variant='secondary' onClick={() => setIsEditMode(false)}>Cancel</Button>
          <Button onClick={handleSave}>Save & Update</Button>
        </div>
      </div>
    );
  };

  return (
    <div className={`quick-access-popup ${isEditMode ? 'edit-mode' : ''}`} onClick={e => e.stopPropagation()}>
      <span className={`quickAccess-tooltip-arrow`} />
      {isEditMode ? renderEditView() : renderInitialView()}
    </div>
  );
};

export default QuickAccess;