import React, { useState } from 'react';
import styles from './SendForApprovalPopup.module.css';
import Button from '../../Buttons/Button';
import { CloseCircle } from '../../../utilities/assets/shared.assets';

interface SendForApprovalPopupProps {
  nodeId: string;
  initialDays?: number;
  initialApprovers?: number;
  initialThreshold?: number;
  onSubmit: (nodeId: string, values: { days: number; approvers: number; threshold: number }) => Promise<void>;
  onClose: () => void;
}

const SendForApprovalPopup: React.FC<SendForApprovalPopupProps> = ({
  nodeId,
  initialDays = 0,
  initialApprovers = 0,
  initialThreshold = 0,
  onSubmit,
  onClose,
}) => {
  const [days, setDays] = useState(initialDays);
  const [approvers, setApprovers] = useState(initialApprovers);
  const [threshold, setThreshold] = useState(initialThreshold);

  const handleSubmit = async () => {
    try {
      await onSubmit(nodeId, { days, approvers, threshold });
      onClose();
    } catch (error) {
      console.error('Error during form submission:', error);
    }
  };

  return (
    <div className={styles.popup}>
      <div className={styles.header}>
        <h3>Send for Approval</h3>
        <button onClick={onClose} className={styles.closeButton}>
          <img src={CloseCircle}/>
        </button>
      </div>
      
      <div className={styles.formGroup}>
        <label>Approve with in</label>
        <div className={styles.inputWithUnit}>
          <input
            type="number"
            value={days || ''}
            onChange={(e) => setDays(Number(e.target.value) || 0)}
            placeholder="00"
            min="0"
          />
          <span>Days</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        
        
        <div className={styles.formGroup} style={{ flex: 1 }}>
          <label >Number of Approvers</label>
        
        <div className={styles.inputWithUnit}>
           <input
            type="number"
            value={approvers || ''}
            onChange={(e) => setApprovers(Number(e.target.value) || 0)}
            placeholder="00"
            min="0"
            style={{border: '1px solid #e5e7eb', borderRadius: '8px'}}
            // style={{ width: '100%', padding: '8px', border: '1px solid #e5e7eb', borderRadius: '4px', fontSize: '14px' }}
          />
          </div> 
        </div>

        <div className={styles.formGroup} style={{ flex: 1 }}>
          <label>Approval Threshold</label>
          <div className={styles.inputWithUnit}>
            <input
              type="number"
              value={threshold || ''}
              onChange={(e) => setThreshold(Number(e.target.value) || 0)}
              placeholder="00"
              min="0"
              max="100"
            />
            <span>%</span>
          </div>
        </div>


      </div>
<div style={{display:"flex", width:"100%", justifyContent:"end", alignItems:"center", paddingTop:"12px"}}>
    <Button onClick={handleSubmit} >
        Save
      </Button>

  </div>
  
    </div>
  );
};

export default SendForApprovalPopup;