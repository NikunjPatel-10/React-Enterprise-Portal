
import { useNavigate, useSearchParams } from 'react-router-dom';
import './Sidebar.css';

const sidebarOptions = [
  { key: 'profile', label: 'Profile Informations' },
  { key: 'modules', label: 'Selected Modules' },
  { key: 'billing', label: 'Billing Informations' },
  { key: 'subscription', label: 'Subscription Overview' },
];

export default function Sidebar() {
  const [searchParams] = useSearchParams();
  const currentTab = searchParams.get('profileTab') || 'profile';
  const navigate = useNavigate();

  return (
    <div className="profile-sidebar">
      {sidebarOptions.map(({ key, label }) => (
        <div
          key={key}
          className={`profile-sidebar-option ${currentTab === key ? 'profile-sidebar-option-active' : ''}`}
          onClick={() => navigate(`?profileTab=${key}`)}
        >
          {label}
        </div>
      ))}
    </div>
  );
}
