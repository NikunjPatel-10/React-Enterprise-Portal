import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../../store/store';
import './ActivityTypes.css';
import CheckboxButton from '../../../../shared/components/CheckBox/CheckBox';
import SearchBar from '../../../../shared/components/Inputs/SearchBar/SearchBar';
import Button from '../../../../shared/components/Buttons/Button';
import { ArrowTop, ArrowDown } from '../../../../shared/utilities/assets/shared.assets';
import { setActivityTypes, setPage } from '../../utilities/slices/filterSlice';
import Chip from '../../../../shared/components/Chip/Chip';
import { applyFilters } from '../../utilities/helper/applyFilters';
import { resetActivities } from '../../utilities/slices/activitiesSlice';

const ActivityTypes: React.FC = () => {
  const dispatch = useDispatch();
   const activityTypes = useSelector(
    (state: RootState) => state.activityTypes.data
  );

  const selectedActivityTypes = useSelector(
    (state: RootState) => state.filters.selectedActivityTypes
  );
  const filters = useSelector((state: RootState) => state.filters);
  const [showMore, setShowMore] = useState(false);
  const [searchValue, setSearchValue] = useState('');

  // Collapse see more when searching
  useEffect(() => {
    if (searchValue.trim() !== '') {
      setShowMore(false);
    }
  }, [searchValue]);

 // Filtered list based on search text
const normalizedSearch = searchValue.trim().toLowerCase();

let filteredActivityTypes = activityTypes.filter((type) =>
  type.activityTypeName.toLowerCase().includes(normalizedSearch)
);


// If an exact match is found, only show that
const exactMatch = activityTypes.find(
  (type) => type.activityTypeName.toLowerCase() === normalizedSearch
);
if (exactMatch) {
  filteredActivityTypes = [exactMatch];
}


  // Show all results when searching, else slice logic
  const displayedTypes =
    searchValue.trim() !== ''
      ? filteredActivityTypes
      : showMore
      ? filteredActivityTypes
      : filteredActivityTypes.slice(0, 5);

  const handleToggle = (code: string) => {
    let updated;
    if (selectedActivityTypes.includes(code)) {
      updated = selectedActivityTypes.filter((c) => c !== code);
    } else {
      updated = [...selectedActivityTypes, code];
    }
    dispatch(setActivityTypes(updated));
  };

  const handleReset = () => {
    const updatedFilters = { ...filters, selectedActivityTypes: [] };
    dispatch(setActivityTypes([]));
    dispatch(resetActivities()); // Clear activities
    dispatch(setPage(1)); // Reset page to 1
    applyFilters(dispatch, updatedFilters);
  };

  return (
    <div className="filter-section">
      <h4 className="filter-subtitle">Activity Types</h4>

      {/* Selected chips */}
      {selectedActivityTypes.length > 0 && (
        <div className="selected-activity-type-wrapper">
          {selectedActivityTypes.map((code) => {
            const type = activityTypes.find(
              (t) => t.activityTypeCode === code
            );
            if (!type) return null;
            return (
              <Chip
                key={code}
                label={type.activityTypeName}
                onDelete={() => handleToggle(code)}
              />
            );
          })}
        </div>
      )}

      <div className="reset-wrapper">
        <SearchBar
          searchValue={searchValue}
          onChange={setSearchValue}
          placeholder="Search activity type..."
        />
        <Button variant="tertiary" onClick={handleReset}>
          Reset
        </Button>
      </div>

      {/* Checkbox list */}
      <div
        className={`activity-type-list-wrapper ${
          showMore ? 'expanded' : ''
        }`}
      >
        {displayedTypes.length > 0 ? (
          displayedTypes.map((type) => (
            <CheckboxButton
              key={type.activityTypeCode}
              label={type.activityTypeName}
              value={type.activityTypeCode}
              name="activityTypes"
              checked={selectedActivityTypes.includes(type.activityTypeCode)}
              onChange={() => handleToggle(type.activityTypeCode)}
            />
          ))
        ) : (
          <div className="no-results">No results found</div>
        )}
      </div>

      {/* Show more button */}
      {searchValue.trim() === '' && filteredActivityTypes.length > 5 && (
        <div
          className="show-more-wrapper"
          onClick={() => setShowMore((prev) => !prev)}
        >
          <img
            src={showMore ? ArrowTop : ArrowDown}
            alt="Toggle"
            style={{ marginRight: '4px' }}
          />
          {showMore ? 'See Less' : 'See More'}
        </div>
      )}
    </div>
  );
};

export default ActivityTypes;
