import React, { useState, useRef, useEffect } from 'react';
import './StatusDropdown.css';
import { BlackDownArrow } from '../../utilities/assets/shared.assets';

interface StatusDropdownProps {
  value: string;
  options: string[];
  onChange: (value: string) => void;
}

const StatusDropdown: React.FC<StatusDropdownProps> = ({ value, options, onChange }) => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const toggleDropdown = () => setOpen(!open);

  const handleClickOutside = (event: MouseEvent) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
      setOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getColorClass = (status: string) => status.toLowerCase().replace(/\s/g, '-');

  return (
    <div className="status-dropdown-wrapper" ref={dropdownRef}>
      <div
        className={`status-dropdown ${getColorClass(value)}`}
        onClick={toggleDropdown}
      >
        <span>{value}</span>
        <span className="arrow">
            <img src={BlackDownArrow} alt="arrow" width={16} height={16} />
        </span>
      </div>
      {open && (
        <div className="dropdown-menu">
          {options.map((option) => (
            <div
              key={option}
              className={`dropdown-item ${getColorClass(option)}`}
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
            >
              {option}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StatusDropdown;
