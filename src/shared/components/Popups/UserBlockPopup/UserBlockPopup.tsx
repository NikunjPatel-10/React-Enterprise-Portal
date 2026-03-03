import React from 'react';
import ReactDOM from 'react-dom';
import styles from './UserBlockPopup.module.css'
import { CloseCircle } from '../../../utilities/assets/shared.assets';
import Button from '../../Buttons/Button';
import Overlay from '../../Overlay/Overlay';
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";




type UserBlockPopupProps = {
  isActive: boolean;
  onClose: () => void;
  message:string

};

const UserBlockPopup: React.FC<UserBlockPopupProps> = ({
  isActive,
  onClose,
  message

}) => {
  // if (!isActive) return null;

  return ReactDOM.createPortal(
    <Overlay isActive={isActive} dismisable={onClose}>
      <div className={styles['user-block-popup-container']} onClick={(e) => e.stopPropagation()}>
        <button className={styles['user-block-popup-close']} onClick={onClose}>
          <img src={CloseCircle} alt="Close" />
        </button>
        <div className={styles['user-block-popup-background-blur']} />
        <div className={styles['user-block-popup-content']}>
          <div className={styles['user-block-popup-text']}>
            <p className={styles['user-block-popup-message']}>
          {message}
            </p>
          </div>
        </div>
        <div className={styles['user-block-popup-actions']}>
          <Button variant="secondary" onClick={onClose}>
            {STRINGS.OK}
          </Button>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default UserBlockPopup;