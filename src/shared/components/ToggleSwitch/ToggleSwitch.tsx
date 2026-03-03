import React from "react";
import "./ToggleSwitch.css";

interface ToggleSwitchProps {
  value: boolean;
  onChange: (value: boolean) => void;
  trueLabel?: string;
  falseLabel?: string;
  disabled?: boolean;
  label?: string;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  value,
  onChange,
  trueLabel = "Yes",
  falseLabel = "No",
  disabled = false,
  label,
}) => {

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onChange(!value);
    }
  };

  return (
    <div className="toggle-switch-container">
      <div>
        {label && <label className="toggle-label">{label}</label>}
      </div>

      <div
       className={`toggle-wrapper ${disabled ? "disabled" : ""}`}
       tabIndex={disabled ? -1 : 0}    
       role="switch"                 
       aria-checked={value}            
       onClick={() => !disabled && onChange(!value)}
       onKeyDown={handleKeyDown}       // <-- keyboard toggle support
      >
        <div className={`toggle-button ${value ? "left" : "right"}`}>
          {value ? trueLabel : falseLabel}
        </div>
        <div className="toggle-labels">
          <span className={!value ? "inactive" : "active"}>{trueLabel}</span>
          <span className={value ? "inactive" : "active"}>{falseLabel}</span>
        </div>
      </div>
    </div>
  );
};

export default ToggleSwitch;
