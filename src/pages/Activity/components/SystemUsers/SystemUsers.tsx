import React, { useState, useMemo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../../store/store';
import './SystemUser.css'
import CheckboxButton from '../../../../shared/components/CheckBox/CheckBox';
import { ArrowTop, ArrowDown } from '../../../../shared/utilities/assets/shared.assets';
import SearchBar from '../../../../shared/components/Inputs/SearchBar/SearchBar';
import Button from '../../../../shared/components/Buttons/Button';
import { setPage, setSystemUsers } from '../../utilities/slices/filterSlice';
import Chip from '../../../../shared/components/Chip/Chip';
import { applyFilters } from '../../utilities/helper/applyFilters';
import { resetActivities } from '../../utilities/slices/activitiesSlice';

const SystemUsers: React.FC = () => {
  const dispatch = useDispatch();
  const systemUserList = useSelector(
    (state: RootState) => state.systemUsers.data
  );
  const selectedSystemUsers = useSelector(
    (state: RootState) => state.filters.selectedSystemUsers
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

    let filteredUsers = systemUserList.filter((user) =>
      user.name.toLowerCase().includes(normalizedSearch)
    );
  
    // If an exact match exists, show only that
    const exactMatch = systemUserList.find(
      (user) => user.name.toLowerCase() === normalizedSearch
    );
    if (exactMatch) {
      filteredUsers = [exactMatch];
    }

  const handleToggle = (userId: string) => {
    let updated;
    if (selectedSystemUsers.includes(userId)) {
      updated = selectedSystemUsers.filter((id) => id !== userId);
    } else {
      updated = [...selectedSystemUsers, userId];
    }
    dispatch(setSystemUsers(updated));
  };

  const handleReset = () => {
    const updateFilters = { ...filters, selectedSystemUsers: [] }
    dispatch(setSystemUsers([]));
    dispatch(resetActivities()); 
    dispatch(setPage(1)); 
    applyFilters(dispatch, updateFilters);
  };

  const displayedUsers = showMore ? filteredUsers : filteredUsers.slice(0, 5);

  return (
    <div className="filter-section">
      <h4 className="filter-subtitle">System Users</h4>

      {/* Selected Chips */}
      {selectedSystemUsers.length > 0 && (
        <div
          className='selected-activity-type-wrapper'
        >
          {selectedSystemUsers.map((userId) => {
            const user = systemUserList.find((u) => u.userId === userId);
            if (!user) return null;
            return (
              <Chip
                key={userId}
                label={user.name}
                onDelete={() => handleToggle(userId)}
              />
            );
          })}
        </div>
      )}

      {/* Search & Reset */}
      <div className='reset-wrapper'>
        <SearchBar
          searchValue={searchValue}
          onChange={setSearchValue}
          placeholder="Search system user..."
        />
        <Button onClick={handleReset} variant="tertiary">
          Reset
        </Button>
      </div>

      {/* Checkboxes */}
      <div
        className={`activity-type-list-wrapper ${showMore ? 'expanded' : ''}`}
      >
        {displayedUsers.length > 0 ? displayedUsers.map((user) => (
          <CheckboxButton
            key={user.userId}
            label={user.name}
            value={user.userId}
            name="systemUser"
            checked={selectedSystemUsers.includes(user.userId)}
            onChange={() => handleToggle(user.userId)}
          />
        ))  :
        <div className="no-results">No results found</div>
        }
      </div>


      {searchValue.trim() === '' && filteredUsers.length > 5 && (
        <div
          className='show-more-wrapper'

          onClick={() => setShowMore((prev) => !prev)}
        >
          <img
            src={showMore ? ArrowTop : ArrowDown}
            alt="Toggle"
          />
          {showMore ? 'See Less' : 'See More'}
        </div>
      )}
    </div>
  );
};

export default SystemUsers;
