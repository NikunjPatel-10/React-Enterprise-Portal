import React, { useState, useEffect } from "react";
import "./DefaultModules.css";
import axiosInstance, { endpoints } from "../../../utils/axios.ts";
import {
  DefaultModuleResponseModel,
  Module,
} from "../../../core/utilities/model/default_module_model.tsx";
import { SubModulesPopup } from "../../../shared/components/Popups/Popups.ts";

const DefaultModulesSection: React.FC = () => {
  // State for modules and UI elements
  const [moduleRows, setModuleRows] = useState<Module[][]>([]);
  const [otherModuleRows, setOtherModuleRows] = useState<Module[][]>([]);
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [popupOpen, setPopupOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isApiFailureOpen, setIsApiFailureOpen] = useState(false);
const [responseData,setResponseData] = useState<any>(null);

  // Open and close popup functions
  const openPopup = (module: Module) => {
    setSelectedModule(module);
    setPopupOpen(true);
  };

  const closePopup = () => {
    setPopupOpen(false);
    setTimeout(() => setSelectedModule(null), 300);
    
  };

  // Fetch default modules from API
  const getDefaultModulesApi = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const response = await axiosInstance.post(
        endpoints.moduleData.module,
        {
          businessNatureId: null,
          moduleCheck: "ALL",
          moduleId: null,
          search: null,
        },
        {
          screenName: "default-module", // Pass the screen name here
        }
      );

      const res: DefaultModuleResponseModel = response.data;

      if (res.rcode === 200) {
        setIsLoading(false);
        const moduleList = res.rdata;

        // Transform all modules first
        const transformModule = (module: any) => ({
          ...module,
          id: module.moduleId,
          name: module.moduleName,
          description: module.moduleDescription,
          subModules: module.subModules.map((sub: any) => ({
            ...sub,
            id: sub.subModuleId,
            name: sub.subModuleName,
            description: sub.subModuleDescription,
            selected: module.isDefault,
          })),
        });

        // Separate modules based on isDefault property
        const defaultModules = moduleList
          .filter((module) => module.isDefault)
          .map(transformModule);

        const otherModules = moduleList
          .filter((module) => !module.isDefault)
          .map(transformModule);

        // Utility function to create rows with 3 items per row
        const createRows = (modules: Module[]) =>
          Array.from({ length: Math.ceil(modules.length / 3) }, (_, i) =>
            modules.slice(i * 3, i * 3 + 3)
          );

        // Set both states with their respective modules
        setModuleRows(createRows(defaultModules));
        setOtherModuleRows(createRows(otherModules));

        console.log(
          "otherModuleRowsdsifdosfuoudsfisifdsifuioso",
          otherModuleRows
        );
        console.log("moduleRows", moduleRows);
      }
      if (res.rcode !== 200) {
        setResponseData(res)
        setIsApiFailureOpen(true);
      }
    } catch (error) {
      console.error("Error fetching default modules:", error);
    }
  };
  useEffect(() => {
    getDefaultModulesApi().then((r) => console.log("r", r));
  }, []);

  return (
    <div className="default-modules-wrapper">
      <div className="default-modules-header">
        <h2 className="default-modules-title">Default Modules Included</h2>
        <p className="default-modules-description">
          These core modules are essential for your setup and come pre-selected
          with the platform. They form the foundation of your software, ensuring
          seamless functionality. You'll automatically have access to all of
          these — no selection needed!
        </p>
      </div>

      {isLoading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading default modules...</p>
        </div>
      ) : (
        <div className="default-module-grid">
          {moduleRows.map((row, rowIndex) => (
            <div key={rowIndex} className="module-row">
              {row.map((module, index) => (
                <React.Fragment key={module.moduleId}>
                  <div className="module-card-wrapper">
                    <div className="default-module-card">
                      <div className="default-module-header">
                        <h3>{module.moduleName}</h3>
                        <button
                          className="view-button"
                          onClick={() => openPopup(module)}
                        >
                          View
                        </button>
                      </div>
                      <div className="default-module-submodules">
                        {module.subModules
                          .filter((s) => s.selected)
                          .map((sub) => (
                            <span
                              key={sub.subModuleId}
                              className="submodule-pill"
                            >
                              {sub.subModuleName}
                            </span>
                          ))}
                      </div>
                    </div>
                  </div>
                  {index < row.length - 1 && <div className="card-divider" />}
                </React.Fragment>
              ))}
              {row.length < 3 &&
                Array(3 - row.length)
                  .fill(0)
                  .map((_, idx) => (
                    <div
                      key={`empty-${rowIndex}-${idx}`}
                      className="module-card-wrapper empty"
                    />
                  ))}
            </div>
          ))}
        </div>
      )}

      {/* Error state and retry button */}
      {!isLoading && moduleRows.length === 0 && (
        <div className="error-container">
          <p>Failed to load default modules.</p>
          <button className="retry-button" onClick={getDefaultModulesApi}>
            Retry
          </button>
        </div>
      )}

      {/* Popup for viewing module details */}

      <SubModulesPopup
        isActive={popupOpen}
        module={selectedModule}
        onClose={closePopup}
      />

      
    </div>
  );
};

export default DefaultModulesSection;
