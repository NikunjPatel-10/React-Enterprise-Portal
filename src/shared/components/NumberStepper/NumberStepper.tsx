import React from "react";
import "./NumberStepper.css";
import { Minus, Plus } from "../../utilities/assets/shared.assets";

interface NumberStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  label?: string;
  required?: boolean;
}

const NumberStepper: React.FC<NumberStepperProps> = ({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  label,
  required,
}) => {
  const decrease = () => {
    if (!disabled && value > min) {
      onChange(value - step);
    }
  };

  const increase = () => {
    if (!disabled && value < max) {
      onChange(value + step);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;

    // Allow empty input temporarily
    if (val.trim() === "") {
      onChange(undefined as any);
      return;
    }

    const num = Number(val);

    if (!isNaN(num)) {
      // Clamp within min/max
      const finalValue = Math.min(Math.max(num, min), max);
      onChange(finalValue);
    }
  };

  const handleBlur = () => {
    // If empty on blur → set min
    if (value === undefined || value === null || value === ("" as any)) {
      onChange(min);
    }
  };

  return (
    <div className="number-stepper-container">
      {label && (
        <label className="stepper-label">
          {label} {required && <span className="required">*</span>}
        </label>
      )}

      <div className={`stepper-wrapper ${disabled ? "disabled" : ""}`}>
        {/* Minus */}
        <button
          type="button"
          className="stepper-button"
          onClick={decrease}
          disabled={disabled || value <= min}
        >
          <img src={Minus} alt="minus" width={20} height={20} />
        </button>

        {/* Editable Input */}
        <input
          type="number"
          className="stepper-input"
          value={value ?? ""}
          onChange={handleInputChange}
          onBlur={handleBlur}
          disabled={disabled}
          min={min}
          max={max}
        />

        {/* Plus */}
        <button
          type="button"
          className="stepper-button"
          onClick={increase}
          disabled={disabled || value >= max}
        >
          <img src={Plus} alt="plus" width={20} height={20} />
        </button>
      </div>
    </div>
  );
};

export default NumberStepper;
