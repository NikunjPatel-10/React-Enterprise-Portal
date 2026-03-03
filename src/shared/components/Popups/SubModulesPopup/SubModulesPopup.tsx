import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';
import './SubModulesPopup.css';
import Overlay from '../../Overlay/Overlay.tsx';
import { CloseCircle } from '../../../utilities/assets/shared.assets.ts';
import { Module } from "../../../../core/utilities/model/default_module_model.tsx";
import {WindowsEventType} from "../../../../core/utilities/enums/core.enum.ts";

interface Props {
  isActive: boolean;
  module: Module | null;
  onClose: () => void;
}

const SubModulesPopup: React.FC<Props> = ({ isActive, module, onClose }) => {
  // Add ESC key listener
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === WindowsEventType.ESCAPE && isActive) {
        onClose();
      }
    };
    if (isActive) {
      document.addEventListener(WindowsEventType.KEYDOWN, handleEsc);
    }

    return () => {
      document.removeEventListener(WindowsEventType.KEYDOWN, handleEsc);
    };
  }, [isActive, onClose]);

  // Guard clause: don't render if popup is not active or module is null

  return ReactDOM.createPortal(
    <Overlay isActive={module ? isActive : false} dismisable={onClose}>
      <div className="popup-container" onClick={(e) => e.stopPropagation()}>
        <div className="popup-elipsis" onClick={onClose}/>
        <div className='empty-layer'></div>
        <div className="popup-header-container">
          <button className="sub-module-close-button" onClick={onClose}>
            <img src={CloseCircle} alt="Close" className="close-icon" />
          </button>
        </div>
        
        <div className="popup-header">
          <h2 className="popup-title">{module?.moduleName}</h2>
          <p className="popup-description">{module?.moduleDescription}</p>
        </div>
        
        <div className="sub-module-detail-popup-content">
          {module?.subModules
            .filter((sub) => sub.selected)
            .map((sub, index) => (
              <div key={sub.subModuleId} className="default-submodule-item">
                <h3 className="default-submodule-title">
                  {index + 1}. {sub.subModuleName}
                </h3>
                {sub.subModuleDescription && (
                  <p className="default-submodule-description">
                    {sub.subModuleDescription}
                  </p>
                )}
              </div>
            ))}
        </div>
        <div className="popup-elipsis footer" onClick={onClose}/>
      </div>
    </Overlay>,
    document.body
  );
};

export default SubModulesPopup;