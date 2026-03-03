import React, { useState } from "react";
import ReactDOM from "react-dom";
import Overlay from "../../../../shared/components/Overlay/Overlay";
import { CloseCircle, DateFormula, DateTimeFormula, FieldSuggestion, FilledFormulaField, FormulaDropdown, FormulaEvaluation, FormulaInfo, FormulaSuggestion, TimeFormula } from "../../../../shared/utilities/assets/shared.assets";
import styles from "./HowItWorks.module.css";
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";

type StepItem = {
  text: string;
  image?: string;
  imageAlt?: string;
  imageCaption?: string;
};

type AccordionItem = {
  title: string;
  steps: (string | StepItem)[];
};

type HowItWorksPopupProps = {
  isActive: boolean;
  onCancel: () => void;
  topOffset?: number;
};

const accordionData: AccordionItem[] = [
  {
    title: STRINGS.FORMULA_BUILDER_STRINGS.GETTING_STARTED.TITLE,
    steps: [
      STRINGS.FORMULA_BUILDER_STRINGS.GETTING_STARTED.STEP_1,
      {
        text: STRINGS.FORMULA_BUILDER_STRINGS.GETTING_STARTED.STEP_2.TEXT,
        image: FormulaInfo,
        imageAlt: STRINGS.FORMULA_BUILDER_STRINGS.GETTING_STARTED.STEP_2.ALT,
        imageCaption: STRINGS.FORMULA_BUILDER_STRINGS.GETTING_STARTED.STEP_2.CAPTION,
      },
      {
        text: STRINGS.FORMULA_BUILDER_STRINGS.GETTING_STARTED.STEP_3.TEXT,
        image: FilledFormulaField,
        imageAlt: STRINGS.FORMULA_BUILDER_STRINGS.GETTING_STARTED.STEP_3.ALT,
        imageCaption: STRINGS.FORMULA_BUILDER_STRINGS.GETTING_STARTED.STEP_3.CAPTION,
      },
      {
        text: STRINGS.FORMULA_BUILDER_STRINGS.GETTING_STARTED.STEP_4.TEXT,
        image: FormulaEvaluation,
        imageAlt: STRINGS.FORMULA_BUILDER_STRINGS.GETTING_STARTED.STEP_4.ALT,
        imageCaption: STRINGS.FORMULA_BUILDER_STRINGS.GETTING_STARTED.STEP_4.CAPTION,
      },
    ],
  },
  {
    title: STRINGS.FORMULA_BUILDER_STRINGS.USING_FIELDS.TITLE,
    steps: [
      {
        text: STRINGS.FORMULA_BUILDER_STRINGS.USING_FIELDS.STEP_1.TEXT,
        image: FieldSuggestion,
        imageAlt: STRINGS.FORMULA_BUILDER_STRINGS.USING_FIELDS.STEP_1.ALT,
        imageCaption: STRINGS.FORMULA_BUILDER_STRINGS.USING_FIELDS.STEP_1.CAPTION,
      },
      {
        text: STRINGS.FORMULA_BUILDER_STRINGS.USING_FIELDS.STEP_2.TEXT,
        image: FormulaSuggestion,
        imageAlt: STRINGS.FORMULA_BUILDER_STRINGS.USING_FIELDS.STEP_2.ALT,
        imageCaption: STRINGS.FORMULA_BUILDER_STRINGS.USING_FIELDS.STEP_2.CAPTION,
      },
      {
        text: STRINGS.FORMULA_BUILDER_STRINGS.USING_FIELDS.STEP_3.TEXT,
        image: FormulaDropdown,
        imageAlt: STRINGS.FORMULA_BUILDER_STRINGS.USING_FIELDS.STEP_3.ALT,
        imageCaption: STRINGS.FORMULA_BUILDER_STRINGS.USING_FIELDS.STEP_3.CAPTION,
      },
      STRINGS.FORMULA_BUILDER_STRINGS.USING_FIELDS.STEP_4,
    ],
  },
  {
    title: STRINGS.FORMULA_BUILDER_STRINGS.DIFF_DATETIME_HOURS.TITLE,
    steps: [
      {
        text: STRINGS.FORMULA_BUILDER_STRINGS.DIFF_DATETIME_HOURS.STEP_1.TEXT,
        image: DateTimeFormula,
        imageAlt: STRINGS.FORMULA_BUILDER_STRINGS.DIFF_DATETIME_HOURS.STEP_1.ALT,
        imageCaption: STRINGS.FORMULA_BUILDER_STRINGS.DIFF_DATETIME_HOURS.STEP_1.CAPTION,
      },
      STRINGS.FORMULA_BUILDER_STRINGS.DIFF_DATETIME_HOURS.STEP_2,
      STRINGS.FORMULA_BUILDER_STRINGS.DIFF_DATETIME_HOURS.STEP_3,
    ],
  },
  {
    title: STRINGS.FORMULA_BUILDER_STRINGS.DIFF_TIME_HOURS.TITLE,
    steps: [
      {
        text: STRINGS.FORMULA_BUILDER_STRINGS.DIFF_TIME_HOURS.STEP_1.TEXT,
        image: TimeFormula,
        imageAlt: STRINGS.FORMULA_BUILDER_STRINGS.DIFF_TIME_HOURS.STEP_1.ALT,
        imageCaption: STRINGS.FORMULA_BUILDER_STRINGS.DIFF_TIME_HOURS.STEP_1.CAPTION,
      },
      STRINGS.FORMULA_BUILDER_STRINGS.DIFF_TIME_HOURS.STEP_2,
      STRINGS.FORMULA_BUILDER_STRINGS.DIFF_TIME_HOURS.STEP_3,
    ],
  },
  {
    title: STRINGS.FORMULA_BUILDER_STRINGS.DIFF_DATE_DAYS.TITLE,
    steps: [
      {
        text: STRINGS.FORMULA_BUILDER_STRINGS.DIFF_DATE_DAYS.STEP_1.TEXT,
        image: DateFormula,
        imageAlt: STRINGS.FORMULA_BUILDER_STRINGS.DIFF_DATE_DAYS.STEP_1.ALT,
        imageCaption: STRINGS.FORMULA_BUILDER_STRINGS.DIFF_DATE_DAYS.STEP_1.CAPTION,
      },
      STRINGS.FORMULA_BUILDER_STRINGS.DIFF_DATE_DAYS.STEP_2,
      STRINGS.FORMULA_BUILDER_STRINGS.DIFF_DATE_DAYS.STEP_3,
    ],
  },
  {
    title: STRINGS.FORMULA_BUILDER_STRINGS.EVALUATE_SAVE.TITLE,
    steps: [
      {
        text: STRINGS.FORMULA_BUILDER_STRINGS.EVALUATE_SAVE.STEP_1.TEXT,
        image: FormulaEvaluation,
        imageAlt: STRINGS.FORMULA_BUILDER_STRINGS.EVALUATE_SAVE.STEP_1.ALT,
        imageCaption: STRINGS.FORMULA_BUILDER_STRINGS.EVALUATE_SAVE.STEP_1.CAPTION,
      },
      STRINGS.FORMULA_BUILDER_STRINGS.EVALUATE_SAVE.STEP_2,
      STRINGS.FORMULA_BUILDER_STRINGS.EVALUATE_SAVE.STEP_3,
      STRINGS.FORMULA_BUILDER_STRINGS.EVALUATE_SAVE.STEP_4,
    ],
  },
];

