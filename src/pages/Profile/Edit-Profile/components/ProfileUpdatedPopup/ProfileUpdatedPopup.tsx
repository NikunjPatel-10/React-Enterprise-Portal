import React from 'react';
import ReactDOM from 'react-dom';
import "./ProfileUpdatedPopup.css"
import Overlay from '../../../../../shared/components/Overlay/Overlay';
import { CloseCircle } from '../../../../../shared/utilities/assets/shared.assets';
import Button from '../../../../../shared/components/Buttons/Button';


type ProfileUpdatedPopupProps = {
  isActive: boolean;
  onClose: () => void;
  onViewProfile: () => void;
  onGoToDashboard: () => void;
};

const ProfileUpdatedPopup: React.FC<ProfileUpdatedPopupProps> = ({
  isActive,
  onClose,
  onViewProfile,
  onGoToDashboard,
}) => {
  // if (!isActive) return null;

  const handleViewProfile = () => {
    onViewProfile();
    // Navigate to /profile
    window.location.href = '/profile';
  };

  const handleGoToDashboard = () => {
    onGoToDashboard();
    // Navigate to /home
    window.location.href = '/home';
  };

  return ReactDOM.createPortal(
    <Overlay isActive={isActive} dismisable={onClose}>
      <div className="profile-updated-popup-container" onClick={(e) => e.stopPropagation()}>
        <button className="profile-updated-popup-close" onClick={onClose}>
          <img src={CloseCircle}/>
        </button>
        <div className='profile-updated-popup-background-blur'/>
        <div className="profile-updated-popup-content">
          {/* <div className="profile-updated-popup-icon">
            <img src={EmailVerified} alt="Success" className="profile-updated-popup-img" />
          </div> */}
          <div className="profile-updated-popup-text">
            <h3 className="profile-updated-popup-title">Profile Updated Successfully</h3>
            <p className="profile-updated-popup-message">
              Your profile details have been successfully updated. You can now start using our platform without any interruptions.
            </p>
          </div>
        </div>
        <div className="profile-updated-popup-actions">
          <Button variant="secondary" onClick={handleViewProfile}>
            View Profile
          </Button>
          <Button variant="primary" onClick={handleGoToDashboard}>
            Go to Dashboard
          </Button>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default ProfileUpdatedPopup;