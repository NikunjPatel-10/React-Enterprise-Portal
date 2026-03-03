import React, { useMemo, useState } from "react";
import "./TimeRangePicker.css";

interface TimeRange {
  from: string; // "HH:mm"
  to: string; // "HH:mm"
  totalHours: number; // actually total minutes
}

interface TimeRangePickerProps {
  value?: { from: string; to: string }; // Expect HH:mm strings
  onChange?: (timeRange: TimeRange) => void;
  required: boolean;
}

const pad2 = (n: number | string) => String(n).padStart(2, "0");

const parseHHmm = (s: string) => {
  const [h, m] = s.split(":").map((x) => parseInt(x, 10));
  return { h: isNaN(h) ? 0 : h, m: isNaN(m) ? 0 : m };
};

const diffMinutes = (from: string, to: string) => {
  const { h: fh, m: fm } = parseHHmm(from);
  const { h: th, m: tm } = parseHHmm(to);
  const fromTotal = fh * 60 + fm;
  const toTotal = th * 60 + tm;
  const raw = toTotal - fromTotal;
  return raw > 0 ? raw : raw + 24 * 60; // cross-midnight safe
};

const TimeRangePicker: React.FC<TimeRangePickerProps> = ({
  value,
  onChange,
  required,
}) => {
  const isControlled = !!(value && value.from != null && value.to != null);

  // Local uncontrolled state
  const [fromLocal, setFromLocal] = useState("10:00");
  const [toLocal, setToLocal] = useState("11:00");

  // Current values (always HH:mm strings)
  const from = isControlled ? value!.from : fromLocal;
  const to = isControlled ? value!.to : toLocal;

  // Total minutes
  const totalMins = useMemo(() => diffMinutes(from, to), [from, to]);

  const emitChange = (nextFrom: string, nextTo: string) => {
    const mins = diffMinutes(nextFrom, nextTo);
    onChange?.({
      from: nextFrom,
      to: nextTo,
      totalHours: mins,
    });
  };

  // Handlers
  const handleFromHour = (hh: string) => {
    const nextFrom = `${pad2(hh)}:${from.split(":")[1]}`;
    if (!isControlled) setFromLocal(nextFrom);
    emitChange(nextFrom, to);
  };

  const handleFromMinute = (mm: string) => {
    const nextFrom = `${from.split(":")[0]}:${pad2(mm)}`;
    if (!isControlled) setFromLocal(nextFrom);
    emitChange(nextFrom, to);
  };

  const handleToHour = (hh: string) => {
    const nextTo = `${pad2(hh)}:${to.split(":")[1]}`;
    if (!isControlled) setToLocal(nextTo);
    emitChange(from, nextTo);
  };

  const handleToMinute = (mm: string) => {
    const nextTo = `${to.split(":")[0]}:${pad2(mm)}`;
    if (!isControlled) setToLocal(nextTo);
    emitChange(from, nextTo);
  };

  const generateOptions = (limit: number) =>
    Array.from({ length: limit }, (_, i) => pad2(i));

  const fromHour = parseInt(from.split(":")[0], 10);

  return (
    <div className="time-range-picker">
      <div className="time-range-header">
        <p className="working-time">
          Working Time {required && <span className="select-required">*</span>}
        </p>
        <span>
          {Math.floor(totalMins / 60)}:{pad2(totalMins % 60)} Hours
        </span>
      </div>

      <div className="time-picker-container">
        {/* From */}
        <div className="time-set">
          <label>From</label>
          <div className="time-controls">
            <div className="custom-select-wrapper">
              <select
                value={from.split(":")[0]}
                onChange={(e) => handleFromHour(e.target.value)}
              >
                {generateOptions(24).map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
            :
            <div className="custom-select-wrapper">
              <select
                value={from.split(":")[1]}
                onChange={(e) => handleFromMinute(e.target.value)}
              >
                {generateOptions(60).map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <span className="time-divider">-</span>
        {/* To */}
        <div className="time-set">
          <label>To</label>
          <div className="time-controls">
            <div className="custom-select-wrapper">
              <select
                value={to.split(":")[0]}
                onChange={(e) => handleToHour(e.target.value)}
              >
                {generateOptions(24).map((h) => {
                  const hNum = parseInt(h, 10);
                  return (
                    <option
                      key={h}
                      value={h}
                      disabled={hNum <= fromHour}
                    >
                      {h}
                    </option>
                  );
                })}
              </select>
            </div>
            :
            <div className="custom-select-wrapper">
              <select
                value={to.split(":")[1]}
                onChange={(e) => handleToMinute(e.target.value)}
              >
                {generateOptions(60).map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimeRangePicker;