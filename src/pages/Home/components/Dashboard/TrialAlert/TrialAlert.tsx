import React from 'react';
import './TrialAlert.css';

const TrialAlert: React.FC = () => {
  const handlePayment = () => {
    // Logic to handle payment process
    console.log("Proceeding to payment...");
    // Redirect to payment page or open payment modal
    window.location.href = '/payment'; // Example redirect
  };

  return (
    <div className='trial-wrapper'>
   <div className="trial-banner">
      <span className="trial-text">
        Your trial period is ending soon! Complete your payment now to enjoy uninterrupted access to the platform.
      </span>
      <button className="trial-button" onClick={handlePayment}>
        Proceed to Pay
      </button>
    </div>
    </div>
 
  );
};

export default TrialAlert;
