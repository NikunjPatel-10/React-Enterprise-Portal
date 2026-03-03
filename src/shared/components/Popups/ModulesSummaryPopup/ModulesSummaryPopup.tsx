import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import "./ModulesSummaryPopup.css";
import Overlay from "../../Overlay/Overlay";
import { Module } from "../../../../core/utilities/model/default_module_model.tsx";
import {WindowsEventType} from "../../../../core/utilities/enums/core.enum.ts";
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";

type Props = {
  isActive: boolean;
  selectedCycle: "monthly" | "quarterly" | "yearly";
  defaultModules: Module | any;
  industryModules: Module | any;
  onClose: () => void;
  setCurrentStep: (step: number, timePeriod?: string) => void; // Updated to accept timePeriod
};

const ModuleSummaryPopup: React.FC<Props> = ({
  isActive,
  defaultModules,
  industryModules,
  selectedCycle,
  onClose,
  setCurrentStep, // Destructure setCurrentStep from props
}) => {
  const [moduleData, setModuleData] = useState<Module[]>([]);
  const [moduleRows, setModuleRows] = useState<Module[]>([]);

  useEffect(() => {
    getSelectedCustomModules();
  }, [isActive, defaultModules, industryModules]);

  // Add effect to handle Escape key press
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === WindowsEventType.ESCAPE && isActive) {
        onClose();
      }
    };

    document.addEventListener(WindowsEventType.KEYDOWN, handleEscKey);
    return () => {
      document.removeEventListener(WindowsEventType.KEYDOWN, handleEscKey);
    };
  }, [isActive, onClose]);

  const getSelectedCustomModules = () => {
    if (industryModules) {
      setModuleData(industryModules);
    } else {
      // Set to empty array or handle the case when data is not available
      setModuleData([]);
    }
    if (defaultModules) {
      setModuleRows(defaultModules);
    } else {
      // Set to empty array or handle the case when data is not available
      setModuleRows([]);
    }
  };

  const formattedCycleFunc = () => {
    // Pass the selectedCycle when navigating back to ModuleSelection
    // Capitalize first letter for consistency with API
    const formattedCycle =
        selectedCycle.charAt(0).toUpperCase() +
        selectedCycle.slice(1).toLowerCase();

    setCurrentStep(0, formattedCycle);
  }

  return ReactDOM.createPortal(
    <Overlay isActive={isActive} dismisable={onClose}>
      <div
        className="modules-summary-popup-container"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modules-summary-popup-header-row">
          <button
            className="modules-summary-edit-button"
            onClick={formattedCycleFunc}
          >
            {STRINGS.EDIT}
          </button>
        </div>

        <div className="modules-summary-section">
          <h3 className="modules-summary-column-title">
            {STRINGS.DEFAULT_PRE_SELECTED}
          </h3>
          <div className="modules-summary-grid">
            {moduleRows.map((module) => (
              <div
                className="modules-summary-module-card"
                key={module.moduleId}
              >
                <div className="modules-summary-module-title-row">
                  <h4 className="modules-summary-module-title">
                    {module.moduleName}
                  </h4>
                  <span className="modules-summary-module-price">
                    {"(₹" + module.totalPrice.toLocaleString() + ")"}
                  </span>
                </div>
                <div className="modules-summary-submodule-tags">
                  {module.subModules
                    .filter((sub) => sub.selected)
                    .map((sub) => (
                      <span
                        className="modules-summary-submodule-tag"
                        key={sub.subModuleId}
                      >
                        {sub.subModuleName}
                      </span>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="modules-summary-section">
          <h3 className="modules-summary-column-title">
            {STRINGS.CUSTOMIZABLE}
          </h3>
          {moduleData.length > 0 ? (
            <div className="modules-summary-grid">
              {moduleData &&
                moduleData.map((module) => {
                  return (
                    <div
                      className="modules-summary-module-card"
                      key={module.moduleId}
                    >
                      <div className="modules-summary-module-title-row">
                        <h4 className="modules-summary-module-title">
                          {module.moduleName}
                        </h4>
                        <span className="modules-summary-module-price">
                          {"(₹" + module.totalPrice + ")"}
                        </span>
                      </div>
                      <div className="modules-summary-submodule-tags">
                        {module.subModules &&
                          module.subModules.map((sub) => (
                            <span
                              className="modules-summary-submodule-tag"
                              key={sub.subModuleId}
                            >
                              {sub.subModuleName}
                            </span>
                          ))}
                      </div>
                    </div>
                  );
                })}
            </div>
          ) : (
            <span className="no-module-data">{STRINGS.NO_DATA_FOUND}</span>
          )}
        </div>

        <div className="modules-summary-popup-footer">
          <button className="modules-summary-continue-button" onClick={onClose}>
            {STRINGS.OK}
          </button>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default ModuleSummaryPopup;
