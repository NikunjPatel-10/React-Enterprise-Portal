import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import RadioButton from '../../../../shared/components/RadioButton/RadioButton';
import Input from '../../../../shared/components/Inputs/Input/Input';
import { setCustomEndDate, setCustomStartDate, setLastActivity } from '../../utilities/slices/singleResourceActivityFilterSlice';


const lastActivityOptions = [
  'Last week',
  'Last 30 days',
  'Last 3 months',
  'Last 6 months',
  'Last 12 months',
  'Custom',
];

const LastActivity: React.FC = () => {
  const dispatch = useDispatch();

  const { selectedLastActivity, customStartDate, customEndDate } = useSelector(
    (state: RootState) => state.singleResourceActivityfilters
  );
  

  const handleRadioChange = (val: string) => {
  
    dispatch(setLastActivity(val));
  };

  const handleStartDateChange = (value: string) => {
    dispatch(setCustomStartDate(value));
  };

  const handleEndDateChange = (value: string) => {
    dispatch(setCustomEndDate(value));
  };

  return (
    <div className="filter-section">
      <h4 className="filter-subtitle">Last Activity</h4>

      {lastActivityOptions.map(option => (
        <RadioButton
          key={option}
          label={option}
          value={option}
          name="last-activity"
          checked={selectedLastActivity === option}
          onChange={handleRadioChange}
        />
      ))}

      {selectedLastActivity === 'Custom' && (
        <div className="custom-date-range" style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <Input
            type="date"
            label="Start Date"
            value={customStartDate || ''}
            onChange={(e) => handleStartDateChange(e.target.value)}
          />
          <Input
            type="date"
            label="End Date"
            value={customEndDate || ''}
            onChange={(e) => handleEndDateChange(e.target.value)}
          />
        </div>
      )}
    </div>
  );
};

export default LastActivity;
