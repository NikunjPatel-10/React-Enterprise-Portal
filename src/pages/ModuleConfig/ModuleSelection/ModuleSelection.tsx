import React, { useState, useMemo, useEffect, useRef } from "react";
import "./ModuleSelection.css";
import ModuleSelectionList from "./components/ModuleSelectionList/ModuleSelectionList";
import DefaultSelectedModules from "./components/DefaultSelectedModules/DefaultSelectedModules";
import ModuleSelectionHeader from "./components/ModuleSelectionList/components/ModuleSelectionHeader/ModuleSelectionHeader";
import ModuleSelectionFooter from "./components/ModuleSelectionList/components/ModuleSelectionFooter/ModuleSelectionFooter";
import {
  DefaultModuleResponseModel,
  Module,
} from "../../../core/utilities/model/default_module_model.tsx";
import axiosInstance, { endpoints } from "../../../utils/axios.ts";
import {
  BusinessNature,
  BusinessNatureResponse,
} from "../../../core/utilities/model/BusinessNatureModel.ts";
import { useModuleSelection } from "./ModuleSelectionContext";
import EmptyTable from "../../../shared/components/EmptyTable/EmptyTable.tsx";
import {STRINGS} from "../../../core/utilities/constants/strings.tsx";

interface ModuleSelectionProps {
  onSaveContinue?: () => void;
  onSkip?: () => void;
  data?: Module[];
  timePeriod?: string;
}

