// import "../../../UnitMaster/component/UnitMasterList/UnitMasterList.css";
import "./StockCategorySetupList.css";
import {StockCategory} from "../../utilities/services/stock-category.service";

import StockCategorySetupListHeader from './StockCategorySetupListHeader/StockCategorySetupListHeader.tsx'
import StockCategorySetupListTable from '../StockCategorySetupListTable/StockCategorySetupListTable.tsx'

interface StockCategorySetupListProps {
    stockCategories: StockCategory[];
    isLoading: boolean;
    onSearchChange: (search: string) => void;
    onActiveFilterChange: (isActive: string) => void;
    onSortChange: (sort: string) => void;
    setSortBy?: (sort: string) => void;
}

const StockCategorySetupList = ({
                                    stockCategories,
                                    isLoading,
                                    onSearchChange,
                                    onActiveFilterChange,
                                    onSortChange,
                                    setSortBy,
                                }: StockCategorySetupListProps) => {

    return (
        <div >
            <StockCategorySetupListHeader
                onSearchChange={onSearchChange}
                onActiveFilterChange={onActiveFilterChange}
               
            />
            <StockCategorySetupListTable
                stockCategories={stockCategories}
                isLoading={isLoading}
                 onSortChange={onSortChange}
                setSortBy={setSortBy}
            />
        </div>
    )
}

export default StockCategorySetupList
