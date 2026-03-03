
import { useEffect } from 'react';
import { ROUTES } from '../../core/utilities/constants/routes';
import { ROUTE_LABELS } from '../../shared/components/BreadCrumb/BreadCrumb';
import { useBreadcrumb } from '../../store/breadcrumbContext';
import './CostCenterSetup.css'
import CostCenterList from "./component/CostCenterList/CostCenterList";

export const CostCenterSetup = () => {

  const { setBreadcrumbs } = useBreadcrumb();

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.COST_CENTER_SETUP],
        link: ROUTES.COST_CENTER_SETUP,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);

  return (
    <main >
     
        <div className="cost-center-list">
          <CostCenterList />

      </div>
    </main>
  );
};