import React, {
  useCallback,
  useEffect,
  useState,
  useImperativeHandle,
  forwardRef,
} from 'react';
import './OpeningBalanceList.css';
import { useSearchParams } from 'react-router-dom';
import { getAllOpeningBalanceApi } from '../../services/openingBalance.service';
import OpeningBalanceListHeader from './OpeningBalanceHeader/OpeningBalanceListHeader';
import OpeningBalanceListTable from '../OpeningBalanceListTable/OpeningBalanceListTable';
import { IOpeningBalanceListPayload } from '../../models/openingBalance.model';

export interface OpeningBalanceListRef {
  refreshList: () => void;
  onOpeningBalanceEdit: (data: any) => void;
}
interface OpeningBalanceListProps {
  onOpeningBalanceEdit?: (data: any) => void;
}

const OpeningBalanceList = forwardRef<
  OpeningBalanceListRef,
  OpeningBalanceListProps
>(({ onOpeningBalanceEdit }, ref) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const defaultStatus = searchParams.get('status') || 'active';
  const defaultSearch = searchParams.get('search') || '';
  const defaultPage = parseInt(searchParams.get('page') || '1', 10);
  const defaultPageSize = parseInt(searchParams.get('pageSize') || '25', 10);

  const [currentPage, setCurrentPage] = useState(defaultPage);
  const [rowsPerPage, setRowsPerPage] = useState(defaultPageSize);
  const [searchInput, setSearchInput] = useState(defaultSearch);
  const [searchParam, setSearchParam] = useState(defaultSearch);
  const [sortBy, setSortBy] = useState<string>("");
  const [sortDir, setSortDir] = useState<string>('');
  const [isActive, setIsActive] = useState(defaultStatus);
  const [openingBalances, setOpeningBalances] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(1);

  const [excludeZeroAmount, setExcludeZeroAmount] = useState(false);
  const [excludeZeroBills, setExcludeZeroBills] = useState(false);

  const fetchFields = useCallback(async () => {
    try {
      setLoading(true);
      const payload: IOpeningBalanceListPayload = {
        searchText: searchParam,
        excludeZeroAmount,
        excludeZeroBills,
        sortDir: sortDir,
        sortBy: sortBy,
      };

      const response = await getAllOpeningBalanceApi(payload);
      const res = response.data;

      if (res.rcode === 200) {
        setOpeningBalances(res.rdata);
        setTotalPages(res.pagination.totalPage || 1);
      }
    } catch (error) {
      console.error('Error fetching opening balances:', error);
    } finally {
      setLoading(false);
    }
  }, [
    searchParam,
    sortBy,
    sortDir,
    currentPage,
    rowsPerPage,
    isActive,
    excludeZeroAmount,
    excludeZeroBills,
  ]);


  useImperativeHandle(ref, () => ({
    refreshList() {
      fetchFields();
    },
    onOpeningBalanceEdit: (data: any) => {

      onOpeningBalanceEdit?.(data);
    },
  }));

  useEffect(() => {
    fetchFields();
  }, [fetchFields]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== searchParam) {
        setSearchParam(searchInput);
        setCurrentPage(1);
        syncFiltersToUrl(isActive, searchInput, 1, rowsPerPage);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput, isActive, rowsPerPage]);


  const handleActiveFilterChange = (value: string) => {
    setIsActive(value);
    setCurrentPage(1);
    syncFiltersToUrl(value, searchInput, 1, rowsPerPage);
  };

  const handleExcludeZeroAmount = (checked: boolean) => {
    setExcludeZeroAmount(checked);
    setCurrentPage(1);
  };

  const handleExcludeZeroBills = (checked: boolean) => {
    setExcludeZeroBills(checked);
    setCurrentPage(1);
  };

  const syncFiltersToUrl = (
    status: string,
    search: string,
    page: number,
    pageSize: number
  ) => {
    setSearchParams({
      status,
      search,
      page: String(page),
      pageSize: String(pageSize),
    });
  };


  return (
    <div className="opening-balance-list-wrapper">
      <OpeningBalanceListHeader
        searchParam={searchInput}
        status={isActive}
        onSearchChange={setSearchInput}
        onActiveFilterChange={handleActiveFilterChange}
        excludeZeroAmount={excludeZeroAmount}
        onExcludeZeroAmountChange={handleExcludeZeroAmount}
        excludeZeroBills={excludeZeroBills}
        onExcludeZeroBillsChange={handleExcludeZeroBills}
      />
      <OpeningBalanceListTable
        OpeningBalanceListData={openingBalances}
        loading={loading}
        onSortChange={setSortDir}
        setSortBy={setSortBy}
        onOpeningBalanceEdit={onOpeningBalanceEdit}   
      />
    </div>
  );
});

export default OpeningBalanceList;