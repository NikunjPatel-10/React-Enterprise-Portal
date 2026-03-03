
import { useState } from 'react';
import SelectInput from '../../../Inputs/SelectInput/SelectInput';
import './RejectedFormPopup.css'; // Assuming you have a CSS file for styling
import Button from '../../../Buttons/Button';
import { CloseCircle } from '../../../../utilities/assets/shared.assets';


interface rejectedFormProps {
  nodeId: string;
  onSubmit: (nodeId: string, values: { rejectedBy: string; approvalDate: string }) => void;
  onClose: () => void;
  initialrejectedBy?: string;
  initialApprovalDate?: string;
}

const RejectedForm: React.FC<rejectedFormProps> = ({
  nodeId,
  onSubmit,
  onClose,
  initialrejectedBy = '',
  initialRejectionDate = '',
}) => {
  const [status, setStatus] = useState<string>(initialrejectedBy || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const currentDate = new Date().toISOString().split('T')[0]; // Format as YYYY-MM-DD
    onSubmit(nodeId, {
      rejectedBy: status,
      approvalDate: currentDate,
    });
    onClose();
  };

  return (
    <div className="rejected-form-container">
      <div className="rejected-form-header">
        <h2 className="rejected-form-title">Rejected</h2>
        <button className="rejected-form-close" onClick={onClose}>
          <img src={CloseCircle} alt="Close" />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="rejected-form-field">
          <label className="rejected-form-label">Update Status</label>

          <SelectInput
          options={[
            { value: 'Rejected', label: 'Rejected' },
            { value: 'Pending', label: 'Pending' },
            { value: 'On Hold', label: 'On Hold' },
          ]}
          placeholder="Select Status"
          value={status}
          onChange={(value) => setStatus(Array.isArray(value) ? value[0] ?? '' : value)}
          />
        
        </div>

<div className='rejected-save-button'>
<Button type="submit">
          Save
        </Button>
</div>
        
      </form>
    </div>
  );
};

export default RejectedForm;