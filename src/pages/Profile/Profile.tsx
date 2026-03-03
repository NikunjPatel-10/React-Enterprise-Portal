import React, { useEffect, useState } from 'react'
import "./Profile.css"
import TopCardSummary from './components/ProfileCard/ProfileCard';
import Sidebar from './components/Sidebar/Sidebar';
import ProfileInformation from './components/ProfileInformation/ProfileInformation';
import { useSearchParams } from 'react-router-dom';
import SelectedModules from './components/SelectedModules/SelectedModules';
import { defaultModules, selectedIndustryModules } from '../../shared/utilities/model/modules';
import BillingHistory from './components/BillingHistory/BillingHistory';
import SubscriptionOverview from './components/SubscriptionOverview/SubscriptionOverview';
import { useBreadcrumb } from "../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";

const Profile = () => {
  const [searchParams] = useSearchParams();
  const tab = searchParams.get('profileTab') || 'profile';
  const [compnayProfile, setCompanyProfile] = useState(null)
  const { setBreadcrumbs } = useBreadcrumb();
  useEffect(() => {
    // Base breadcrumbs
    const baseCrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
    ];

    // Last breadcrumb (active)
    const lastCrumb = [
      {
        label: ROUTE_LABELS[ROUTES.PROFILE],
        active: true
      }
    ];

    setBreadcrumbs([...baseCrumbs, ...lastCrumb]);
  }, [tab, searchParams, setBreadcrumbs]);

  const tabComponents: Record<string, React.ReactNode> = {
    profile: <ProfileInformation setCompanyProfile={setCompanyProfile} />,
    modules: <SelectedModules defaultModules={defaultModules}
      industryModules={selectedIndustryModules} />,
    billing: <BillingHistory />,
    subscription: <SubscriptionOverview />

  };

  return (
    <div className="dashboard-layout">
      <div className="top-section">
        <TopCardSummary compnayProfile={compnayProfile} />
      </div>
      <div className="dashboard-layout-body">
        <Sidebar />
        <div className="dashboard-layout-content">{tabComponents[tab]}</div>
      </div>
    </div>
  );
}

export default Profile