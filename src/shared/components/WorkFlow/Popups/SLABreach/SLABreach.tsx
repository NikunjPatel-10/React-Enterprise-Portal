import React, { useState, useCallback } from 'react';
import styles from './SLABreachForm.module.css';
import SelectInput from '../../../Inputs/SelectInput/SelectInput';
import Button from '../../../Buttons/Button';
import {  AddCircular2, CloseCircle, Minus } from '../../../../utilities/assets/shared.assets';

interface SLABreachFormProps {
  nodeId: string;
  onSubmit: (nodeId: string, values: {
    sendNotifications: boolean;
    frequency?: number;
    repeatEvery?: string;
    status?: string;
  }) => Promise<void>;
  onClose: () => void;
  initialBreachReason?: string;
  initialEscalationLevel?: string;
}

const SLABreachForm: React.FC<SLABreachFormProps> = ({
  nodeId,
  onSubmit,
  onClose,
  initialBreachReason = '',
  initialEscalationLevel = '',
}) => {
  const [sendNotifications, setSendNotifications] = useState(false);
  const [frequency, setFrequency] = useState(2);
  const [repeatEvery, setRepeatEvery] = useState('Day');
  const [status, setStatus] = useState('');

  const handleToggle = useCallback(() => {
    setSendNotifications((prev) => !prev);
  }, []);

  const handleFrequencyChange = useCallback((increment: boolean) => {
    setFrequency((prev) => {
      const newValue = increment ? prev + 1 : prev - 1;
      return newValue < 1 ? 1 : newValue;
    });
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const values = {
      sendNotifications,
      ...(sendNotifications && {
        frequency,
        repeatEvery,
      }),
      status: status || undefined,
    };
    await onSubmit(nodeId, values);
    onClose();
  }, [nodeId, sendNotifications, frequency, repeatEvery, status, onSubmit, onClose]);

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.header}>
        <h2 className={styles.title}>SLA Breach</h2>
        <button type="button" className={styles.closeButton} onClick={onClose}>
          <img src={CloseCircle} alt="Close" />
        </button>
      </div>

      <div className={styles.sendNotificationTitle} >
        <div className={styles.labelRow}>
          <label className={styles.label}>Send Notifications</label>
          <label className={styles.toggleContainer}>
            <input
              type="checkbox"
              id="sendNotifications"
              checked={sendNotifications}
              onChange={handleToggle}
              className={styles.toggleInput}
            />
            <span className={`${styles.toggleSlider} ${sendNotifications ? styles.toggleOn : ''}`} />
          </label>
        </div>
      </div>

      {sendNotifications && (
        <div className={styles.expandedSection}>
          <div className={styles.section}>
            <div className={styles.labelRow}>
              <label className={styles.label}>Frequency</label>
              <div className={styles.frequencyContainer}>
                <button
                  type="button"
                  className={styles.frequencyButton}
                  onClick={() => handleFrequencyChange(false)}
                >
                  <img src={Minus} alt='-'/>
                </button>
                <span className={styles.frequencyValue}>{frequency}</span>
                <button
                  type="button"
                  className={styles.frequencyButton}
                  onClick={() => handleFrequencyChange(true)}
                >
                    <img src={AddCircular2} alt='+'/>
                </button>
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <label className={styles.label}>Repeats every</label>
            <SelectInput
            options={[
                { value: 'Day', label: 'Day' },
                { value: 'Week', label: 'Week' },
                { value: 'Month', label: 'Month' },
            ]}
            onChange={(value) => {
              if (typeof value === 'string') setRepeatEvery(value);
              else if (Array.isArray(value) && value.length > 0) setRepeatEvery(value[0]);
            }}
            value={repeatEvery}
            />
           
          </div>

          <div className={styles.note}>
            Calculated in working days (Monday to Friday), based on an 8-hour workday.
          </div>
        </div>
      )}

      <div className={styles.section}>
        <label className={styles.label}>Change Status</label>
        <SelectInput
        options={[
            { value: 'In Progress', label: 'In Progress' },
            { value: 'Escalated', label: 'Escalated' },
            { value: 'Resolved', label: 'Resolved' },
            { value: 'Closed', label: 'Closed' },
        ]}
        onChange={(value) => {
          if (typeof value === 'string') setStatus(value);
          else if (Array.isArray(value) && value.length > 0) setStatus(value[0]);
          else setStatus('');
        }}
        value={status}
        />
      
      </div>

      <div className={styles.footer}>
        <Button  type="submit">Save</Button>
      </div>
    </form>
  );
};

export default SLABreachForm;