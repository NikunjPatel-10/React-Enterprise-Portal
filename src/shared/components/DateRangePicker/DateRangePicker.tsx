
import React, { useState, useRef, useEffect } from 'react';
import moment, { Moment } from 'moment';
import Input from '../Inputs/Input/Input';
import './DateRangePicker.css';
import { ArrowRightV2 } from '../../utilities/assets/shared.assets';

interface Props {
  label?: string;
  required?: boolean;
  errorMessage?: string;
  disabled?: boolean;
  onChange?: (dates: { startDate: string; endDate: string } | null) => void;
  value?: { startDate: string; endDate: string } | null;
}

const DateRangePicker: React.FC<Props> = ({
  label,
  required,
  errorMessage,
  disabled,
  onChange,
  value,
}) => {
  const [startDate, setStartDate] = useState<Moment | null>(null);
  const [endDate, setEndDate] = useState<Moment | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonthOffset, setCurrentMonthOffset] = useState(0);
  const [hoveredEndDate, setHoveredEndDate] = useState<Moment | null>(null);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputFormat = 'MM/DD/YYYY';
  const displayFormat = 'DD/MM/YYYY';

  // Sync controlled value
  useEffect(() => {
    if (value?.startDate && value?.endDate) {
      const s = moment(value.startDate, inputFormat, true);
      const e = moment(value.endDate, inputFormat, true);
      if (s.isValid() && e.isValid()) {
        setStartDate(s);
        setEndDate(e);
      }
    } else {
      setStartDate(null);
      setEndDate(null);
    }
  }, [value]);

  const handleDateClick = (date: Moment) => {
    if (disabled) return;

    if (!startDate || endDate) {
      setStartDate(date);
      setEndDate(null);
    } else if (date.isBefore(startDate)) {
      setStartDate(date);
    } else {
      setEndDate(date);
      onChange?.({
        startDate: startDate.format(inputFormat),
        endDate: date.format(inputFormat),
      });
      setIsOpen(false);
    }
  };

  const handleClear = () => {
    setStartDate(null);
    setEndDate(null);
    setHoveredEndDate(null);
    onChange?.({
        startDate: "",
        endDate: "",
      });
  };

  const handleClickOutside = (e: MouseEvent) => {
    if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Live range text for header
  const getRangeDisplay = () => {
    const placeholder = 'DD/MM/YYYY';

    if (startDate && endDate) {
      return `${startDate.format(displayFormat)} – ${endDate.format(displayFormat)}`;
    }
    if (startDate && hoveredEndDate) {
      return `${startDate.format(displayFormat)} – ${hoveredEndDate.format(displayFormat)}`;
    }
    if (startDate) {
      return `${startDate.format(displayFormat)} – ${placeholder}`;
    }
    return `Select a date range`;
  };

  const renderCalendar = (monthOffset: number) => {
    const base = moment().add(monthOffset, 'month').startOf('month');
    const startOfWeek = base.clone().startOf('week');
    const endOfWeek = base.clone().endOf('month').endOf('week');
    const weeks = [];
    let day = startOfWeek.clone();

    while (day.isBefore(endOfWeek)) {
      const daysInWeek = [];
      for (let i = 0; i < 7; i++) {
        const currentDay = day.clone();
        const isDimmed = currentDay.month() !== base.month();
        const isToday = currentDay.isSame(moment(), 'day');
        const isSelected = (startDate && currentDay.isSame(startDate, 'day')) || (endDate && currentDay.isSame(endDate, 'day'));
        const isInRange = startDate && endDate && currentDay.isAfter(startDate, 'day') && currentDay.isBefore(endDate, 'day');
        const canBeEnd = startDate && !endDate && currentDay.isSameOrAfter(startDate, 'day');

        daysInWeek.push(
          <div
            key={currentDay.format('YYYY-MM-DD')}
            className={`
              day
              ${isDimmed ? 'dimmed' : ''}
              ${isSelected ? 'selected' : ''}
              ${isInRange ? 'in-range' : ''}
              ${isToday ? 'today' : ''}
            `}
            data-can-be-end={canBeEnd}
            onClick={() => handleDateClick(currentDay)}
            onMouseEnter={() => startDate && !endDate && setHoveredEndDate(currentDay)}
            onMouseLeave={() => startDate && !endDate && setHoveredEndDate(null)}
          >
            {currentDay.date()}
          </div>
        );
        day.add(1, 'day');
      }
      weeks.push(<div className="week" key={day.week()}>{daysInWeek}</div>);
    }

    return (
      <div className="calendar-month">
        <div className="month-title">{base.format('MMMM YYYY')}</div>
        <div className="day-names">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => <span key={d}>{d}</span>)}
        </div>
        <div className="days-grid">{weeks}</div>
      </div>
    );
  };

  const inputValue = startDate && endDate
    ? `${startDate.format(inputFormat)} – ${endDate.format(inputFormat)}`
    : '';

  return (
    <div className="date-range-picker-wrapper" ref={wrapperRef}>
      <Input
        label={label}
        placeholder="MM/DD/YYYY – MM/DD/YYYY"
        value={inputValue}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        readOnly
        errorMessage={errorMessage}
        disabled={disabled}
        required={required}
      />

      {isOpen && (
        <div className="calendar-popover">
          <div className="calendar-header">
            <button className="nav-btn prev" onClick={() => setCurrentMonthOffset(o => o - 1)}>
              <img src={ArrowRightV2} />
            </button>

            <div className="range-display">
              {getRangeDisplay()}
            </div>

            <div className="header-actions">
             
              <button className="nav-btn next" onClick={() => setCurrentMonthOffset(o => o + 1)}>  <img src={ArrowRightV2} /></button>
            </div>
          </div>

          <div 
            className="calendars-container"
            onMouseLeave={() => setHoveredEndDate(null)}
          >
            {renderCalendar(currentMonthOffset)}
            {renderCalendar(currentMonthOffset + 1)}
          </div>
<div className='calendar-footer'>
   <button className="clear-btn" onClick={handleClear}>
                Clear
              </button>
  </div>

        </div>
      )}
    </div>
  );
};

export default DateRangePicker;