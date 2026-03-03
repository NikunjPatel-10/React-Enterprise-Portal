import React, { useState, useRef, useEffect, ChangeEvent, KeyboardEvent } from "react";
import styles from "./FormulaInput.module.css";
import SelectPopover from "../../../../shared/components/Popover/SelectPopover";
import { ArrowDown } from "../../../../shared/utilities/assets/shared.assets";
import HowItWorksPopup from "../HowItWorks/HowItWorks";
import SelectInput from "../../../../shared/components/Inputs/SelectInput/SelectInput";
import InlineSelectPopover from "../../../../shared/components/InlineSelectPopover/InlineSelectPopover";
import TextArea from "../../../../shared/components/Inputs/TextArea/TextArea.tsx";
import { FORMULA_FORM_STRINGS } from "../../utilities/constants/strings.tsx";

interface Field {
  fieldId: string;
  fieldName: string;
  type: "NUMBER" | "DECIMAL" | "DATE" | "DATETIME" | "TIME";
  isActive: boolean;
  defaultValue: string | number;
  description: string;
}

interface PredefinedFormula {
  name: string;
  template: string;
}

interface Suggestion {
  id: string;
  display: string;
  template?: string;
  funcName?: string;
}

interface FormulaInputProps {
  formula: string;
  errorMessage: string;
  setFormula: (value: string) => void;
  updateUsedFields: (text: string) => void;
  fields: Field[];
  predefinedFormulas: PredefinedFormula[];
  validateFormula: (formula: string) => string | null;
}

const isFirefox = !(window.mozInnerScreenX == null);

const properties = [
  "boxSizing",
  "width",
  "height",
  "overflowX",
  "overflowY",
  "borderTopWidth",
  "borderRightWidth",
  "borderBottomWidth",
  "borderLeftWidth",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "fontStyle",
  "fontVariant",
  "fontWeight",
  "fontStretch",
  "fontSize",
  "lineHeight",
  "fontFamily",
  "textAlign",
  "textTransform",
  "textIndent",
  "textDecoration",
  "letterSpacing",
  "wordSpacing",
];

const getCaretCoordinates = (
  element: HTMLTextAreaElement,
  position: number
) => {
  let mirrorDiv = document.getElementById(
    element.nodeName + "--mirror-div"
  ) as HTMLDivElement | null;
  if (!mirrorDiv) {
    mirrorDiv = document.createElement("div");
    mirrorDiv.id = element.nodeName + "--mirror-div";
    document.body.appendChild(mirrorDiv);
  }

  const style = mirrorDiv.style;
  const computed = getComputedStyle(element);

  style.whiteSpace = "pre-wrap";
  style.wordWrap = "break-word";
  style.position = "absolute";
  style.visibility = "hidden";
  style.left = "-9999px";

  properties.forEach((prop) => {
    style[prop as any] = computed[prop as any];
  });

  if (isFirefox) {
    style.width = `${parseInt(computed.width) - 2}px`;
    if (element.scrollHeight > parseInt(computed.height)) {
      style.overflowY = "scroll";
    }
  } else {
    style.overflow = "hidden";
  }

  mirrorDiv.textContent = element.value.substring(0, position);

  const span = document.createElement("span");
  span.textContent = element.value.substring(position) || ".";
  mirrorDiv.appendChild(span);

  const coordinates = {
    top: span.offsetTop + parseInt(computed.borderTopWidth),
    left: span.offsetLeft + parseInt(computed.borderLeftWidth),
  };

  return coordinates;
};

