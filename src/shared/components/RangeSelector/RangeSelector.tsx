import React, { useState, useEffect } from 'react';
import "./RangeSelector.css"
interface RangeSliderProps {
  initialMin?: number;
  initialMax?: number;
  initialFrom?: number;
  initialTo?: number;
  onRangeChange: (from: number, to: number) => void;
}

interface DragEventHandlers {
    onMouseMove: (e: MouseEvent) => void;
    onMouseUp: () => void;
}


export default function RangeSlider({
  initialMin = 0,
  initialMax = 1000,
  initialFrom = 0,
  initialTo = 1000,
  onRangeChange
}: RangeSliderProps) {


  const [min] = useState(initialMin);
  const [max] = useState(initialMax);
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const [leftThumbPos, setLeftThumbPos] = useState(0);
  const [rightThumbPos, setRightThumbPos] = useState(100);
  
  // Calculate positions whenever from/to values change
  useEffect(() => {
    setLeftThumbPos(((from - min) / (max - min)) * 100);
    setRightThumbPos(((to - min) / (max - min)) * 100);
  }, [from, to, min, max]);
  
  // Send data to parent whenever the range changes
  useEffect(() => {
    onRangeChange(from, to);
  }, [from, to, onRangeChange]);
  
  // Handle direct input changes for "from" value
const handleFromChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    let value: number = parseInt(e.target.value) || min;
    if (value < min) value = min;
    if (value > to) value = to;
    setFrom(value);
};
  
  // Handle direct input changes for "to" value
const handleToChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    let value: number = parseInt(e.target.value) || min;
    if (value > max) value = max;
    if (value < from) value = from;
    setTo(value);
};
  
  // Handle drag events


const handleDrag = (isLeft: boolean): void => {
    const onMouseMove: DragEventHandlers['onMouseMove'] = (e) => {
        const rangeContainer = document.querySelector('.range-slider-container') as HTMLElement | null;
        if (!rangeContainer) return;
        
        const rangeRect = rangeContainer.getBoundingClientRect();
        const offsetX = e.clientX - rangeRect.left;
        const percent = Math.min(Math.max(0, (offsetX / rangeRect.width) * 100), 100);
        const value = Math.round((percent / 100) * (max - min) + min);
        
        if (isLeft) {
            if (value < min) return setFrom(min);
            if (value > to) return setFrom(to);
            setFrom(value);
        } else {
            if (value > max) return setTo(max);
            if (value < from) return setTo(from);
            setTo(value);
        }
    };
    
    const onMouseUp: DragEventHandlers['onMouseUp'] = () => {
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
    };
    
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
};
  
  return (
    <div className="slider-wrapper">
      <div className="range-slider-container">
        {/* Background track */}
        <div className="slider-track"></div>
        
        {/* Active range track */}
        <div 
          className="slider-range"
          style={{ 
            left: `${leftThumbPos}%`, 
            width: `${rightThumbPos - leftThumbPos}%` 
          }}
        ></div>
        
        {/* Left thumb */}
        <div 
          className="slider-thumb left-thumb"
          style={{ left: `${leftThumbPos}%` }}
          onMouseDown={() => handleDrag(true)}
        ></div>
        
        {/* Right thumb */}
        <div 
          className="slider-thumb right-thumb"
          style={{ left: `${rightThumbPos}%` }}
          onMouseDown={() => handleDrag(false)}
        ></div>
      </div>
      
      <div className="input-container">
        <input 
          type="number"
          className="range-input"
          value={from}
          onChange={handleFromChange}
          min={min}
          max={to}
        />
        <input 
          type="number"
          className="range-input"
          value={to}
          onChange={handleToChange}
          min={from}
          max={max}
        />
      </div>
      
  
    </div>
  );
}