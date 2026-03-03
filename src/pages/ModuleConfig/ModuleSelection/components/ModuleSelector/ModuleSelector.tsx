import React, { useState, useRef, useEffect } from "react";
import "./ModuleSelector.css";
import { ArrowDown } from "../../../../../shared/utilities/assets/shared.assets";
import { Module } from "../../../../../core/utilities/model/default_module_model.tsx";
import { useModuleSelection } from "../../ModuleSelectionContext.tsx";

interface SubModule {
  id: string;
  name: string;
  price: number;
  description?: string;
  selected: boolean;
}

interface ModuleData extends Module {
  id: string;
  name: string;
  price: number;
  description?: string;
  subModules: SubModule[];
}

interface Props {
  title?: string;
  moduleData: Module;
  allCollapsed?: boolean;
  onChange: (updatedModule: Module) => void;
}

const ModuleSelector: React.FC<Props> = ({
  moduleData,
  onChange,
  allCollapsed = true,
}) => {
  const [hovered, setHovered] = useState(false);
  const [locallyExpanded, setLocallyExpanded] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const [maxHeight, setMaxHeight] = useState("0px");
  const [isForcedMode, setIsForcedMode] = useState(false);
  const { updateModuleSelection } = useModuleSelection();

  const isAllSelected = moduleData.subModules.every((s) => s.selected);
  const isSomeSelected = moduleData.subModules.some((s) => s.selected);
  const isExpanded = isForcedMode ? !allCollapsed : locallyExpanded;

  useEffect(() => {
    // Update context with current selections
    const selectedSubModules = moduleData.subModules.filter((s) => s.selected);
    const subModuleIds = new Set(selectedSubModules.map((s) => s.subModuleId));
    updateModuleSelection(moduleData.moduleId, subModuleIds);
  }, [moduleData.subModules, moduleData.moduleId, updateModuleSelection]);

  useEffect(() => {
    setIsForcedMode(true);
  }, [allCollapsed]);

  useEffect(() => {
    if (isExpanded && contentRef.current) {
      setMaxHeight(`${contentRef.current.scrollHeight}px`);
    } else {
      setMaxHeight("0px");
    }
  }, [isExpanded, moduleData.subModules]);

  const handleToggleExpand = () => {
    setIsForcedMode(false);
    setLocallyExpanded(!locallyExpanded);
  };

  const handleParentClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newSelected = !isAllSelected;
    const updatedSubModules = moduleData.subModules.map((s) => ({
      ...s,
      selected: newSelected,
    }));
    onChange({ ...moduleData, subModules: updatedSubModules });
  };

  const handleChildToggle = (id: string) => {
    const updatedSubModules = moduleData.subModules.map((s) =>
      s.subModuleId === id ? { ...s, selected: !s.selected } : s
    );
    const calculatedTotalPrice = updatedSubModules
      .filter((sub) => sub.selected)
      .reduce((sum, sub) => sum + sub.price, 0);
    onChange({
      ...moduleData,
      subModules: updatedSubModules,
      totalPrice: calculatedTotalPrice,
    });
  };

  return (
    <div
      className={`module-container ${hovered ? "hovered" : ""} ${
        isExpanded ? "expanded" : ""
      }`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="main-module" onClick={handleToggleExpand}>
        <div className="module-checkbox-container" onClick={handleParentClick}>
          <span
            className={`custom-checkbox ${isAllSelected ? "checked" : ""} ${
              isSomeSelected && !isAllSelected ? "indeterminate" : ""
            }`}
          />
        </div>
        <div className="module-info">
          <h3>{moduleData.moduleName}</h3>
          {moduleData.subModules.filter((s) => s.selected).length > 0 && (
            <div className="module-sub">
              {moduleData.subModules.filter((s) => s.selected).length} Sub
              modules selected -{" "}
              {moduleData.subModules
                .filter((s) => s.selected)
                .map((s) => s.subModuleName)
                .join(", ") || "None"}
            </div>
          )}
        </div>
        <div className="module-price">
          ₹{" "}
          {moduleData.subModules
            .reduce((acc, sub) => acc + sub.price, 0)
            .toLocaleString()}
        </div>
        <button className="view-button">
          <p>View</p>
          <span className="view-divider" />
          <img src={ArrowDown} alt="toggle" />
        </button>
      </div>

      <div
        className="submodules-wrapper"
        ref={contentRef}
        style={{ maxHeight }}
      >
        <div className="submodules-list">
          {moduleData.subModules.map((s) => (
            <div key={s.subModuleId} className="submodule-item">
              <div
                className={`custom-checkbox ${s.selected ? "checked" : ""}`}
                onClick={() => handleChildToggle(s.subModuleId)}
              />
              <span className="submodule-text">{s.subModuleName}</span>
              <span className="submodule-price">
                ₹ {s.price.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ModuleSelector;