const ModuleSelection: React.FC<ModuleSelectionProps> = ({
  onSaveContinue,
  onSkip,
  timePeriod: initialTimePeriod,
}) => {
  const [allCollapsed, setAllCollapsed] = useState<boolean>(true);
  const [selectedChips, setSelectedChips] = useState<string[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [businessNature, setBusinessNature] = useState<BusinessNature[]>([]);
  const [moduleRows, setModuleRows] = useState<Module[]>([]);
  const [timePeriod, setTimePeriod] = useState<string | undefined>(
    initialTimePeriod
  );
  const [isApiFailureOpen, setIsApiFailureOpen] = useState(false);
  const [responseData, setResponseData] = useState<any>(null);
  const { selectedModulesMap } = useModuleSelection();
  const [searchTerm, setSearchTerm] = useState<string>("");

  const allSubPrices = useRef(new Map<string, Map<string, number>>());
  const [priceUpdateKey, setPriceUpdateKey] = useState(0);

  const totalPrice = useMemo(() => {
    const defaultModulesPrice = moduleRows.reduce((sum, module) => {
      return sum + module.totalPrice;
    }, 0);

    let selectedModulesPrice = 0;
    for (const [moduleId, selectedSubIds] of selectedModulesMap.entries()) {
      const subPricesMap = allSubPrices.current.get(moduleId);
      if (subPricesMap) {
        for (const subId of selectedSubIds) {
          selectedModulesPrice += subPricesMap.get(subId) || 0;
        }
      }
    }

    return defaultModulesPrice + selectedModulesPrice;
  }, [moduleRows, selectedModulesMap, priceUpdateKey]);

  const handleCollapseClick = () => {
    setAllCollapsed(!allCollapsed);
  };

  const handleChipClick = (chip: string) => {
    const selected = selectedChips.includes(chip) ? [] : [chip];
    setSelectedChips(selected);
    getBusinessNatureWiseApi(selected[0] || null);
  };

  const handleModuleChange = (updatedModule: Module) => {
    setModules((prev) =>
      prev.map((mod) => {
        if (mod.moduleId !== updatedModule.moduleId) return mod;
        const updatedSubs = mod.subModules.map(
          (sub) =>
            updatedModule.subModules.find((u) => u.subModuleId === sub.subModuleId) || sub
        );
        return { ...mod, subModules: updatedSubs };
      })
    );
  };
  const allSelected = modules.every(mod =>
      mod.subModules.every(sub => sub.selected)
  );

  const handleSelectAllModules = () => {

    const newValue = !allSelected; // toggle
    setModules(prev =>
        prev.map(mod => ({
          ...mod,
          subModules: mod.subModules.map(sub => ({
            ...sub,
            selected: newValue,
          })),
        }))
    );
  };


  const handleSearch = (term: string) => {
    setSearchTerm(term);
  };

  const displayedModules = useMemo(() => {
    if (!searchTerm.trim()) {
      return modules;
    }

    const searchLower = searchTerm.toLowerCase();
    const result = modules
      .map(module => {
        const moduleNameMatches = module.moduleName.toLowerCase().includes(searchLower);
        const matchingSubModules = module.subModules.filter(subModule =>
          subModule.subModuleName.toLowerCase().includes(searchLower)
        );

        if (moduleNameMatches) {
          return module;
        }

        if (matchingSubModules.length > 0) {
          return {
            ...module,
            subModules: matchingSubModules
          };
        }

        return null;
      })
      .filter((module): module is Module => module !== null);
    return result;
  }, [modules, searchTerm]);

  const getDefaultModulesApi = async (): Promise<void> => {
    try {
      const response = await axiosInstance.post(endpoints.moduleData.module, {
        businessNatureId: null,
        moduleCheck: "DEFAULT",
        moduleId: null,
        search: null,
      });

      const res: DefaultModuleResponseModel = response.data;
      if (res.rcode === 200) {
        const moduleList = res.rdata;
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
            selected: true,
          })),
        }));
        setModuleRows(transformedModules);
      }
      if (res.rcode !== 200) {
        setResponseData(res);
        setIsApiFailureOpen(true);
      }
    } catch (error) {
      console.error("Error fetching default modules:", error);
    }
  };

  const getAllBusinessNatureApi = async (): Promise<void> => {
    try {
      const response = await axiosInstance.get(
        endpoints.moduleData.businessNature
      );
      const res: BusinessNatureResponse = response.data;
      if (res.rcode === 200) {
        setBusinessNature(res.rdata);
      }
      if (res.rcode !== 200) {
        setResponseData(res);
        setIsApiFailureOpen(true);
      }
    } catch (error) {
      console.error("Error fetching business nature:", error);
    }
  };

  const getBusinessNatureWiseApi = async (
    businessNatureId: string | null
  ): Promise<void> => {
    try {
      const response = await axiosInstance.post(endpoints.moduleData.module, {
        businessNatureId: businessNatureId,
        moduleCheck: "ALL",
        moduleId: null,
        search: null,
      });

      const res: DefaultModuleResponseModel = response.data;
      if (res.rcode === 200) {
        const moduleList = res.rdata.filter((module) => !module.isDefault);

        if (initialTimePeriod) {
          await getEnterPriceModule(moduleList);
        } else {
          if (moduleList.length !== 0) {
            const transformedModules = moduleList.map((module) => {
              const selectedSubIds =
                selectedModulesMap.get(module.moduleId) || new Set<string>();
              return {
                ...module,
                id: module.moduleId,
                name: module.moduleName,
                description: module.moduleDescription,
                subModules: module.subModules.map((sub) => ({
                  ...sub,
                  id: sub.subModuleId,
                  name: sub.subModuleName,
                  description: sub.subModuleDescription,
                  selected: selectedSubIds.has(sub.subModuleId),
                })),
                totalPrice: module.totalPrice,
              };
            });
            transformedModules.forEach((module) => {
              let subMap = allSubPrices.current.get(module.moduleId);
              if (!subMap) {
                subMap = new Map();
                allSubPrices.current.set(module.moduleId, subMap);
              }
              module.subModules.forEach((sub) => {
                subMap!.set(sub.subModuleId, sub.price);
              });
            });
            setPriceUpdateKey((prev) => prev + 1);
            setModules(transformedModules);
          } else {
            setModules([]);
          }
        }
      }
      if (res.rcode !== 200) {
        setResponseData(res);
        setIsApiFailureOpen(true);
      }
    } catch (error) {
      console.error("Error fetching business-wise modules:", error);
    }
  };

  const getEnterPriceModule = async (data: Module[]): Promise<void> => {
    try {
      const formattedTimePeriod = timePeriod
        ? timePeriod.charAt(0).toUpperCase() + timePeriod.slice(1).toLowerCase()
        : "Monthly";
      const response = await axiosInstance.post(
        endpoints.moduleData.getEnterPriceModules,
        {
          timePeriod: formattedTimePeriod,
        }
      );
      const res: DefaultModuleResponseModel = response.data;

      if (res.rcode === 200) {
        const enterpriseModules = res.rdata.filter(
          (module) => !module.isDefault
        );
        const processedModules = data.map((module) => {
          const selectedSubIds =
            selectedModulesMap.get(module.moduleId) || new Set<string>();
          const matchingEnterpriseModule = enterpriseModules.find(
            (enterpriseModule) => enterpriseModule.moduleId === module.moduleId
          );
          const processedSubModules = module.subModules.map((subModule) => {
            const matchingSubModule = matchingEnterpriseModule?.subModules.find(
              (enterpriseSubModule) =>
                enterpriseSubModule.subModuleId === subModule.subModuleId
            );
            return {
              ...subModule,
              selected:
                selectedSubIds.has(subModule.subModuleId) ||
                matchingSubModule !== undefined,
              price: matchingSubModule?.price || subModule.price,
            };
          });
          const calculatedTotalPrice = processedSubModules
            .filter((sub) => sub.selected)
            .reduce((sum, sub) => sum + sub.price, 0);
          return {
            ...module,
            subModules: processedSubModules,
            totalPrice: calculatedTotalPrice,
            selected:
              selectedSubIds.size > 0 || matchingEnterpriseModule !== undefined,
          };
        });
        processedModules.forEach((module) => {
          let subMap = allSubPrices.current.get(module.moduleId);
          if (!subMap) {
            subMap = new Map();
            allSubPrices.current.set(module.moduleId, subMap);
          }
          module.subModules.forEach((sub) => {
            subMap!.set(sub.subModuleId, sub.price);
          });
        });
        setPriceUpdateKey((prev) => prev + 1);
        setModules(processedModules);
      }
      if (res.rcode !== 200) {
        setResponseData(res);
        setIsApiFailureOpen(true);
      }
    } catch (error) {
      console.error("Error fetching enterprise modules:", error);
    }
  };

  useEffect(() => {
    getDefaultModulesApi();
    getAllBusinessNatureApi();
    getBusinessNatureWiseApi(null);
  }, []);

  return (
    <div className="module-selection-container">
      <div className="module-selection-header-wrapper">

      <h1 className="module-selection-title">
        {STRINGS.CUSTOMIZE_MODULES_TEXT}
      </h1>
      <p className="module-selection-description">
        {STRINGS.CUSTOMIZE_SOFTWARE_TEXT}
      </p>
</div>
      <DefaultSelectedModules modules={moduleRows} />

      <ModuleSelectionHeader
        isChipsVisible
        isAlertVisible
        isCollapseVisible
        chips={businessNature}
        onSearch={handleSearch}
        collapsed={allCollapsed}
        selectedChips={selectedChips}
        onChipClick={handleChipClick}
        onCollapseClick={handleCollapseClick}
        handleAllSelect={handleSelectAllModules}
        moduleData={modules}
        allSelected={allSelected}
      />

      {displayedModules.length > 0 ? (
        displayedModules.map((module) => (
          <ModuleSelectionList
            key={module.moduleId}
            moduleTitle={module.moduleName}
            ModulesList={[module]}
            allCollapsed={allCollapsed}
            onChange={handleModuleChange}
          />
        ))
      ) : (
        <div className="noData">
          <EmptyTable />
        </div>
      )}

      <ModuleSelectionFooter
        totalPrice={totalPrice}
        onSaveContinue={onSaveContinue}
        onSkip={onSkip}
      />
      
    </div>
  );
};

export default ModuleSelection;