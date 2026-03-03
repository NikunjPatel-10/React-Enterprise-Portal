import React, { useState, useRef, useEffect } from "react";
import moment, { Moment } from "moment";
import "./NewTimeRangePicker.css";
import Input from "../../Inputs/Input/Input";

interface TimeRange {
  from: string; // "HH:mm"
  to: string; // "HH:mm"
  totalHours: number; // total minutes
}

interface NewTimeRangePickerProps {
  label?: string;
  value?: { from: string; to: string }; // Expect HH:mm strings
  onChange?: (timeRange: TimeRange) => void;
  required?: boolean;
  errorMessage?: string;
  disabled?: boolean;
}

const NewTimeRangePicker: React.FC<NewTimeRangePickerProps> = ({
  label,
  value,
  onChange,
  required,
  errorMessage,
  disabled,
}) => {
  const [fromTime, setFromTime] = useState<Moment | null>(null);
  const [toTime, setToTime] = useState<Moment | null>(null);
  const [isFromOpen, setIsFromOpen] = useState(false);
  const [isToOpen, setIsToOpen] = useState(false);
  const [sameTimeError, setSameTimeError] = useState<string | null>(null);
  const [fromInputValue, setFromInputValue] = useState<string>("");
  const [toInputValue, setToInputValue] = useState<string>("");
  const [focusedTimeIndex, setFocusedTimeIndex] = useState<number>(-1);
  const fromRef = useRef<HTMLDivElement>(null);
  const toRef = useRef<HTMLDivElement>(null);
  const timeListRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const format = "HH:mm";
  const displayFormat = "h:mm A";
  const SAME_TIME_ERROR_MESSAGE = "Please enter a valid working time.";

  // Initialize with value prop
  useEffect(() => {
    if (value?.from && value?.to) {
      const newFromTime = moment(value.from, format);
      const newToTime = moment(value.to, format);
      setFromTime(newFromTime.isValid() ? newFromTime : null);
      setToTime(newToTime.isValid() ? newToTime : null);
      setFromInputValue(newFromTime.isValid() ? newFromTime.format(displayFormat) : value.from);
      setToInputValue(newToTime.isValid() ? newToTime.format(displayFormat) : value.to);
      setSameTimeError(newFromTime.isSame(newToTime, "minute") ? SAME_TIME_ERROR_MESSAGE : null);
    } else {
      setFromTime(null);
      setToTime(null);
      setFromInputValue("");
      setToInputValue("");
      setSameTimeError(null);
    }
  }, [value]);

  // Calculate total minutes
  const totalMinutes =
    fromTime && toTime && !fromTime.isSame(toTime, "minute")
      ? toTime.diff(fromTime, "minutes") < 0
        ? toTime.diff(fromTime, "minutes") + 1440
        : toTime.diff(fromTime, "minutes")
      : null;

  const handleTimeClick = (time: Moment, isFrom: boolean) => {
    if (isFrom) {
      setFromTime(time);
      setFromInputValue(time.format(displayFormat));
      setIsFromOpen(false);
      if (toTime) {
        if (time.isSame(toTime, "minute")) {
          setSameTimeError(SAME_TIME_ERROR_MESSAGE);
        } else {
          setSameTimeError(null);
          const diff = toTime.diff(time, "minutes");
          const adjustedDiff = diff < 0 ? diff + 1440 : diff;
          onChange?.({
            from: time.format(format),
            to: toTime.format(format),
            totalHours: adjustedDiff,
          });
        }
      } else {
        onChange?.({
          from: time.format(format),
          to: "",
          totalHours: 0,
        });
      }
      fromRef.current?.querySelector("input")?.focus();
    } else {
      setToTime(time);
      setToInputValue(time.format(displayFormat));
      setIsToOpen(false);
      if (fromTime) {
        if (time.isSame(fromTime, "minute")) {
          setSameTimeError(SAME_TIME_ERROR_MESSAGE);
        } else {
          setSameTimeError(null);
          const diff = time.diff(fromTime, "minutes");
          const adjustedDiff = diff < 0 ? diff + 1440 : diff;
          onChange?.({
            from: fromTime.format(format),
            to: time.format(format),
            totalHours: adjustedDiff,
          });
        }
      } else {
        onChange?.({
          from: "",
          to: time.format(format),
          totalHours: 0,
        });
      }
      toRef.current?.querySelector("input")?.focus();
    }
    setFocusedTimeIndex(-1);
  };

  const handleFromInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFromInputValue(value);
  };

  const handleToInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setToInputValue(value);
  };

  const handleFromInputBlur = () => {
    const parsedTime = moment(fromInputValue, [displayFormat, "h:mm a", "h:mm A", "HH:mm", "H:mm", "h:m a", "h:m A", "H:m", "h:m"], true);
    if (parsedTime.isValid()) {
      setFromTime(parsedTime);
      setFromInputValue(parsedTime.format(displayFormat));
      if (toTime) {
        if (parsedTime.isSame(toTime, "minute")) {
          setSameTimeError(SAME_TIME_ERROR_MESSAGE);
        } else {
          setSameTimeError(null);
          const diff = toTime.diff(parsedTime, "minutes");
          const adjustedDiff = diff < 0 ? diff + 1440 : diff;
          onChange?.({
            from: parsedTime.format(format),
            to: toTime.format(format),
            totalHours: adjustedDiff,
          });
        }
      } else {
        onChange?.({
          from: parsedTime.format(format),
          to: "",
          totalHours: 0,
        });
      }
    } else if (fromInputValue.trim() === "") {
      setFromTime(null);
      setSameTimeError(null);
      onChange?.({
        from: "",
        to: toTime ? toTime.format(format) : "",
        totalHours: 0,
      });
    } else {
      setFromTime(null);
      setSameTimeError("Please enter a valid time format");
      onChange?.({
        from: fromInputValue,
        to: toTime ? toTime.format(format) : "",
        totalHours: 0,
      });
    }
  };

  const handleToInputBlur = () => {
    const parsedTime = moment(toInputValue, [displayFormat, "h:mm a", "h:mm A", "HH:mm", "H:mm", "h:m a", "h:m A", "H:m", "h:m"], true);
    if (parsedTime.isValid()) {
      setToTime(parsedTime);
      setToInputValue(parsedTime.format(displayFormat));
      if (fromTime) {
        if (parsedTime.isSame(fromTime, "minute")) {
          setSameTimeError(SAME_TIME_ERROR_MESSAGE);
        } else {
          setSameTimeError(null);
          const diff = parsedTime.diff(fromTime, "minutes");
          const adjustedDiff = diff < 0 ? diff + 1440 : diff;
          onChange?.({
            from: fromTime.format(format),
            to: parsedTime.format(format),
            totalHours: adjustedDiff,
          });
        }
      } else {
        onChange?.({
          from: "",
          to: parsedTime.format(format),
          totalHours: 0,
        });
      }
    } else if (toInputValue.trim() === "") {
      setToTime(null);
      setSameTimeError(null);
      onChange?.({
        from: fromTime ? fromTime.format(format) : "",
        to: "",
        totalHours: 0,
      });
    } else {
      setToTime(null);
      setSameTimeError("Please enter a valid time format");
      onChange?.({
        from: fromTime ? fromTime.format(format) : "",
        to: toInputValue,
        totalHours: 0,
      });
    }
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        fromRef.current &&
        !fromRef.current.contains(e.target as Node) &&
        toRef.current &&
        !toRef.current.contains(e.target as Node)
      ) {
        setIsFromOpen(false);
        setIsToOpen(false);
        setFocusedTimeIndex(-1);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Close dropdown when focus leaves the component
  useEffect(() => {
    const handleFocusOut = (e: FocusEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.relatedTarget as Node)
      ) {
        setIsFromOpen(false);
        setIsToOpen(false);
        setFocusedTimeIndex(-1);
      }
    };

    const wrapper = wrapperRef.current;
    wrapper?.addEventListener("focusout", handleFocusOut);
    return () => wrapper?.removeEventListener("focusout", handleFocusOut);
  }, []);

  // Close "From" dropdown when focus leaves fromRef
  useEffect(() => {
    const handleFromFocusOut = (e: FocusEvent) => {
      if (
        fromRef.current &&
        !fromRef.current.contains(e.relatedTarget as Node)
      ) {
        setIsFromOpen(false);
        setFocusedTimeIndex(-1);
      }
    };

    const fromWrapper = fromRef.current;
    fromWrapper?.addEventListener("focusout", handleFromFocusOut);
    return () => fromWrapper?.removeEventListener("focusout", handleFromFocusOut);
  }, []);

  // Close "To" dropdown when focus leaves toRef
  useEffect(() => {
    const handleToFocusOut = (e: FocusEvent) => {
      if (
        toRef.current &&
        !toRef.current.contains(e.relatedTarget as Node)
      ) {
        setIsToOpen(false);
        setFocusedTimeIndex(-1);
      }
    };

    const toWrapper = toRef.current;
    toWrapper?.addEventListener("focusout", handleToFocusOut);
    return () => toWrapper?.removeEventListener("focusout", handleToFocusOut);
  }, []);

  const renderTimeList = (isFrom: boolean) => {
    const times: Moment[] = [];
    const startOfDay = moment().startOf("day");
    for (let i = 0; i < 24 * 2; i++) {
      times.push(startOfDay.clone().add(i * 30, "minutes"));
    }

    return (
      <div className="time-column" role="listbox" ref={timeListRef}>
        {times.map((time, index) => {
          const isSelected = isFrom
            ? fromTime && time.isSame(fromTime, "minute")
            : toTime && time.isSame(toTime, "minute");

          return (
            <div
              key={time.format("HH:mm")}
              className={`time ${isSelected ? "selectedTime" : ""}`}
              tabIndex={focusedTimeIndex === index ? 0 : -1}
              role="option"
              aria-selected={isSelected}
              onClick={() => handleTimeClick(time, isFrom)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  e.stopPropagation();
                  handleTimeClick(time, isFrom);
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  e.stopPropagation();
                  const nextIndex = (index + 1) % times.length;
                  setFocusedTimeIndex(nextIndex);
                  setTimeout(() => {
                    const nextElement = timeListRef.current?.children[nextIndex] as HTMLElement;
                    if (nextElement) {
                      nextElement.focus();
                      nextElement.scrollIntoView({ block: "nearest" });
                    }
                  }, 0);
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  e.stopPropagation();
                  const prevIndex = (index - 1 + times.length) % times.length;
                  setFocusedTimeIndex(prevIndex);
                  setTimeout(() => {
                    const prevElement = timeListRef.current?.children[prevIndex] as HTMLElement;
                    if (prevElement) {
                      prevElement.focus();
                      prevElement.scrollIntoView({ block: "nearest" });
                    }
                  }, 0);
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsFromOpen(false);
                  setIsToOpen(false);
                  setFocusedTimeIndex(-1);
                  const input = isFrom
                    ? fromRef.current?.querySelector("input")
                    : toRef.current?.querySelector("input");
                  input?.focus();
                }
              }}
            >
              {time.format(displayFormat)}
            </div>
          );
        })}
      </div>
    );
  };

  // Focus the first item when the dropdown opens
  useEffect(() => {
    if (isFromOpen || isToOpen) {
      setFocusedTimeIndex(0);
      setTimeout(() => {
        const firstTimeElement = timeListRef.current?.firstElementChild as HTMLElement;
        if (firstTimeElement) {
          firstTimeElement.focus();
        }
      }, 0);
    }
  }, [isFromOpen, isToOpen]);

  // Set tabIndex for focused element
  useEffect(() => {
    if (timeListRef.current && focusedTimeIndex >= 0) {
      const timeElements = timeListRef.current.children;
      for (let i = 0; i < timeElements.length; i++) {
        const element = timeElements[i] as HTMLElement;
        element.tabIndex = i === focusedTimeIndex ? 0 : -1;
      }
    }
  }, [focusedTimeIndex]);

  return (
    <div
      className={`time-range-picker-wrapper ${isFromOpen || isToOpen ? "open" : ""}`}
      ref={wrapperRef}
    >
      {label && (
        <label className="text-input-label">
          {label} {required && <span className="required">*</span>}
          {totalMinutes !== null && (
            <span className="total-hours"> ({(totalMinutes / 60).toFixed(1)} Hours)</span>
          )}
        </label>
      )}
      <div className="input-container">
        <div
          className="input-wrapper"
          ref={fromRef}
          onKeyDown={(e) => {
            if (disabled) return;
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setIsFromOpen((prev) => !prev);
              setIsToOpen(false);
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              setIsFromOpen(true);
              setIsToOpen(false);
            }
          }}
          tabIndex={0}
          role="combobox"
          aria-expanded={isFromOpen}
        >
          <Input
            placeholder="From (e.g., 12:30 AM)"
            value={fromInputValue}
            onClick={() => {
              if (!disabled) {
                setIsFromOpen((prev) => !prev);
                setIsToOpen(false);
              }
            }}
            onChange={handleFromInputChange}
            onBlur={handleFromInputBlur}
            errorMessage={errorMessage}
            disabled={disabled}
            required={required}
          />
          {isFromOpen && <div className="time-popover">{renderTimeList(true)}</div>}
        </div>
        <span className="separator">–</span>
        <div
          className="input-wrapper"
          ref={toRef}
          onKeyDown={(e) => {
            if (disabled) return;
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setIsToOpen((prev) => !prev);
              setIsFromOpen(false);
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              setIsToOpen(true);
              setIsFromOpen(false);
            }
          }}
          tabIndex={0}
          role="combobox"
          aria-expanded={isToOpen}
        >
          <Input
            placeholder="To (e.g., 12:30 AM)"
            value={toInputValue}
            onClick={() => {
              if (!disabled) {
                setIsToOpen((prev) => !prev);
                setIsFromOpen(false);
              }
            }}
            onChange={handleToInputChange}
            onBlur={handleToInputBlur}
            errorMessage={errorMessage}
            disabled={disabled}
            required={required}
          />
          {isToOpen && <div className="time-popover">{renderTimeList(false)}</div>}
        </div>
      </div>
      {sameTimeError && <div className="text-input-error">{sameTimeError}</div>}
    </div>
  );
};

export default NewTimeRangePicker;