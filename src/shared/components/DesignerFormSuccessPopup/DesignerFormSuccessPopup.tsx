import React from 'react';
import ReactDOM from 'react-dom';
import styles from './DesignerFormSuccessPopup.module.css'
import { CloseCircle } from '../../utilities/assets/shared.assets';
import Overlay from '../Overlay/Overlay';
import {STRINGS} from "../../../core/utilities/constants/strings.tsx";



type SaveDynamicFormSuccessPopupProps = {
  isActive: boolean;
  onClose: () => void;

};

const DesignerFormSuccessPopup: React.FC<SaveDynamicFormSuccessPopupProps> = ({
  isActive,
  onClose,

}) => {
  return ReactDOM.createPortal(
    <Overlay isActive={isActive} dismisable={onClose}>
      <div className={styles['designation-success-popup-container']} onClick={(e) => e.stopPropagation()}>
        <button className={styles['designation-success-popup-close']} onClick={onClose}>
          <img src={CloseCircle} alt="Close" />
        </button>
        <div className={styles['designation-success-popup-background-blur']} />
        <div className={styles['designation-success-popup-content']}>
          <div className={styles['designation-success-popup-text']}>
            <h3 className={styles['designation-success-popup-title']}>{STRINGS.DYNAMIC_FORM_SAVED}</h3>
          </div>
        </div>

      </div>
    </Overlay>,
    document.body
  );
};

export default DesignerFormSuccessPopup;