import React, { useState, useMemo, useEffect } from "react";
import "./UpdateModules.css";
import ModuleSelectionHeader from "../../../ModuleConfig/ModuleSelection/components/ModuleSelectionList/components/ModuleSelectionHeader/ModuleSelectionHeader";
import ModuleSelectionList from "../../../ModuleConfig/ModuleSelection/components/ModuleSelectionList/ModuleSelectionList";
import Button from "../../../../shared/components/Buttons/Button";
import axiosInstance, { endpoints } from "../../../../utils/axios.ts";
import {
  DefaultModuleResponseModel,
  Module,
  SubModule,
} from "../../../../core/utilities/model/default_module_model.tsx";
import { useLocation, useNavigate } from "react-router-dom";


const UpdateModules: React.FC = () => {
  const location = useLocation();
  const billingSummary = location.state;
  const [allCollapsed, setAllCollapsed] = useState<boolean>(true);
  const [selectedChips, setSelectedChips] = useState<string[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [customizedModules, setCustomizedModules] = useState<Module[]>([]);
  const [newlyAddedModuleList, setNewlyAddedModuleList] = useState<Module[]>(
    []
  );
  const [originalModules, setOriginalModules] = useState<Module[]>([]);
  const [originalCustomizedModules, setOriginalCustomizedModules] = useState<
    Module[]
  >([]);
  const [isApiFailureOpen, setIsApiFailureOpen] = useState(false);
const [responseData,setResponseData] = useState<any>(null);

  const totalPrice = useMemo(() => {
    // Calculate price for regular modules (Others section)
    const regularModulesPrice = modules.reduce((sum, module) => {
      // Check if this module is in newlyRemovedModuleList
      const isInNewlyRemoved =
        billingSummary?.billingSummary?.newlyRemovedModuleList?.some(
          (m: Module) => m.moduleId === module.moduleId
        );

      if (isInNewlyRemoved) {
        // For removed modules, use carryForwardAmount instead of price
        const subModulesSum = module.subModules
          .filter((sub: SubModule) => sub.selected)
          .reduce((subSum, sub) => subSum + (sub.carryForwardAmount || 0), 0);
        return sum + subModulesSum;
      } else if (module.subModules.every((sub) => sub.selected)) {
        // If all submodules are selected, use the module's total price
        return sum + module.totalPrice;
      } else {
        // Otherwise, sum up the prices of selected submodules
        const subModulesSum = module.subModules
          .filter((sub) => sub.selected)
          .reduce((subSum, sub) => subSum + sub.price, 0);
        return sum + subModulesSum;
      }
    }, 0);

    // Calculate price for customized modules
    const customizedModulesPrice = customizedModules.reduce((sum, module) => {
      // Check if this module is in newlyAddedModuleList
      const isInNewlyAdded =
        billingSummary?.billingSummary?.newlyAddedModuleList?.some(
          (m: Module) => m.moduleId === module.moduleId
        );

      if (isInNewlyAdded) {
        // For newly added modules, use payableAmount instead of price
        const subModulesSum = module.subModules
          .filter((sub: SubModule) => sub.selected)
          .reduce((subSum, sub) => subSum + (sub.payableAmount || 0), 0);
        return sum + subModulesSum;
      } else if (module.subModules.every((sub) => sub.selected)) {
        // If all submodules are selected, use the module's total price
        return sum + module.totalPrice;
      } else {
        // Otherwise, sum up the prices of selected submodules
        const subModulesSum = module.subModules
          .filter((sub) => sub.selected)
          .reduce((subSum, sub) => subSum + sub.price, 0);
        return sum + subModulesSum;
      }
    }, 0);

    return regularModulesPrice + customizedModulesPrice;
  }, [modules, customizedModules, billingSummary]);

  const handleCollapseClick = () => {
    setAllCollapsed(!allCollapsed);
  };

  const handleChipClick = (chip: string) => {
    setSelectedChips((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]
    );
  };

  const handleModuleChange = (updatedModule: Module) => {
    console.log("updatedModule", updatedModule);

    // Check if the updated module is a customized module
    const isCustomizedModule = customizedModules.some(
      (mod) => mod.moduleId === updatedModule.moduleId
    );
    console.log("isCustomizedModule", isCustomizedModule);

    if (isCustomizedModule) {
      // Update customized modules
      setCustomizedModules((prev) =>
        prev.map((mod) =>
          mod.moduleId === updatedModule.moduleId ? updatedModule : mod
        )
      );
    } else {
      // Update regular modules
      setModules((prev) =>
        prev.map((mod) =>
          mod.moduleId === updatedModule.moduleId ? updatedModule : mod
        )
      );

      // Check if this module has any selected submodules
      const hasSelectedSubmodules = updatedModule.subModules.some(
        (sub) => sub.selected
      );

      if (hasSelectedSubmodules) {
        // Check if this module is already in newlyAddedModuleList
        const moduleIndex = newlyAddedModuleList.findIndex(
          (mod) => mod.moduleId === updatedModule.moduleId
        );

        if (moduleIndex === -1) {
          // Module not in list, add it with only selected submodules
          const moduleWithSelectedSubmodules = {
            ...updatedModule,
            subModules: updatedModule.subModules.filter((sub) => sub.selected),
          };
          setNewlyAddedModuleList((prev) => [
            ...prev,
            moduleWithSelectedSubmodules,
          ]);
        } else {
          // Module already in list, update it
          setNewlyAddedModuleList((prev) =>
            prev.map((mod) => {
              if (mod.moduleId === updatedModule.moduleId) {
                return {
                  ...updatedModule,
                  subModules: updatedModule.subModules.filter(
                    (sub) => sub.selected
                  ),
                };
              }
              return mod;
            })
          );
        }
      } else {
        // No selected submodules, remove module from newlyAddedModuleList if it exists
        setNewlyAddedModuleList((prev) =>
          prev.filter((mod) => mod.moduleId !== updatedModule.moduleId)
        );
      }
    }
  };

  useEffect(() => {
    getModulesListApi().then((r) => console.log("r", r));

    if (
      billingSummary &&
      billingSummary.billingSummary.enterpriseSelectedModulesList
    ) {
      // Get non-default modules from enterpriseSelectedModulesList for "Customized Modules" section
      // As per requirement, we only show modules where isDefault === false
      const customizedFromSelected =
        billingSummary.billingSummary.enterpriseSelectedModulesList
          .filter((module: Module) => !module.isDefault)
          .map((module: Module) => ({
            ...module,
            id: module.moduleId,
            name: module.moduleName,
            description: module.moduleDescription,
            subModules: module.subModules.map((sub: SubModule) => ({
              ...sub,
              id: sub.subModuleId,
              name: sub.subModuleName,
              description: sub.subModuleDescription,
              selected: true, // Set selected to true by default
            })),
          }));

      // Get newly added modules for "Customized Modules" section
      // We only include non-default modules as per the requirement
      const newlyAdded = billingSummary.billingSummary.newlyAddedModuleList
        ? billingSummary.billingSummary.newlyAddedModuleList
            .filter((module: Module) => !module.isDefault)
            .map((module: Module) => ({
              ...module,
              id: module.moduleId,
              name: module.moduleName,
              description: module.moduleDescription,
              subModules: module.subModules.map((sub: SubModule) => ({
                ...sub,
                id: sub.subModuleId,
                name: sub.subModuleName,
                description: sub.subModuleDescription,
                selected: true, // Set selected to true by default
                payableAmount: sub.payableAmount || 0,
                carryForwardAmount: sub.carryForwardAmount || 0,
              })),
            }))
        : [];
      console.log("newlyAdded", newlyAdded);

      // Combine both lists for customized modules, excluding modules that are in both
      // enterpriseSelectedModulesList and newlyRemovedModuleList
      const filteredCustomizedModules = [
        ...customizedFromSelected,
        ...newlyAdded,
      ].filter((module: Module) => {
        const isInNewlyRemoved =
          billingSummary.billingSummary.newlyRemovedModuleList.some(
            (m: Module) =>
              m.moduleId === module.moduleId &&
              m.subModules.some((s: SubModule) =>
                module.subModules.some(
                  (ms: SubModule) => ms.subModuleId === s.subModuleId
                )
              )
          );
        return !isInNewlyRemoved;
      });
      setCustomizedModules(filteredCustomizedModules);
      setOriginalCustomizedModules(filteredCustomizedModules);

      // Set newlyAddedModuleList for later use
      if (billingSummary.billingSummary.newlyAddedModuleList) {
        setNewlyAddedModuleList(
          billingSummary.billingSummary.newlyAddedModuleList
        );
      }
    }
  }, []);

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
        const allAvailableModules: Module[] = res.rdata;

        // We're only showing non-default modules as per the requirement
        // This means we don't include any modules where isDefault === true
        const defaultModules: Module[] = [];

        // Get modules that are not in enterpriseSelectedModulesList and are not default
        const notIncludedModules = findMissingModules(
          allAvailableModules,
          billingSummary.billingSummary.enterpriseSelectedModulesList
        ).filter((module) => !module.isDefault);

        // Get newly removed modules for "Others" section that are not default
        const newlyRemoved = billingSummary.billingSummary
          .newlyRemovedModuleList
          ? billingSummary.billingSummary.newlyRemovedModuleList
              .filter((module: Module) => !module.isDefault)
              .map((module: Module) => ({
                ...module,
                id: module.moduleId,
                name: module.moduleName,
                description: module.moduleDescription,
                subModules: module.subModules.map((sub: SubModule) => ({
                  ...sub,
                  id: sub.subModuleId,
                  name: sub.subModuleName,
                  description: sub.subModuleDescription,
                  selected: false, // Set selected to false by default for removed modules
                  payableAmount: sub.payableAmount || 0,
                  carryForwardAmount: sub.carryForwardAmount || 0,
                })),
              }))
          : [];
        console.log("newlyRemoved", newlyRemoved);

        // Combine all lists for "Others" section (all non-default modules)
        const combinedModules = [
          ...defaultModules,
          ...notIncludedModules,
          ...newlyRemoved,
        ];
        setModules(combinedModules);
        setOriginalModules(combinedModules);
      }
      if (res.rcode !== 200) {
        setResponseData(res)
        setIsApiFailureOpen(true);
      }
    } catch (error) {
      console.error("Error fetching default modules:", error);
    }
  };

  // Assuming response1 and response2 are already parsed JSON objects
  function findMissingModules(
    fullList: Module[], // from response1 (rdata)
    selectedList: Module[] // from response2 (enterpriseSelectedModulesList)
  ): Module[] {
    const selectedModuleMap = new Map<number, Set<number>>();

    selectedList.forEach((module: Module) => {
      const subModuleIds = new Set<number>(
        module.subModules.map((s: SubModule) => s.subModuleId)
      );
      selectedModuleMap.set(module.moduleId, subModuleIds);
    });

    const missingModules: Module[] = [];

    fullList.forEach((module) => {
      const selectedSubModuleIds = selectedModuleMap.get(module.moduleId);
      if (!selectedSubModuleIds) {
        // Entire module is missing
        missingModules.push(module);
      } else {
        // Some submodules may be missing
        const missingSubModules = module.subModules.filter(
          (sub: SubModule) => !selectedSubModuleIds.has(sub.subModuleId)
        );

        if (missingSubModules.length > 0) {
          missingModules.push({
            ...module,
            subModules: missingSubModules,
            totalPrice: missingSubModules.reduce(
              (acc, sub) => acc + sub.price,
              0
            ),
          });
        }
      }
    });

    return missingModules;
  }

  const navigate = useNavigate();

  const handleSearch = (searchTerm: string) => {
    if (!searchTerm.trim()) {
      // Reset when search field is cleared
      setModules(originalModules);
      setCustomizedModules(originalCustomizedModules);
      return;
    }

    // Filter modules in "Others" section
    const filteredModules = originalModules.filter(
      (module) =>
        module.moduleName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        module.subModules.some((subModule) =>
          subModule.subModuleName
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
        )
    );

    // Filter modules in "Customized Modules" section
    const filteredCustomizedModules = originalCustomizedModules.filter(
      (module) =>
        module.moduleName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        module.subModules.some((subModule) =>
          subModule.subModuleName
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
        )
    );

    setModules(filteredModules);
    setCustomizedModules(filteredCustomizedModules);
  };

  return (
    <div className="update-modules-container">
      <div className="update-modules-wrapper">
        <ModuleSelectionHeader
          onSearch={handleSearch}
          isChipsVisible={false}
          isAlertVisible
          message={!!billingSummary.billingSummary.finalBillingDetails.message}
          messageText={
            billingSummary.billingSummary.finalBillingDetails.message
          }
          isCollapseVisible
          chips={[]}
          collapsed={allCollapsed}
          selectedChips={selectedChips}
          onChipClick={handleChipClick}
          onCollapseClick={handleCollapseClick}
        />
        {customizedModules && customizedModules.length > 0 && (
          <div className="count-row">
            <span>Customized Modules</span>
          </div>
        )}
        {customizedModules &&
          customizedModules.length > 0 &&
          customizedModules.map((module, idx) => {
            // Check if this module is in newlyAddedModuleList
            const isInNewlyAdded =
              billingSummary?.billingSummary?.newlyAddedModuleList?.some(
                (m: Module) => m.moduleId === module.moduleId
              );

            // Calculate the total price for this module
            let modulePrice = module.totalPrice;
            if (isInNewlyAdded) {
              // For newly added modules, use totalPayableAmount if available
              const matchingModule =
                billingSummary?.billingSummary?.newlyAddedModuleList?.find(
                  (m: Module) => m.moduleId === module.moduleId
                );
              if (matchingModule && matchingModule.totalPayableAmount) {
                modulePrice = matchingModule.totalPayableAmount;
              }
            }

            // Create a modified module with the correct price display
            const displayModule = {
              ...module,
              totalPrice: modulePrice,
              // Add a note for newly added modules
              moduleName: isInNewlyAdded
                ? `${module.moduleName} (Newly Added)`
                : module.moduleName,
              // Update submodule prices for display
              subModules: module.subModules.map((sub) => {
                if (isInNewlyAdded) {
                  // For newly added submodules, show payableAmount
                  const matchingModule =
                    billingSummary?.billingSummary?.newlyAddedModuleList?.find(
                      (m: Module) => m.moduleId === module.moduleId
                    );
                  const matchingSubmodule = matchingModule?.subModules?.find(
                    (s: SubModule) => s.subModuleId === sub.subModuleId
                  );
                  if (matchingSubmodule && matchingSubmodule.payableAmount) {
                    return {
                      ...sub,
                      price: matchingSubmodule.payableAmount,
                      subModuleName: `${
                        sub.subModuleName
                      } (Payable: ₹${matchingSubmodule.payableAmount.toFixed(
                        2
                      )})`,
                    };
                  }
                }
                return sub;
              }),
            };

            return (
              <ModuleSelectionList
                key={idx}
                moduleTitle={displayModule.moduleName}
                ModulesList={[displayModule]}
                allCollapsed={allCollapsed}
                onChange={handleModuleChange}
              />
            );
          })}
        {modules && modules.length > 0 && (
          <div className="count-row">
            <span>Others</span>
          </div>
        )}
        {modules &&
          modules.length > 0 &&
          modules.map((module, idx) => {
            // Check if this module is in newlyRemovedModuleList
            const isInNewlyRemoved =
              billingSummary?.billingSummary?.newlyRemovedModuleList?.some(
                (m: Module) => m.moduleId === module.moduleId
              );

            // Calculate the total price for this module
            let modulePrice = module.totalPrice;
            if (isInNewlyRemoved) {
              // For newly removed modules, use totalCarryForwardAmount if available
              const matchingModule =
                billingSummary?.billingSummary?.newlyRemovedModuleList?.find(
                  (m: Module) => m.moduleId === module.moduleId
                );
              if (matchingModule && matchingModule.totalCarryForwardAmount) {
                modulePrice = matchingModule.totalCarryForwardAmount;
              }
            }

            // Create a modified module with the correct price display
            const displayModule = {
              ...module,
              totalPrice: modulePrice,
              // Add a note for newly removed modules
              moduleName: isInNewlyRemoved
                ? `${module.moduleName} (Newly Removed)`
                : module.moduleName,
              // Update submodule prices for display
              subModules: module.subModules.map((sub) => {
                if (isInNewlyRemoved) {
                  // For newly removed submodules, show carryForwardAmount
                  const matchingModule =
                    billingSummary?.billingSummary?.newlyRemovedModuleList?.find(
                      (m: Module) => m.moduleId === module.moduleId
                    );
                  const matchingSubmodule = matchingModule?.subModules?.find(
                    (s: SubModule) => s.subModuleId === sub.subModuleId
                  );
                  if (
                    matchingSubmodule &&
                    matchingSubmodule.carryForwardAmount
                  ) {
                    return {
                      ...sub,
                      price: matchingSubmodule.carryForwardAmount,
                      subModuleName: `${
                        sub.subModuleName
                      } (Carry Forward: ₹${matchingSubmodule.carryForwardAmount.toFixed(
                        2
                      )})`,
                    };
                  }
                }
                return sub;
              }),
            };

            return (
              <ModuleSelectionList
                key={idx}
                moduleTitle={displayModule.moduleName}
                ModulesList={[displayModule]}
                allCollapsed={allCollapsed}
                onChange={handleModuleChange}
              />
            );
          })}
      </div>
      <div className="module-update-footer-wrapper">
        <div className="module-update-price-details">
          <p className="module-update-price">
            <span className="total-price">₹{totalPrice.toFixed(2)}</span>
          </p>
        </div>

        <Button
          variant="primary"
          className="footer-button"
          onClick={() => {
            // Get selected submodule IDs from both regular and customized modules
            const selectedSubmoduleIds = [
              ...modules.flatMap((module) =>
                module.subModules
                  .filter((submodule) => submodule.selected)
                  .map((submodule) => submodule.subModuleId)
              ),
              ...customizedModules.flatMap((module) =>
                module.subModules
                  .filter((submodule) => submodule.selected)
                  .map((submodule) => submodule.subModuleId)
              ),
            ];

            // Print the selected submodule IDs
            console.log("Selected Submodule IDs:", selectedSubmoduleIds);
            console.log("Newly Added Modules:", newlyAddedModuleList);

            const users =
              billingSummary?.billingSummary?.finalBillingDetails
                ?.numberOfUsers || null;
            const branches =
              billingSummary?.billingSummary?.finalBillingDetails
                ?.numberOfBranches || null;
            console.log("users", users, branches);

            navigate("/payment", {
              state: {
                dataApi: { users, branches, selectedSubmoduleIds },
              },
              replace: true,
            });
            // Call the API with selected submodule IDs
          }}
        >
          {"Save & Update"}
        </Button>
      </div>

     
    </div>
  );
};

export default UpdateModules;
