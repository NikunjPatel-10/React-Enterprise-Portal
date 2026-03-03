import { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./ModuleConfig.css";
import ModuleSelection from "./ModuleSelection/ModuleSelection";
import Stepper from "../../shared/components/Stepper/Stepper";
import PriceSelection from "./PriceSelection/PriceSelection";
import Button from "../../shared/components/Buttons/Button";
import DefaultModulesSection from "./DefaultModules/DefaultModules";
import axiosInstance, { endpoints } from "../../utils/axios.ts";
import {
  ModuleSelectionProvider,
  useModuleSelection,
} from "./ModuleSelection/ModuleSelectionContext.tsx";
import ApiFailurePopup from "../../shared/components/Popups/ApiFailurePopup/ApiFailurePopup.tsx";
import { unlockScroll } from "../../shared/utilities/functions/scrollLock.ts";

const ModuleConfig = () => {
  return (
    <ModuleSelectionProvider>
      <ModuleConfigContent />
    </ModuleSelectionProvider>
  );
};

const ModuleConfigContent = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [showModuleSelection, setShowModuleSelection] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [timePeriod, setTimePeriod] = useState<string | undefined>();
  const [isApiFailureOpen, setIsApiFailureOpen] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [selectedModulesForState, setSelectedModulesForState] = useState<[]>([]);

  const navigate = useNavigate();
  const location = useLocation();
  const isInitialMount = useRef(true);
  const { getFormattedSelections, clearSelections, updateModuleSelection } = useModuleSelection();

  // Set initial step from location.state
  useEffect(() => {
    if (location?.state?.currentStep) setCurrentStep(location.state.currentStep);
  }, [location]);

  // Fetch modules from getEnterPriceModule API and set non-default modules
  useEffect(() => {
    fetchModules();
  }, []);
    const fetchModules = async () => {
        setIsLoading(true);
        try {
            const response = await axiosInstance.post(endpoints.moduleData.getEnterPriceModules, {
                timePeriod: timePeriod || "Monthly", // Default to "Monthly" if undefined
            });
            const res = response.data;

            if (res.rcode === 200) {
                const moduleList = res.rdata;
                // Transform and filter non-default modules (isDefault=false)
                const nonDefaultModules = moduleList
                    .filter((module: any) => !module.isDefault)
                    .map((module: any) => ({
                        moduleId: module.moduleId,
                        moduleName: module.moduleName,
                        moduleDescription: module.moduleDescription,
                        isDefault: module.isDefault,
                        subModules: module.subModules.map((sub: any) => ({
                            subModuleId: sub.subModuleId,
                            subModuleName: sub.subModuleName,
                            subModuleDescription: sub.subModuleDescription,
                            price: sub.price,
                        })),
                        totalPrice: module.totalPrice,
                    }));
                console.log("processSaveModulesApi: isSkipButtonClicked::", nonDefaultModules);
                setSelectedModulesForState(nonDefaultModules);
                // Update ModuleSelectionContext with non-default module selections
                nonDefaultModules.forEach((module: any) => {
                    const subModuleIds = new Set(module.subModules.map((sub: any) => sub.subModuleId));
                    updateModuleSelection(module.moduleId, subModuleIds);
                });
            } else {
                setResponseData(res);
                setIsApiFailureOpen(true);
            }
        } catch (error) {
            console.error("Error fetching modules:", error);
            setIsApiFailureOpen(true);
        } finally {
            setIsLoading(false);
        }
    };

  // Helper to get step info
  const getCurrentStepInfo = useCallback(() => {
    const steps = [
      { id: "0", title: "Module Selection" },
      { id: "1", title: "Price" },
    ];
    const currentIndex = currentStep;
    return { currentIndex, steps };
  }, [currentStep]);

  // Update history with replace: true
  const updateHistory = useCallback(
    (stepId: number, moduleSelection: boolean) => {
      navigate(location.pathname, {
        state: { ...location.state, currentStep: stepId, showModuleSelection: moduleSelection },
      });
    },
    [navigate, location.pathname, location.state]
  );

  // Go to next step or sub-state
  const nextStep = useCallback(
    async (onNext?: () => Promise<void>) => {
      const { currentIndex, steps } = getCurrentStepInfo();
      if (currentIndex === 0 && !showModuleSelection) {
        console.log("nextStep: showing ModuleSelection");
        setShowModuleSelection(true);
        updateHistory(0, true);
      } else if (currentIndex === 0 && showModuleSelection && currentIndex < steps.length - 1) {
        console.log("nextStep: moving to step 1");
        if (onNext) await onNext();
        setCurrentStep(1);
        setShowModuleSelection(false);
        updateHistory(1, false);
      } else {
        console.log("nextStep: at last step, no action");
      }
    },
    [getCurrentStepInfo, showModuleSelection, updateHistory]
  );

  // Go to previous step or sub-state
  const prevStep = useCallback(
    async (onPrevious?: () => Promise<void>) => {
      const { currentIndex } = getCurrentStepInfo();
      if (currentIndex === 1) {
        console.log("prevStep: moving to step 0, ModuleSelection");
        if (onPrevious) await onPrevious();
        setCurrentStep(0);
        setShowModuleSelection(true);
        updateHistory(0, true);
      } else {
        console.log("prevStep: at step 0 (ModuleSelection or DefaultModules), no action");
      }
    },
    [getCurrentStepInfo, showModuleSelection, updateHistory]
  );

  // Go to specific step (for Stepper)
  const goToStep = useCallback(
    (stepId: string) => {
      console.log("goToStep: stepId", stepId);
      const newStep = parseInt(stepId);
      setCurrentStep(newStep);
      setShowModuleSelection(newStep === 0);
      updateHistory(newStep, newStep === 0);
    },
    [updateHistory]
  );

  // Handle popstate for browser back
  const handlePopState = useCallback(
    async (event: PopStateEvent) => {
      console.log("handlePopState: triggered, currentStep:", currentStep, "showModuleSelection:", showModuleSelection);
      event.preventDefault();
      await prevStep();
      window.history.go(1);
    },
    [currentStep, showModuleSelection, prevStep]
  );

  // Save modules API
   const processSaveModulesApi = async (isSkipButtonClicked: boolean): Promise<void> => {
       setIsLoading(true);
    if (isSkipButtonClicked) {
      clearSelections();
      selectedModulesForState.forEach((value: any) => {
        let subModuleList: Set<string> = new Set<string>();
        value.subModules.forEach((subModule: any) => {
          subModuleList.add(subModule.subModuleId);
        });
        updateModuleSelection(value.moduleId, subModuleList);
      });
      setIsLoading(false);
        console.log("processSaveModulesApi: isSkipButtonClicked:", isSkipButtonClicked);
        console.log("processSaveModulesApi: isSkipButtonClicked:", selectedModulesForState);
        if(selectedModulesForState.length === 0){
            const response = await axiosInstance.post(endpoints.moduleData.moduleSelection, {"modules": []});
            const res = response.data;
            console.log("processSaveModulesApi: isSkipButtonClicked::", res);
        }
        await nextStep(() => Promise.resolve());

        return;
    }

    try {
      const selectionData = getFormattedSelections();
      console.log("Sending data to API:", selectionData);

      const payload = selectionData;

      const response = await axiosInstance.post(endpoints.moduleData.moduleSelection, payload);
      const res = response.data;

      if (res.rcode !== 200) {
        setResponseData(res);
        setIsApiFailureOpen(true);
      }

      setIsLoading(false);
      await nextStep(() => Promise.resolve());
    } catch (error) {
      setIsLoading(false);
      console.error("Error saving modules:", error);
      setIsApiFailureOpen(true);
    }
  };

  // Scroll to top on step change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentStep, showModuleSelection]);

  // Add popstate listener
  useEffect(() => {
    console.log("useEffect: adding popstate listener");
    window.addEventListener("popstate", handlePopState);
    return () => {
      console.log("useEffect: removing popstate listener");
      window.removeEventListener("popstate", handlePopState);
    };
  }, [handlePopState]);

  // Initial history setup
  useEffect(() => {
    if (isInitialMount.current && !window?.history?.state?.usr?.currentStep) {
      isInitialMount.current = false;
      console.log("useEffect: initializing history with step", currentStep, "showModuleSelection", showModuleSelection);
      window.history.replaceState(
        { currentStep, showModuleSelection },
        "",
        location.pathname
      );
      updateHistory(currentStep, showModuleSelection);
    }
  }, [location.pathname, updateHistory, currentStep, showModuleSelection]);

  return (
    <div className="module-config-container">
      <div className="module-config-header">
        <Stepper
          steps={[
            { title: "Module Selection", id: "0" },
            { title: "Price", id: "1" },
          ]}
          currentStep={currentStep}
          goToStep={goToStep}
          enableStepClick={false}
        />
      </div>
      {currentStep === 0 && !showModuleSelection && <DefaultModulesSection />}
      {currentStep === 0 && showModuleSelection ? (
        <ModuleSelection
          onSaveContinue={() => processSaveModulesApi(false)}
          onSkip={() => processSaveModulesApi(true)}
          timePeriod={timePeriod}
        />
      ) : (
        currentStep === 1 && (
          <PriceSelection
            setSelectedModulesForState={setSelectedModulesForState}
            setCurrentStep={(step, period) => {
              unlockScroll();
              setShowModuleSelection(true);
              setCurrentStep(step);
              if (period) setTimePeriod(period);
              updateHistory(step, step === 0);
            }}
          />
        )
      )}
      {currentStep === 0 && !showModuleSelection && (
        <div className="default-modules-footer-wrapper">
          <Button
            variant="primary"
            className="footer-button"
            onClick={() => nextStep()}
          >
            Proceed to Select Add-Ons
          </Button>
        </div>
      )}
      <ApiFailurePopup
        isOpen={isApiFailureOpen}
        onClose={() => setIsApiFailureOpen(false)}
        responseData={responseData}
      />
    </div>
  );
};

export default ModuleConfig;