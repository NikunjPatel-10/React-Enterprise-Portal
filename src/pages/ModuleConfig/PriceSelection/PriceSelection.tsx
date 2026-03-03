import { useState } from "react";
import PricingSummary from "./components/PriceSummary/PriceSummary";
import PricingPlans from "./components/PricingPlans/PricingPlans";
import PricingFooter from "./components/PricingFooter/PricingFooter";
import GreetingPopup from "../../../shared/components/Popups/GreetingPopup/GreetingPopup.tsx";
import axiosInstance, { endpoints } from "../../../utils/axios.ts";
import { DefaultModuleResponseModel } from "../../../core/utilities/model/default_module_model.tsx";
import { PricingFeature } from "../../../shared/utilities/model/pricingPlan";
import { useNavigate } from "react-router-dom";

interface PriceSelectionProps {
  setCurrentStep: (step: number) => void;
    setSelectedModulesForState: any;
}

const PriceSelection: React.FC<PriceSelectionProps> = ({ setCurrentStep,setSelectedModulesForState }) => {
  const navigate = useNavigate();
  const [dataApi, setDataApi] = useState({});
  const [loading, setLoading] = useState(false);
  const [selectedCycle, setSelectedCycle] = useState<
    "monthly" | "quarterly" | "yearly"
  >("monthly");
  const [billingData, setBillingData] = useState<PricingFeature[]>([]);

console.log("selectedModules", setSelectedModulesForState)

  const handleSelectStart = () => {
      navigate("/terms-and-conditions",{ state: { dataApi: dataApi } });
  };
  const handleBack = () => {
    setCurrentStep(0);
  };


  return (
    <div>
      <PricingSummary
        setDataApi={setDataApi}
        selectedCycle={selectedCycle}
        setSelectedCycle={setSelectedCycle}
        setBillingData={setBillingData}
        setCurrentStep={setCurrentStep}
        setSelectedModulesForState={setSelectedModulesForState}
      />
     {billingData && billingData.length > 0 &&
      <PricingPlans
        features={billingData}
        selectedCycle={selectedCycle}
        setSelectedCycle={setSelectedCycle}
      />
     }
      <PricingFooter
        onselectstart={handleSelectStart}
        onBack={handleBack}
        disabled={loading}
      />
    
    </div>
  );
};

export default PriceSelection;