const HowItWorksPopup: React.FC<HowItWorksPopupProps> = ({
  isActive,
  onCancel
}) => {
  const [openIndices, setOpenIndices] = useState<Set<number>>(new Set());

  const toggleAccordion = (index: number) => {
    setOpenIndices(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index); // Close the clicked accordion
      } else {
        newSet.add(index); // Open the clicked accordion
      }
      return newSet;
    });
  };

  const renderStep = (step: string | StepItem, stepIndex: number) => {
    if (typeof step === "string") {
      return (
        <li key={stepIndex} className={styles.stepItem}>
          <span className={styles.stepNumber}>{stepIndex + 1}.</span>
          <span>{step}</span>
        </li>
      );
    }

    return (
      <li key={stepIndex} className={styles.stepItem}>
        <span className={styles.stepNumber}>{stepIndex + 1}.</span>
        <div className={styles.stepContent}>
          <span>{step.text}</span>
          {step.image && (
            <div className={styles.stepImageContainer}>
              <div className={styles.stepImage}>
                <img
                  src={step.image}
                  alt={step.imageAlt || "Screenshot"}
                  className={styles.stepImageImg}
                  loading="lazy"
                />
              </div>
              {step.imageCaption && (
                <p className={styles.stepImageCaption}>{step.imageCaption}</p>
              )}
            </div>
          )}
        </div>
      </li>
    );
  };

  return ReactDOM.createPortal(
    <Overlay isActive={isActive} dismisable={onCancel} >
      <div
        className={styles.container}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <h2 className={styles.headerTitle}>Formula Builder Guide</h2>
            <p className={styles.headerDescription}>
              {STRINGS.USE_THIS_GUIDE}
            </p>
          </div>
          <button
            className={styles.closeBtn}
            onClick={onCancel}
            aria-label="Close"
          >
            <img src={CloseCircle} alt="Close" height={24} />
          </button>
        </div>

        <div className={styles.accordion}>
          {accordionData.map((item, idx) => (
            <div key={idx} className={styles.accordionItem}>
              <button
                className={`${styles.accordionTitle} ${
                  openIndices.has(idx) ? styles.active : ""
                }`}
                onClick={() => toggleAccordion(idx)}
                aria-expanded={openIndices.has(idx)}
              >
                <span className={styles.accordionText}>{item.title}</span>
                <span className={styles.accordionToggle}>
                  {openIndices.has(idx) ? "−" : "+"}
                </span>
              </button>
              {openIndices.has(idx) && (
                <div className={styles.accordionContent}>
                  <ul className={styles.stepList}>
                    {item.steps.map((step, sIdx) => renderStep(step, sIdx))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default HowItWorksPopup;