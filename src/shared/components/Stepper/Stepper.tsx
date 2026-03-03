// src/components/Stepper.tsx
import React from "react";
import "./Stepper.css";
import { GreenCheck } from "../../utilities/assets/shared.assets";

type Step = {
  title: string;
  id: string;
};

type StepperProps = {
  steps: Step[];
  currentStep: number; // starts from 0
  goToStep: (stepId: string) => void; // Function to navigate to a specific step
  enableStepClick?: boolean; // Optional prop to enable step click functionality
};

const Stepper: React.FC<StepperProps> = ({
  steps,
  currentStep,
  goToStep,
  enableStepClick = true,
}) => {
  return (
    <div className="stepper">
      {steps.map((step, index) => {
        const isStepperCompleted = index < currentStep;
        const isActive = index === currentStep;

        const stepStatusClass = isStepperCompleted
          ? "StepperCompleted"
          : isActive
          ? "active"
          : "default";

        // const handleStepClick = () => {
        //   if (enableStepClick) {
        //     goToStep(step.id);
        //   }
        // };

        return (
          <div
            className="step-container"
            key={index}
            // onClick={handleStepClick}
            // style={{ cursor: enableStepClick ? "pointer" : "default" }}
          >
            <div style={{ width: "100%" }}>
              <div className={`step-icon ${stepStatusClass}`}>
                {isStepperCompleted ? (
                  <img src={GreenCheck} alt="StepperCompleted" />
                ) : (
                  <span>{index + 1}</span>
                )}
              </div>
              <div className={`step-line ${stepStatusClass}`} />
            </div>

            <div className={`step-label ${stepStatusClass}`}>{step.title}</div>
          </div>
        );

    })}
    </div>
  );
};

export default Stepper;