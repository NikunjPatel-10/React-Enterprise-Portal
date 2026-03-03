import React from 'react';
import './Chip.css';

interface ChipProps {
  label: string;
  onDelete?: () => void;
  variant?: 'filled' | 'outlined';
  size?: 'small' | 'medium';
  disabled?: boolean;
}

const Chip: React.FC<ChipProps> = ({
  label,
  onDelete,
  variant = 'filled',
  size = 'medium',
  disabled = false,
}) => {
  return (
    <div
      className={`custom-chip ${variant} ${size} ${disabled ? 'disabled' : ''}`}
      title={label}
    >
      <span className="chip-label">{label}</span>
      {onDelete && !disabled && (
        <button
          type="button"
          className="chip-delete"
          onClick={onDelete}
          aria-label={`Remove ${label}`}
        >
          ✕
        </button>
      )}
    </div>
  );
};

export default Chip;
