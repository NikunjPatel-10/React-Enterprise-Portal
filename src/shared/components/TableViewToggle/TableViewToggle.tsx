import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import './TableViewToggle.css';
import { GridFilled, GridOutline, ListFilled, ListOutline } from '../../utilities/assets/shared.assets';
import { useShortcutActions } from '../../utilities/functions/useShortcutAction';

type ViewType = 'grid' | 'list';

interface TableViewToggleProps {
  paramKey?: string;
  onViewChange?: (view: ViewType) => void;
}

const TableViewToggle: React.FC<TableViewToggleProps> = ({
  paramKey,
  onViewChange,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialView = paramKey
    ? ((searchParams.get(paramKey) as ViewType) || 'list')
    : 'list';
  const [activeView, setActiveView] = useState<ViewType>(initialView);

  useEffect(() => {
    if (!paramKey) return;
    const urlView = (searchParams.get(paramKey) as ViewType) || 'list';
    setActiveView(urlView);
  }, [searchParams, paramKey]);

  const handleClick = (view: ViewType) => {
    setActiveView(view);
    onViewChange?.(view);

    if (paramKey) {
      searchParams.set(paramKey, view);
      setSearchParams(searchParams);
    }
  };

  // ✅ Single shortcut (L) to toggle
  useShortcutActions({
    'l': () => {
      const nextView = activeView === 'list' ? 'grid' : 'list';
      handleClick(nextView);
    },
  });

  return (
    <div className="table-view-toggle">
      <button
        className={`view-button ${activeView === 'grid' ? 'active' : ''}`}
        onClick={() => handleClick('grid')}
        title="Grid Layout( Alt+V then L)"
      >
        <img
          src={activeView === 'grid' ? GridOutline : GridFilled}
          alt="Grid View"
        />
      </button>

      <button
        className={`view-button ${activeView === 'list' ? 'active' : ''}`}
        onClick={() => handleClick('list')}
        title="List Layout( Alt+V then L)"
      
      >
        <img
          src={activeView === 'list' ? ListOutline : ListFilled}
          alt="List View"
        />
      </button>
    </div>
  );
};

export default TableViewToggle;
