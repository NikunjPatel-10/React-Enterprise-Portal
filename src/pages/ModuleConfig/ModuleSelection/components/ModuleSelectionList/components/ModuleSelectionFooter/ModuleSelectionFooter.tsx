

import React from 'react';
import './ModuleSelectionFooter.css'; 
import Button from '../../../../../../../shared/components/Buttons/Button';
interface ModuleSelectionFooterProps {
    totalPrice: number;
    onSkip?: () => void;
    onSaveContinue?: () => void;
  }
  
  const ModuleSelectionFooter: React.FC<ModuleSelectionFooterProps> = ({ totalPrice,onSkip,onSaveContinue }) => {
    return (
      <div className="module-footer">
        <div className="footer-cost">
          <div className="footer-label">Total Cost ({ totalPrice && totalPrice === 0 ? 0 : 'Default module + Selected module'})</div>
         {totalPrice !== 0  && <div className="footer-price">₹ { totalPrice.toLocaleString()}</div>}
        </div>
        <div className="footer-actions">
          <Button variant='secondary'  onClick={onSkip}>Skip</Button>
          <Button variant='primary' disabled={totalPrice === 0} onClick={onSaveContinue} >Save & Continue</Button>
        </div>
      </div>
    );
  };
  
  export default ModuleSelectionFooter;