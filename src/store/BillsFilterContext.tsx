// src/contexts/BillsFilterContext.tsx
import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { debounce } from 'lodash';

export interface BillsFilterState {
  searchText: string;
  bookIds: string[];
  startDate?: string;
  endDate?: string;
}

interface BillsFilterContextValue {
  filters: BillsFilterState;
  setSearchText: (text: string) => void;
  setBookIds: (ids: string[]) => void;
  setDateRange: (range: { start?: string; end?: string }) => void;
  resetFilters: () => void;
  hasActiveFilters: boolean;
}

const BillsFilterContext = createContext<BillsFilterContextValue | undefined>(undefined);

interface BillsFilterProviderProps {
  children: React.ReactNode;
  onFilterChange?: (filters: BillsFilterState) => void;
}

export const BillsFilterProvider: React.FC<BillsFilterProviderProps> = ({
  children,
  onFilterChange,
}) => {
  const [filters, setFilters] = useState<BillsFilterState>({
    searchText: '',
    bookIds: [],
    startDate: undefined,
    endDate: undefined,
  });

  // Debounced search to reduce API calls
  const debouncedOnFilterChange = useMemo(
    () => debounce((f: BillsFilterState) => onFilterChange?.(f), 300),
    [onFilterChange]
  );

  const updateFilters = useCallback(
    (updater: (prev: BillsFilterState) => BillsFilterState) => {
      setFilters(prev => {
        const next = updater(prev);
        debouncedOnFilterChange(next);
        return next;
      });
    },
    [debouncedOnFilterChange]
  );

  const setSearchText = useCallback(
    (text: string) => updateFilters(prev => ({ ...prev, searchText: text })),
    [updateFilters]
  );

  const setBookIds = useCallback(
    (ids: string[]) => updateFilters(prev => ({ ...prev, bookIds: ids })),
    [updateFilters]
  );

  const setDateRange = useCallback(
    (range: { start?: string; end?: string }) =>
      updateFilters(prev => ({
        ...prev,
        startDate: range.start,
        endDate: range.end,
      })),
    [updateFilters]
  );

  const resetFilters = useCallback(() => {
    const empty: BillsFilterState = {
      searchText: '',
      bookIds: [],
      startDate: undefined,
      endDate: undefined,
    };
    setFilters(empty);
    onFilterChange?.(empty);
  }, [onFilterChange]);

  const hasActiveFilters = useMemo(
    () =>
      filters.searchText !== '' ||
      filters.bookIds.length > 0 ||
      !!filters.startDate ||
      !!filters.endDate,
    [filters]
  );

  const value: BillsFilterContextValue = {
    filters,
    setSearchText,
    setBookIds,
    setDateRange,
    resetFilters,
    hasActiveFilters,
  };

  return (
    <BillsFilterContext.Provider value={value}>
      {children}
    </BillsFilterContext.Provider>
  );
};

// Custom hook
export const useBillsFilter = () => {
  const context = useContext(BillsFilterContext);
  if (!context) {
    throw new Error('useBillsFilter must be used within BillsFilterProvider');
  }
  return context;
};