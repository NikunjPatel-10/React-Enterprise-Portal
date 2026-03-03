import { configureStore } from '@reduxjs/toolkit';
import filtersSlice from '../pages/Activity/utilities/slices/filterSlice';
import resourceTypesSlice from '../pages/Activity/utilities/slices/resourceTypeSlice';
import activityTypesSlice from '../pages/Activity/utilities/slices/actitvityTypeSlice';
import systemUsersSlice from '../pages/Activity/utilities/slices/systemUserSlice';
import activitiesSlice from '../pages/Activity/utilities/slices/activitiesSlice';
import singleResourceActivitySlice from '../pages/ResourceEnrichmentHistory/utilities/slices/singleResourceActivitySlice';
import singleResourceActivityfilterSlice from '../pages/ResourceEnrichmentHistory/utilities/slices/singleResourceActivityFilterSlice';
import singleActivitySlice from '../pages/Activity/utilities/slices/singleActivitySlice';
import transactionFormSlice from '../shared/components/TransactionComponents/utilities/slices/transactionFormSlice';
import taxationCalculationSlice from '../shared/components/TransactionComponents/utilities/slices/taxationCalculationSlice';

export const store = configureStore({
  reducer: {
    filters: filtersSlice.reducer,
    resourceTypes: resourceTypesSlice.reducer,
    activityTypes: activityTypesSlice.reducer,
    systemUsers: systemUsersSlice.reducer,
    activities:activitiesSlice.reducer,
    singleResourceActivity:singleResourceActivitySlice.reducer,
    singleResourceActivityfilters:singleResourceActivityfilterSlice.reducer,
    singleActivity:singleActivitySlice.reducer,
    transactionFormData: transactionFormSlice.reducer,
    taxationCalculation: taxationCalculationSlice.reducer

  },
});