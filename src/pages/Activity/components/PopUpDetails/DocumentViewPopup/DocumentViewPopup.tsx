import React from 'react';
import ReactDOM from 'react-dom';
import './DocumentViewPopup.css';
import Overlay from '../../../../../shared/components/Overlay/Overlay';
import { CloseCircle } from '../../../../../shared/utilities/assets/shared.assets';

type DocumentViewProps = {
  isActive: boolean;
  topOffset?: number;
  onClose: () => void;
  fileName: string;
  fileContent?: React.ReactNode; // Optional content to display inside the PDF viewer
};

const DocumentView: React.FC<DocumentViewProps> = ({
  isActive,
  topOffset = 0,
  onClose,
  fileName,
  fileContent
}) => {
  return ReactDOM.createPortal(
    <Overlay isActive={isActive} dismisable={onClose} topOffset={topOffset}>
      <div className="document-view-container" onClick={(e) => e.stopPropagation()}>
        <div className="document-view-header">
          <div className="document-name">{fileName}</div>
          <button className="document-close-button" onClick={onClose}>
            <img src={CloseCircle} alt="Close" />
          </button>
        </div>
        <div className="document-content">
          {fileContent || <div className="document-placeholder"></div>}
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default DocumentView;