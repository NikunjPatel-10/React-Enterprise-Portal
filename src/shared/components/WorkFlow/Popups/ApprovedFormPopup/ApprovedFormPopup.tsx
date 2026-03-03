
import { useState } from 'react';
import SelectInput from '../../../Inputs/SelectInput/SelectInput';
import './ApprovedFormPopup.css'; // Assuming you have a CSS file for styling
import Button from '../../../Buttons/Button';
import { CloseCircle } from '../../../../utilities/assets/shared.assets';


interface ApprovedFormProps {
  nodeId: string;
  onSubmit: (nodeId: string, values: { approvedBy: string; approvalDate: string }) => void;
  onClose: () => void;
  initialApprovedBy?: string;
  initialApprovalDate?: string;
}

const ApprovedForm: React.FC<ApprovedFormProps> = ({
  nodeId,
  onSubmit,
  onClose,
  initialApprovedBy = '',
  initialApprovalDate = '',
}) => {
  const [status, setStatus] = useState<string>(initialApprovedBy || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const currentDate = new Date().toISOString().split('T')[0]; // Format as YYYY-MM-DD
    onSubmit(nodeId, {
      approvedBy: status,
      approvalDate: currentDate,
    });
    onClose();
  };

  return (
    <div className="approved-form-container">

      <div className="approved-form-header">
        <h2 className="approved-form-title">Approved</h2>
        <button className="approved-form-close" onClick={onClose}>
          <img src={CloseCircle} alt="Close" />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="approved-form-field">
          <label className="approved-form-label">Update Status</label>

          <SelectInput
          options={[
            { value: 'Approved', label: 'Approved' },
            { value: 'Pending', label: 'Pending' },
            { value: 'On Hold', label: 'On Hold' },
          ]}
          placeholder="Select Status"
          value={status}
          onChange={(value) => setStatus(Array.isArray(value) ? value[0] ?? '' : value)}
          />
        
        </div>

<div className='approved-save-button'>
<Button type="submit">
          Save
        </Button>
</div>
        
      </form>
    </div>
  );
};

export default ApprovedForm;