import React from 'react';
import './ModuleSelectionList.css';
import ModuleSelector from '../ModuleSelector/ModuleSelector';
import { Module } from "../../../../../core/utilities/model/default_module_model.tsx";

interface ModuleSelectionListProps {
  moduleTitle?: string;
  ModulesList?: Module[];
  allCollapsed?: boolean;
  onChange: (updatedModule: Module) => void;
}

const ModuleSelectionList: React.FC<ModuleSelectionListProps> = ({
  moduleTitle = 'Recommended Modules for your industry',
  ModulesList = [],
  allCollapsed = true,
  onChange,
}) => {
  const handleModuleChange = (updatedModule: Module) => {
    onChange(updatedModule); // Pass the change up to the parent
  };

  return (
    <div className="module-list-container">
      <h2 className="module-title">{moduleTitle}</h2>
      {ModulesList.map((module) => (
        <ModuleSelector
          key={module.moduleId}
          moduleData={module}
          allCollapsed={allCollapsed}
          onChange={handleModuleChange}
        />
      ))}
    </div>
  );
};

export default ModuleSelectionList;