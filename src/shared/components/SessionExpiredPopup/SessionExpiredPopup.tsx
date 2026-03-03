import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./SessionExpiredPopup.module.css";
import Overlay from "../Overlay/Overlay";
import ReactDOM from "react-dom";
import { ErrorPNG } from "../../utilities/assets/shared.assets";

const SessionExpiredPopup: React.FC = () => {
  const navigate = useNavigate();

  /**
   * remove the refresh token from local and session storage
   * redirect user to login after 3 second
   */
  useEffect(() => {
    localStorage.removeItem("refreshToken");
    sessionStorage.removeItem("refreshToken");
    localStorage.removeItem("jwt_access_token");
    sessionStorage.removeItem("jwt_access_token");
    const timer = setTimeout(() => {
      navigate("/login");
    }, 3000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return ReactDOM.createPortal(
    <Overlay isActive={true} >
      <div className={styles.container} onClick={(e) => e.stopPropagation()}>
        <div
          className={`${styles.elipsis} ${styles.elipsisFailed}`}
        />
        <div className="empty-layer"></div>

        <div className={styles.content}>
          <div className={styles.image}>
            <img src={ErrorPNG} alt="Error Icon" />
          </div>
          <div className={styles.text}>
            <h2 className={styles.heading}>Your session has expired</h2>
            <p className={styles.description}>You will be redirected to the login page.</p>     
          </div>
        </div>
      
      </div>
    </Overlay>,
    document.body
  );
};

export default SessionExpiredPopup;
