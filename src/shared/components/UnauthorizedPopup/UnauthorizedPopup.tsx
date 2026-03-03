import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';
import { useNavigate } from 'react-router-dom';
import styles from './UnauthorizedPopup.module.css';
import Button from '../Buttons/Button';
import Overlay from '../Overlay/Overlay';
import { ErrorPNG} from '../../utilities/assets/shared.assets';

const Unauthorized = () => {
  const navigate = useNavigate();

  /**
   * to navigate to login page
   */
  const handleGoLogin = () => {
     localStorage.clear();
    sessionStorage.clear()
    navigate('/login');
  };

  return ReactDOM.createPortal(
    <Overlay isActive={true} onEnterClick={handleGoLogin}>
      <div className={styles.container} onClick={(e) => e.stopPropagation()}>
        <div
          className={`${styles.elipsis} ${styles.elipsisFailed}`}
          onClick={handleGoLogin}
        />
        <div className="empty-layer"></div>

        <div className={styles.content}>
          <div className={styles.image}>
            <img src={ErrorPNG} alt="Unauthorized Icon" />
          </div>
          <div className={styles.text}>
            <h2 className={styles.heading}>Unauthorized</h2>
            <p className={styles.description}>
              Your session has expired. Please login again to continue.
            </p>
          </div>
        </div>

        <div className={styles.buttonContainer}>
          <Button variant="primary" onClick={handleGoLogin}>
            Go to Login
          </Button>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default Unauthorized;