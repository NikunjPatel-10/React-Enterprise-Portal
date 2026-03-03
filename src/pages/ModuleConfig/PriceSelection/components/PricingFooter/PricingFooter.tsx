import React from 'react';
import './PricingFooter.css';
import Button from '../../../../../shared/components/Buttons/Button';
import { InfoCircle } from '../../../../../shared/utilities/assets/shared.assets';
import Tooltip from '../../../../../shared/components/Tooltip/Tooltip';
import Loader from '../../../../../shared/components/Loader/Loader';

interface PricingFooterProps {
  onselectstart: () => void;
  onBack: () => void;
  disabled: boolean;
}

const PricingFooter: React.FC<PricingFooterProps> = ({ onselectstart, onBack, disabled }) => {
  return (
    <div className="module-footer">
      <div className="footer-content">
        <div className="footer-label">
          15 Days Trial
          <Tooltip content="You will be starting your 15-day free trial period!">
            <img height={24} width={24} src={InfoCircle} alt="Info" />
          </Tooltip>
        </div>
      </div>
      <div className="footer-actions">
        <Button variant="secondary" onClick={onBack}>
          Back
        </Button>
        <Button variant="primary" onClick={onselectstart} disabled={disabled}>
            Start Using Trial Plan
        </Button>
      </div>
    </div>
  );
};

export default PricingFooter;