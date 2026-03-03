import React, { useEffect, useState } from "react";
import "./ModuleDetails.css";
import {
  EnterpriseBillingSummaryModel,
  Module,
  SubModule as ApiSubModule,
} from "../../utilities/EnterpriseBillingSummaryModel";
import { useNavigate } from "react-router-dom";
import axiosInstance, { endpoints } from "../../../../utils/axios.ts";
import { DefaultModuleResponseModel } from "../../../../core/utilities/model/default_module_model.tsx";


type LocalSubModule = {
  id: string;
  name: string;
  selected: boolean;
};

type LocalModuleData = {
  id: string;
  name: string;
  price: number;
  subModules: LocalSubModule[];
};

type Props = {
  defaultModules?: { title: string; list: LocalModuleData[] }[];
  industryModules?: { title: string; list: LocalModuleData[] }[];
  billingSummary?: EnterpriseBillingSummaryModel;
};

const ModulesDetails: React.FC<Props> = ({
  defaultModules,
  industryModules,
  billingSummary,
}) => {
  const [isApiFailureOpen, setIsApiFailureOpen] = useState(false);
const [responseData,setResponseData] = useState<any>(null);
  // Function to get selected custom modules from local data
  const getSelectedCustomModules = () => {
    if (!industryModules) return [];

    return industryModules.flatMap((section) =>
      section.list
        .filter((module) => module.subModules.some((sub) => sub.selected))
        .map((module) => ({
          ...module,
          subModules: module.subModules.filter((sub) => sub.selected),
        }))
    );
  };

  // Function to convert API modules to the format expected by the component
  const convertApiModuleToLocal = (module: Module): LocalModuleData => {
    return {
      id: module.moduleId.toString(),
      name: module.moduleName,
      price: module.totalPrice,
      subModules: module.subModules.map((subModule: ApiSubModule) => ({
        id: subModule.subModuleId.toString(),
        name: subModule.subModuleName,
        selected: true,
      })),
    };
  };

  useEffect(() => {
    getModulesListApi().then((r) => console.log("r", r));
  }, []);

  const [modules, setModules] = useState<Module[]>([]);

  const getModulesListApi = async (): Promise<void> => {
    try {
      const response = await axiosInstance.post(endpoints.moduleData.module, {
        businessNatureId: null,
        moduleCheck: "ALL",
        moduleId: null,
        search: null,
      });

      const res: DefaultModuleResponseModel = response.data;
      if (res.rcode === 200) {
        const moduleList = res.rdata.filter((module) => module.isDefault);
        const transformedModules = moduleList.map((module) => ({
          ...module,
          id: module.moduleId,
          name: module.moduleName,
          description: module.moduleDescription,
          subModules: module.subModules.map((sub) => ({
            ...sub,
            id: sub.subModuleId,
            name: sub.subModuleName,
            description: sub.subModuleDescription,
            selected: false,
          })),
        }));
        console.log("transformedModules", transformedModules);
        setModules(transformedModules);
      }
      if (res.rcode !== 200) {
        setResponseData(res)
        setIsApiFailureOpen(true);
      }
    } catch (error) {
      console.error("Error fetching default modules:", error);
    }
  };

  // Render modules from API data if available
  const renderApiModules = () => {
    console.log("billingSummary.enterpriseSelectedModulesList", billingSummary.enterpriseSelectedModulesList
              .filter((module) => !module.isDefault))
    return (
      <>
        {/* Default Modules from API */}
        <div className="modules-detail-section">
          <h3 className="modules-detail-column-title">
            Default (Pre-selected)
          </h3>
          <div className="modules-detail-flex">
            {billingSummary.enterpriseSelectedModulesList
              .filter((module) => module.isDefault)
              .map((module) => {
                const localModule = convertApiModuleToLocal(module);
                return (
                  <div
                    className="modules-detail-module-card"
                    key={localModule.id}
                  >
                    <div className="modules-detail-module-title-row">
                      <h4 className="modules-detail-module-title">
                        {localModule.name}
                      </h4>
                      <span className="modules-detail-module-price">
                        {"(₹" + localModule.price.toLocaleString() + ")"}
                      </span>
                    </div>
                    <div className="modules-detail-submodule-tags">
                      {localModule.subModules.map((sub) => (
                        <span
                          className="modules-detail-submodule-tag"
                          key={sub.id}
                        >
                          {sub.name}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
<div className='module-horizontal-divider'/>
        {/* Custom Modules from API */}

        {
billingSummary.enterpriseSelectedModulesList
              .filter((module) => !module.isDefault).length > 0  &&    
       <>
       <div className="modules-detail-section">
          <h3 className="modules-detail-column-title">
            Customizable (Choose by you)
          </h3>
          <div className="modules-detail-flex">
            {billingSummary.enterpriseSelectedModulesList
              .filter((module) => !module.isDefault)
              .map((module) => {
                const localModule = convertApiModuleToLocal(module);
                return (
                  <div
                    className="modules-detail-module-card"
                    key={localModule.id}
                  >
                    <div className="modules-detail-module-title-row">
                      <h4 className="modules-detail-module-title">
                        {localModule.name}
                      </h4>
                      <span className="modules-detail-module-price">
                        {"(₹" + localModule.price.toLocaleString() + ")"}
                      </span>
                    </div>
                    <div className="modules-detail-submodule-tags">
                      {localModule.subModules.map((sub) => (
                        <span
                          className="modules-detail-submodule-tag"
                          key={sub.id}
                        >
                          {sub.name}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
        

</>
            }
         
        {/* Newly Added Modules */}
        {billingSummary.newlyAddedModuleList &&
          billingSummary.newlyAddedModuleList.length > 0 && (
            <>
            <div className='module-horizontal-divider'/>
            <div className="modules-detail-section">
              <h3 className="modules-detail-column-title">
                Newly Added Modules
              </h3>
              <div className="modules-detail-flex">
                {billingSummary.newlyAddedModuleList.map((module) => {
                  const localModule = convertApiModuleToLocal(module);
                  return (
                    <div
                      className="modules-detail-module-card modules-detail-module-card-new"
                      key={localModule.id}
                    >
                      <div className="modules-detail-module-title-row">
                        <h4 className="modules-detail-module-title">
                          {localModule.name}
                        </h4>
                        <span className="modules-detail-module-price">
                          {"(₹" + localModule.price.toLocaleString() + ")"}
                        </span>
                      </div>
                      <div className="modules-detail-submodule-tags">
                        {localModule.subModules.map((sub) => (
                          <span
                            className="modules-detail-submodule-tag"
                            key={sub.id}
                          >
                            {sub.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            </>
          )}

        {/* Newly Removed Modules */}
        {billingSummary.newlyRemovedModuleList &&
          billingSummary.newlyRemovedModuleList.length > 0 && (
            <>
              <div className='module-horizontal-divider'/>
            <div className="modules-detail-section">
              <h3 className="modules-detail-column-title">Removed Modules</h3>
              <div className="modules-detail-flex">
                {billingSummary.newlyRemovedModuleList.map((module) => {
                  const localModule = convertApiModuleToLocal(module);
                  return (
                    <div
                      className="modules-detail-module-card modules-detail-module-card-removed"
                      key={localModule.id}
                    >
                      <div className="modules-detail-module-title-row">
                        <h4 className="modules-detail-module-title">
                          {localModule.name}
                        </h4>
                        <span className="modules-detail-module-price">
                          {"(₹" + localModule.price.toLocaleString() + ")"}
                        </span>
                      </div>
                      <div className="modules-detail-submodule-tags">
                        {localModule.subModules.map((sub) => (
                          <span
                            className="modules-detail-submodule-tag"
                            key={sub.id}
                          >
                            {sub.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            </>
          )}
       
      </>
    );
  };

  // Render local modules if API data is not available
  const renderLocalModules = () => {
    if (!defaultModules || !industryModules) return null;

    return (
      <>
        <div className="modules-detail-section">
          <h3 className="modules-detail-column-title">
            Default (Pre-selected)
          </h3>
          <div className="modules-detail-flex">
            {defaultModules.flatMap((group) =>
              group.list.map((module) => (
                <div className="modules-detail-module-card" key={module.id}>
                  <div className="modules-detail-module-title-row">
                    <h4 className="modules-detail-module-title">
                      {module.name}
                    </h4>
                    <span className="modules-detail-module-price">
                      {"(₹" + module.price.toLocaleString() + ")"}
                    </span>
                  </div>
                  <div className="modules-detail-submodule-tags">
                    {module.subModules
                      .filter((sub) => sub.selected)
                      .map((sub) => (
                        <span
                          className="modules-detail-submodule-tag"
                          key={sub.id}
                        >
                          {sub.name}
                        </span>
                      ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="modules-detail-section">
          <h3 className="modules-detail-column-title">
            Customizable (Choose by you)
          </h3>
          <div className="modules-detail-flex">
            {getSelectedCustomModules().map((module) => (
              <div className="modules-detail-module-card" key={module.id}>
                <div className="modules-detail-module-title-row">
                  <h4 className="modules-detail-module-title">{module.name}</h4>
                  <span className="modules-detail-module-price">
                    {"(₹" + module.price.toLocaleString() + ")"}
                  </span>
                </div>
                <div className="modules-detail-submodule-tags">
                  {module.subModules.map((sub) => (
                    <span className="modules-detail-submodule-tag" key={sub.id}>
                      {sub.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </>
    );
  };

  const navigate = useNavigate();

  return (
    <div
      className="modules-detail-popup-container"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="modules-detail-popup-header-row">
        <h2 className="modules-detail-header-title">Your Selected Modules</h2>
        <button
          className="modules-detail-edit-button"
          onClick={() => {
            navigate("/update-modules", {
              state: {
                billingSummary: billingSummary,
                fromPayment: true
              },
            });
          }}
        >
          Change Modules
        </button>
      </div>

      {billingSummary ? renderApiModules() : renderLocalModules()}
    </div>
  );
};

export default ModulesDetails;
