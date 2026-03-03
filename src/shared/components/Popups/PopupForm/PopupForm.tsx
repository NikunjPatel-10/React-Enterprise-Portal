import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import "./PopupForm.css";
import TextArea from "../../Inputs/TextArea/TextArea";
import Overlay from "../../Overlay/Overlay";
import { CloseCircle } from "../../../utilities/assets/shared.assets";
import {UiLabel, WorkflowStatusText} from "../../../../core/utilities/enums/core.enum.ts";
import {COLORS} from "../../../../core/utilities/constants/colors.tsx";
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";

type PopupFormModalProps = {
  title: string;
  isActive: boolean;
  onSubmit: (text: string) => void;
  onCancel: () => void;
  submitText?: string;
  cancelText?: string;
  submitColor?: string; // Button bg
  cancelColor?: string; // Cancel text
  maxLength?: number;
  initialText?: string;
  topOffset?: number;
};

const PopupFormModal: React.FC<PopupFormModalProps> = ({
  title,
  onSubmit,
  submitText = WorkflowStatusText.APPROVE,
  cancelText = title === WorkflowStatusText.CANCEL ? UiLabel.BACK : WorkflowStatusText.CANCEL,
  submitColor = COLORS.SUCCESS,
  cancelColor = COLORS.CANCEL_BUTTON_COLOR,
  maxLength = 200,
  initialText = "",
  onCancel,
  isActive,
  topOffset = 0,
}) => {
  console.log("titletitle", title)
  const [text, setText] = useState(initialText);
  const [error, setError] = useState(false);

  useEffect(() => {
    setText("");
  }, [isActive]);

  const requiresComment = title === WorkflowStatusText.LOOKING_FOR_MORE || title === WorkflowStatusText.REJECT || title === WorkflowStatusText.CANCEL;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setText(value);

    // live validation
    if (requiresComment && value.trim() === "") {
      setError(true);
    } else {
      setError(false);
    }
  };

  const handleSubmit = () => {
    if (requiresComment && text.trim() === "") {
      setError(true);
      return; // prevent submission
    }
    onSubmit(text.trim());
  };

  return ReactDOM.createPortal(
    <Overlay isActive={isActive} dismisable={onCancel} topOffset={topOffset}>
      <div
        className="popup-form-container"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="popup-elipsis" onClick={onCancel}></div>
        <div className="popup-form-header">
          <h3>{title}</h3>
          <button className="close-button" onClick={onCancel}>
            <img src={CloseCircle} />
          </button>
        </div>
        <TextArea
          placeholder={STRINGS.ENTER_INPUT_TEXT}
          value={text}
          onChange={handleChange}
          maxLength={maxLength}
        />
        {requiresComment && error && (
          <p className="text-input-error">Comment is required to proceed.</p>
        )}

        <div className="popup-form-footer">
          <div className="popup-elipsis footer" />
          <span></span>
          <div className="button-group">
            <button
              className="cancel-button"
              style={{ color: cancelColor }}
              onClick={onCancel}
            >
              {cancelText}
            </button>
            <button
              className="submit-button"
              style={{ backgroundColor: submitColor }}
              onClick={handleSubmit}
            >
              {submitText}
            </button>
          </div>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default PopupFormModal;
