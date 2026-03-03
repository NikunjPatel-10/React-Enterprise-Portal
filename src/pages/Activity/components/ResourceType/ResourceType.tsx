import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Button from '../../../../shared/components/Buttons/Button';
import { STRINGS } from '../../../../core/utilities/constants/strings';
import { setPage, setResourceType } from '../../utilities/slices/filterSlice';
import { applyFilters } from '../../utilities/helper/applyFilters';
import { resetActivities } from '../../utilities/slices/activitiesSlice';
import SearchableMultiSelectInput from '../../../../shared/components/Inputs/SearchableMultiSelectInput/SearchableMultiSelectInput';
import Chip from '../../../../shared/components/Chip/Chip';
import { RootState } from '../../../../store/store';

const ResourceType: React.FC = () => {
  const dispatch = useDispatch();

  const resourceTypes = useSelector((state: RootState) => state.resourceTypes.data);
  const selectedResourceType = useSelector((state: RootState) => state.filters.selectedResourceType);
  const filters = useSelector((state: RootState) => state.filters);


  // Handler when a resource type is selected
  const handleChange = (value: any) => {
    console.log("value",value)
    dispatch(setResourceType(value));
  };

  const handleToggle = (resourceTypeCode: string) => {
    let updated;
    if (selectedResourceType.includes(resourceTypeCode)) {
      updated = selectedResourceType.filter((c) => c !== resourceTypeCode);
    } else {
      updated = [...selectedResourceType, resourceTypeCode];
    }
    dispatch(setResourceType(updated));
  };

  // Reset the selection
  const handleReset = () => {
    const updatedFilters = { ...filters, selectedResourceType: [] };
    dispatch(setResourceType([]));
    dispatch(resetActivities()); // Clear activities
    dispatch(setPage(1)); // Reset page to 1
    applyFilters(dispatch, updatedFilters);
  };

  return (
    <div className="filter-section">
      <h4 className="filter-subtitle">Resource Type</h4>

      {/* Selected Chips */}
      {selectedResourceType.length > 0 && (
        <div
          className='selected-activity-type-wrapper'
        >
          {selectedResourceType.map((resourceTypeCode) => {
            const resourceData = resourceTypes.find((item) => item.resourceTypeCode === resourceTypeCode);
            if (!resourceData) return null;
            return (
              <Chip
                key={resourceTypeCode}
                label={resourceData.resourceTypeName}
                onDelete={() => handleToggle(resourceTypeCode)}
              />
            );
          })}
        </div>
      )}
      <div className="reset-wrapper">
        <SearchableMultiSelectInput
          options={resourceTypes.map((item: any) => ({
            label: item?.resourceTypeName,
            value: item?.resourceTypeCode,
          }))}
          value={selectedResourceType}
          onChange={(val: any) => handleChange(val)}
          placeholder={STRINGS.SELECT_RESOURCE_TYPE}
        />
        <Button onClick={handleReset} variant="tertiary">
          Reset
        </Button>
      </div>
    </div>
  );
};

export default ResourceType;
