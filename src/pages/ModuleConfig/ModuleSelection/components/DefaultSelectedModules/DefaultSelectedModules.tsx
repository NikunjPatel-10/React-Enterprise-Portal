
import React, { useState } from "react";
import "./DefaultSelectedModules.css";
import { Module } from "../../../../../core/utilities/model/default_module_model.tsx";
import { SubModulesPopup } from "../../../../../shared/components/Popups/Popups.ts";

interface Props {
  modules: Module[];
}

const DefaultSelectedModules: React.FC<Props> = ({ modules }) => {
  const [activeModule, setActiveModule] = useState<Module | null>(null);
  const [showModulePopup, setShowModulePopup] = useState(false);

  return (
    <div className="default-modules-container">
      <h3 className="module-header-title">
        Default modules included in the package
      </h3>
      <div className="module-grid">
        {modules
          .filter((module) => module.subModules.some((sub) => sub.selected)) // Only show modules with at least one selected submodule
          .map((module) => (
            <div className="module-card" key={module.moduleId}>
              <span>{module.moduleName}</span>
              <button
                className="view-button"
                onClick={() => {
                  setActiveModule(module);
                  setShowModulePopup(true);
                }}
              >
                View
              </button>
            </div>
          ))}
      </div>
      <SubModulesPopup
        isActive={showModulePopup}
        module={activeModule}
        onClose={() => {
          console.log("Popup closed");
          setShowModulePopup(false);
          setTimeout(() => {
            setActiveModule(null);
          },500);
        }}
      />
    </div>
  );
};

export default DefaultSelectedModules;
