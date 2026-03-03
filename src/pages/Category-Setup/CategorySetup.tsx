
import { useEffect } from 'react';
import { ROUTES } from '../../core/utilities/constants/routes';
import { ROUTE_LABELS } from '../../shared/components/BreadCrumb/BreadCrumb';
import { useBreadcrumb } from '../../store/breadcrumbContext';
import CategoryList from './component/CategoryList/CategoryList';

const CategorySetup = () => {

  const { setBreadcrumbs } = useBreadcrumb();

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.CATEGORY_SETUP],
        link: ROUTES.CATEGORY_SETUP,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);
  return (
    <>
      <CategoryList />
    </>
  )
}

export default CategorySetup