const FormulaInput: React.FC<FormulaInputProps> = ({
  formula,
  setFormula,
  updateUsedFields,
  fields,
  predefinedFormulas,
  validateFormula,
                                                     errorMessage,
}) => {
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [suggestionPosition, setSuggestionPosition] = useState<{
    top: number;
    left: number;
  }>({ top: 0, left: 0 });
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [query, setQuery] = useState("");
  const [triggerType, setTriggerType] = useState<"#" | "@" | null>(null);
  const [queryStartPos, setQueryStartPos] = useState(0);
  const [formulaError, setFormulaError] = useState<string | null>(null);

  const fieldSuggestionsData: Suggestion[] = fields
    .filter((f) => f.isActive)
    .map((f) => ({ id: f.fieldName, display: f.fieldName }));

  const formulaSuggestionsData: Suggestion[] = predefinedFormulas.map((p, i) => ({
    id: i.toString(),
    display: p.template,
    template: p.template,
    funcName: p.template.split("(")[0],
  }));

  // Scroll the suggestions container to the focused item
  useEffect(() => {
    if (showSuggestions && suggestionsRef.current) {
      const focusedElement = suggestionsRef.current.querySelector(
        `.${styles.suggestionItem}[aria-selected="true"]`
      ) as HTMLElement;
      if (focusedElement) {
        focusedElement.scrollIntoView({
          block: "nearest", // Scroll to the nearest edge to avoid unnecessary scrolling
          inline: "nearest",
        });
      }
    }
  }, [focusedIndex, showSuggestions]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        textareaRef.current &&
        !textareaRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      const mirrorDiv = document.getElementById("TEXTAREA--mirror-div");
      if (mirrorDiv) {
        mirrorDiv.remove();
      }
    };
  }, []);

  const calculatePosition = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const cursorPos = textarea.selectionStart;
    const coordinates = getCaretCoordinates(textarea, cursorPos);
    const textareaRect = textarea.getBoundingClientRect();
    const computedStyle = getComputedStyle(textarea);
    const lineHeight = parseInt(computedStyle.lineHeight) || 24;
    const top = coordinates.top + lineHeight - textarea.scrollTop + 30;
    const left = textareaRect.left + coordinates.left - textarea.scrollLeft;

    setSuggestionPosition({ top, left });
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (/[a-zA-Z]/.test(e.key)) {
      const textarea = e.currentTarget;
      const pos = textarea.selectionStart;
      const textBefore = formula.slice(0, pos);
      const wordMatch = textBefore.match(/[#@]?[\w]*$/);
      if (wordMatch) {
        const currentWord = wordMatch[0];
        if (!currentWord.startsWith("#") && !currentWord.startsWith("@")) {
          e.preventDefault();
        }
      } else {
        e.preventDefault();
      }
    }
  };

  const handleFormulaChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setFormula(newValue);
    updateUsedFields(newValue);
    setFormulaError(validateFormula(newValue));
    const cursorPos = e.target.selectionStart;
    const textBeforeCursor = newValue.slice(0, cursorPos);
    const match = textBeforeCursor.match(/([@#][\w]*)$/);
    if (match) {
      const q = match[0];
      const qLower = q.slice(1).toLowerCase();
      setQuery(q.slice(1));
      setTriggerType(q[0] as "#" | "@");
      setQueryStartPos(cursorPos - q.length);
      let list: Suggestion[] = [];
      if (q[0] === "#") {
        list = fieldSuggestionsData.filter((s) =>
          s.display.toLowerCase().startsWith(qLower)
        );
      } else {
        list = formulaSuggestionsData.filter(
          (s) =>
            s.display.toLowerCase().startsWith(qLower) ||
            (s.funcName && s.funcName.toLowerCase().startsWith(qLower))
        );
      }
      setSuggestions(list);
      setShowSuggestions(list.length > 0);
      setFocusedIndex(0);
      if (list.length > 0) {
        calculatePosition();
      }
    } else {
      setShowSuggestions(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showSuggestions) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setFocusedIndex((prev) => (prev + 1) % suggestions.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setFocusedIndex(
          (prev) => (prev - 1 + suggestions.length) % suggestions.length
        );
      } else if (e.key === "Enter") {
        e.preventDefault();
        selectSuggestion(suggestions[focusedIndex]);
      } else if (e.key === "Escape") {
        setShowSuggestions(false);
      }
    }
  };

  const selectSuggestion = (selected: Suggestion) => {
    const textarea = textareaRef.current;
    if (textarea) {
      const left = formula.slice(0, queryStartPos);
      const right = formula.slice(textarea.selectionStart);
      const inserted =
        triggerType === "#"
          ? triggerType + selected.display
          : selected.template || selected.display;
      const newValue = left + inserted + right;
      setFormula(newValue);
      updateUsedFields(newValue);
      setFormulaError(validateFormula(newValue));
      setShowSuggestions(false);
      const newCursorPos = left.length + inserted.length;
      if (triggerType === "@" && selected.template) {
        const placeholderPos = inserted.indexOf(" ");
        if (placeholderPos !== -1) {
          const cursorStart = left.length + placeholderPos;
          const cursorEnd = cursorStart + " ".length;
          setTimeout(() => {
            textarea.setSelectionRange(cursorStart, cursorEnd);
            textarea.focus();
          }, 0);
          return;
        }
      }
      setTimeout(() => {
        textarea.setSelectionRange(newCursorPos, newCursorPos);
        textarea.focus();
      }, 0);
    }
  };

  const handleSelectPredefined = (val: string) => {
    if (val) {
      const selectedFormula = predefinedFormulas.find((p) => p.name === val);
      if (selectedFormula) {
        const textarea = textareaRef.current;
        if (textarea) {
          const cursorPos = textarea.selectionStart;
          const left = formula.slice(0, cursorPos);
          const right = formula.slice(textarea.selectionEnd);
          const newFormula = left + selectedFormula.template + right;
          setFormula(newFormula);
          updateUsedFields(newFormula);
          setFormulaError(validateFormula(newFormula));
          const placeholderPos = selectedFormula.template.indexOf(" ");
          if (placeholderPos !== -1) {
            const cursorStart = cursorPos + placeholderPos;
            const cursorEnd = cursorStart + " ".length;
            setTimeout(() => {
              textarea.setSelectionRange(cursorStart, cursorEnd);
              textarea.focus();
            }, 0);
          } else {
            const newCursorPos = cursorPos + selectedFormula.template.length;
            setTimeout(() => {
              textarea.setSelectionRange(newCursorPos, newCursorPos);
              textarea.focus();
            }, 0);
          }
        } else {
          const newFormula =
            formula + (formula ? " " : "") + selectedFormula.template;
          setFormula(newFormula);
          updateUsedFields(newFormula);
          setFormulaError(validateFormula(newFormula));
          const placeholderPos = selectedFormula.template.indexOf("#field1");
          if (placeholderPos !== -1) {
            const cursorStart =
              newFormula.length -
              selectedFormula.template.length +
              placeholderPos;
            const cursorEnd = cursorStart + "#field1".length;
            setTimeout(() => {
              textareaRef.current?.setSelectionRange(cursorStart, cursorEnd);
              textareaRef.current?.focus();
            }, 0);
          }
        }
      }
    }
  };

  return (
    <div className={styles.textareaContainer}>
      <div className={styles.topSection}>
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <label className={styles.label}>
            Formula<span className={styles.required}>*</span>
          </label>
          <InlineSelectPopover
            border={true}
            trigger={
              <div className="dropdown">
                <span>Insert Predefined Formula</span>
                <span className="dropdown-arrow">
                  <img src={ArrowDown} alt="Dropdown" />
                </span>
              </div>
            }
            options={[
              ...predefinedFormulas.map((f) => ({
                label: f.name,
                value: f.name,
              })),
            ]}
            onSelect={handleSelectPredefined}
          />

        

        </div>
        <button
          className={styles.howItWorks}
          onClick={() => setHowItWorksOpen(true)}
        >
          How it works?
        </button>
      </div>

      <TextArea
        ref={textareaRef}
        value={formula}
        onChange={handleFormulaChange}
        rows={8}
        maxLength={500}
        onKeyDown={handleKeyDown}
        onKeyPress={handleKeyPress}
        // className={`${styles.textarea} ${formulaError ? styles.invalid : ""}`}
        placeholder={FORMULA_FORM_STRINGS.FORMULA_INPUT_PLACEHOLDER_TEXT}
        errorMessage={errorMessage}
      />
      {showSuggestions && (
        <div
          ref={suggestionsRef}
          className={styles.suggestions}
          style={{
            position: "absolute",
            top: suggestionPosition.top,
            left: suggestionPosition.left - 180,
            zIndex: 1000,
            maxHeight: "200px", // Set a max height to enable scrolling
            overflowY: "auto", // Enable vertical scrolling
            width: "200px", // Ensure a fixed width for consistency
          }}
        >
          <ul role="listbox">
            {suggestions.map((s, index) => (
              <li
                key={s.id}
                onClick={() => selectSuggestion(s)}
                className={`${styles.suggestionItem} ${
                  index === focusedIndex ? styles.focused : ""
                }`}
                role="option"
                aria-selected={index === focusedIndex}
              >
                {s.display}
              </li>
            ))}
          </ul>
        </div>
      )}
      <HowItWorksPopup
        isActive={howItWorksOpen}
        onCancel={() => setHowItWorksOpen(false)}
      />
    </div>
  );
};

export default FormulaInput;