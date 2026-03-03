import React, {useState, useMemo, useEffect} from 'react';
import {useLocation, useNavigate} from 'react-router-dom';

import ModuleSelectionHeader from '../ModuleSelectionList/components/ModuleSelectionHeader/ModuleSelectionHeader';
import ModuleSelectionList from '../ModuleSelectionList/ModuleSelectionList';
import ModuleSelectionFooter from '../ModuleSelectionList/components/ModuleSelectionFooter/ModuleSelectionFooter';
import {DefaultModuleResponseModel, Module} from "../../../../../core/utilities/model/default_module_model.tsx";
import {BusinessNature, BusinessNatureResponse} from "../../../../../core/utilities/model/BusinessNatureModel.ts";
import axiosInstance, {endpoints} from "../../../../../utils/axios.ts";
import {ModuleSelectionProvider} from "../../ModuleSelectionContext.tsx";

const EditModuleSelection: React.FC = (onSaveContinue: any) => {
  const navigate = useNavigate();
  const location = useLocation();
  const {timePeriod} = location.state as {
    timePeriod: any;
  } || {};
  const [allCollapsed, setAllCollapsed] = useState<boolean>(true);
  const [selectedChips, setSelectedChips] = useState<string[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [originalModules, setOriginalModules] = useState<Module[]>([]);
  const [businessNature, setBusinessNature] = useState<BusinessNature[]>([]);

  const totalPrice = useMemo(() => {
    return modules.reduce((sum, module) => {
      if (module.subModules.every(sub => sub.selected)) {
        return sum + module.totalPrice;
      }
      const subModulesSum = module.subModules
          .filter(sub => sub.selected)
          .reduce((subSum, sub) => subSum + sub.price, 0);
      return sum + subModulesSum;
    }, 0);
  }, [modules]);

  const handleCollapseClick = () => {
    setAllCollapsed(!allCollapsed);
  };

  const handleChipClick = (chip: string) => {
    const selected = selectedChips.includes(chip) ? [] : [chip];
    setSelectedChips(selected);
    getBusinessNatureWiseApi(selected[0] || null);
  };

  const handleModuleChange = (updatedModule: Module) => {
    setModules(prev =>
        prev.map(mod => (mod.moduleId === updatedModule.moduleId ? updatedModule : mod))
    );
  };

  const getAllBusinessNatureApi = async (): Promise<void> => {
    try {
      const response = await axiosInstance.get(endpoints.moduleData.businessNature);
      const res: BusinessNatureResponse = response.data;
      if (res.rcode === 200) {
        setBusinessNature(res.rdata);
      }
    } catch (error) {
      console.error('Error fetching business nature:', error);
    }
  };

  const getBusinessNatureWiseApi = async (businessNatureId: string | null): Promise<void> => {
    try {
      const response = await axiosInstance.post(endpoints.moduleData.module, {
        businessNatureId: businessNatureId,
        moduleCheck: "ALL",
        moduleId: null,
        search: null
      });

      const res: DefaultModuleResponseModel = response.data;
      if (res.rcode === 200) {
        const moduleList = res.rdata.filter(module => !module.isDefault);
        getEnterPriceModule(moduleList).then(r => console.log("r",r));
      }
    } catch (error) {
      console.error('Error fetching business-wise modules:', error);
    }
  };

  const getEnterPriceModule = async (data: Module[]): Promise<void> => {
    try {
      const response = await axiosInstance.post(endpoints.moduleData.getEnterPriceModules, {
        "timePeriod": timePeriod
      });
      const res: DefaultModuleResponseModel = response.data;

      if (res.rcode === 200) {
        const enterpriseModules = res.rdata.filter(module => !module.isDefault);
        const processedModules = data.map(module => {
          const matchingEnterpriseModule = enterpriseModules.find(
              enterpriseModule => enterpriseModule.moduleId === module.moduleId
          );
          const processedSubModules = module.subModules.map(subModule => {
            const matchingSubModule = matchingEnterpriseModule?.subModules.find(
                enterpriseSubModule => enterpriseSubModule.subModuleId === subModule.subModuleId
            );

            return {
              ...subModule,
              selected: matchingSubModule !== undefined,
              price: matchingSubModule?.price || subModule.price
            };
          });
          const calculatedTotalPrice = processedSubModules.reduce((sum, sub) => sum + sub.price, 0);
          return {
            ...module,
            subModules: processedSubModules,
            totalPrice: calculatedTotalPrice,
            selected: matchingEnterpriseModule !== undefined
          };
        });
        setModules(processedModules);
        setOriginalModules(processedModules); // for search reference
      }
    } catch (error) {
      console.error('Error fetching enterprise modules:', error);
    }
  };

  const handleSearch = (searchTerm: string) => {
    if (!searchTerm.trim()) {
      setModules(originalModules); // Reset when search field is cleared
      return;
    }
    const filtered = originalModules.filter(module =>
        module.moduleName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        module.subModules.some(subModule =>
            subModule.subModuleName.toLowerCase().includes(searchTerm.toLowerCase())
        )
    );
    console.log("filtered", filtered);
    setModules(filtered);
  };

  useEffect(() => {
    getAllBusinessNatureApi().then(r => console.log("r",r));
    getBusinessNatureWiseApi(null).then(r => console.log("r",r));
  }, []);

  const onSkip = () => {
    navigate(-1); // go back
  };

  // Function to save module selections and handle API call
  const processSaveModulesApi = async () => {
    // Create formatted data from modules
    const selectedModulesData = {
      modules: modules.flatMap(module =>
          module.subModules
              .filter(subModule => subModule.selected)
              .map(subModule => ({
                moduleId: module.moduleId,
                subModuleId: subModule.subModuleId
              }))
      )
    };

    try {
      // Make API call with the formatted data
      const response = await axiosInstance.post(endpoints.moduleData.moduleSelection, selectedModulesData);
      const res = response.data;

      if (res.rcode === 200) {
        navigate(-1); // Navigate back on success
      } else {
        console.error('Error in API response:', res.displayMessage);
      }
    } catch (error) {
      console.error('Error saving modules:', error);
    }
  };

  const moduleSelectionContent = (
      <div className="module-selection-container" style={{ padding: '0 24px 110px 24px' }}>
        <h1 className="module-selection-title">Customize modules based on your business domain</h1>
        <p className="module-selection-description">
          Customize your software by selecting modules that fit your business needs, enhancing functionality and streaming operations.
        </p>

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
        />

        {modules && modules.length > 0 && (
            modules.map((module, idx) => (
                <ModuleSelectionList
                    key={idx}
                    moduleTitle={module.moduleName}
                    ModulesList={[module]}
                    allCollapsed={allCollapsed}
                    onChange={handleModuleChange}
                />
            ))
        )}

        <ModuleSelectionFooter
            totalPrice={totalPrice}
            onSaveContinue={processSaveModulesApi}
            onSkip={onSkip}
        />
      </div>
  );

  // Wrap the entire component with ModuleSelectionProvider
  return (
      <ModuleSelectionProvider>
        {moduleSelectionContent}
      </ModuleSelectionProvider>
  );
};

export default EditModuleSelection;