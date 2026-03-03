import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import "./Activity.css"
import Activities from './components/Activities/Activities'
import { fetchResourceTypes, fetchActivityTypes, fetchSystemUsers } from "./utilities/services/activityService";
import FiltersWrapper from "./components/FiltersWrapper/FiltersWrapper";
import { applyFilters } from "./utilities/helper/applyFilters";
import { replaceAll, resetFilters, setPage } from "./utilities/slices/filterSlice";
import { resetActivities } from "./utilities/slices/activitiesSlice";
import {RootState} from "@reduxjs/toolkit/query";
import {ROUTE_LABELS} from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import {useBreadcrumb} from "../../store/breadcrumbContext.tsx";
import {useSearchParams} from "react-router-dom";
import { lockScroll, unlockScroll } from "../../shared/utilities/functions/scrollLock.ts";
import { useActivityUrlSync } from "./utilities/hooks/useActivityUrlSync.ts";

const Activity = () => {
  const dispatch = useDispatch();
  const filters = useSelector((state: RootState) => state.filters);
  const {setBreadcrumbs} = useBreadcrumb();
  const [searchParams, setSearchParams] = useSearchParams();
  

  useEffect(() => {
    // Base breadcrumbs
    const baseCrumbs = [
      {label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME},
    ];

    // Last breadcrumb (active)
    const lastCrumb = [
      {
        label: ROUTE_LABELS[ROUTES.ACTIVITY],
        active: true
      }
    ];

    setBreadcrumbs([...baseCrumbs, ...lastCrumb]);
  }, [ searchParams, setBreadcrumbs]);

  useEffect(() => {
    dispatch(fetchResourceTypes());
    dispatch(fetchActivityTypes());
    dispatch(fetchSystemUsers());
    // applyFilters(dispatch, filters);
  }, [dispatch]);
   // UseEffect to Lock the scroll of the body using lockscroll function
      useEffect(() => {
          lockScroll();
          return () => {
              unlockScroll();
          };
      }, []);

  const handleApply = () => {
    dispatch(resetActivities());
    dispatch(setPage(1));
    applyFilters(dispatch, filters);
  };

  const handleClear = () => {
    const defaultFilters = {
      selectedResourceType: [],
      selectedSystemUsers: [],
      selectedActivityTypes: [],
      selectedLastActivity: 'Last Week',
      customStartDate: null,
      customEndDate: null,
      searchQuery: '',
      sort: 'DESC',
      page: 1,
      pageSize: 10,
    };
  
    dispatch(replaceAll(defaultFilters));
    dispatch(resetActivities());
    dispatch(setPage(1));
  
    // Clear URL
    setSearchParams({});
  
    applyFilters(dispatch, defaultFilters);
  };



  return (
    <div className='activities-wrapper'>

      <div className='activity-history-container'>
        <FiltersWrapper onApply={handleApply} onClear={handleClear} />
        <Activities
   
         />
      </div>

    </div>
  )
}

export default Activity