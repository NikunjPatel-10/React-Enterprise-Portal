import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../shared/components/Buttons/Button';
import '../shared/styles/AccessDenied.css';

const AccessDenied: React.FC = () => {
  const navigate = useNavigate();

  const handleGoBack = () => {
    const prevPath = document.referrer;  
    if (prevPath ) {
      navigate(prevPath);
    } 
  };
  

  const handleGoHome = () => {
    navigate('/home'); 
  };

  return (
    <div className="access-denied-container">
      <div className="access-denied-content">
        <div className="access-denied-icon">
          <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="40" cy="40" r="40" fill="#FEE2E2" />
            <path d="M40 20C28.954 20 20 28.954 20 40C20 51.046 28.954 60 40 60C51.046 60 60 51.046 60 40C60 28.954 51.046 20 40 20ZM44.364 50.7071L40 46.3431L35.636 50.7071L29.293 44.3641L33.657 40.0001L29.293 35.6361L35.636 29.2931L40 33.6571L44.364 29.2931L50.707 35.6361L46.343 40.0001L50.707 44.3641L44.364 50.7071Z" fill="#EF4444" />
          </svg>
        </div>
        <h1 className="access-denied-title">Access Denied</h1>
        <p className="access-denied-message">
          You don't have permission to access this page. Please contact your administrator if you believe this is an error.
        </p>
        <div className="access-denied-buttons">
          <Button 
            variant="secondary" 
            onClick={handleGoBack}
            style={{ marginRight: '10px' }}
          >
            Go Back
          </Button>
          <Button 
            variant="primary" 
            onClick={handleGoHome}
          >
            Go to Home
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AccessDenied;