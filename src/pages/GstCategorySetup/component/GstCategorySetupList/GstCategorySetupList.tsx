// import "../../../UnitMaster/component/UnitMasterList/UnitMasterList.css";
import "./GstCategorySetupList.css";
import {StockCategory} from "../../utilities/services/gst-category.service.tsx";

import GstCategorySetupListHeader from './GstCategorySetupListHeader/GstCategorySetupListHeader.tsx'
import GstCategorySetupListTable from '../GstCategorySetupListTable/GstCategorySetupListTable.tsx'

interface StockCategorySetupListProps {
    stockCategories: StockCategory[];
    isLoading: boolean;
    onSearchChange: (search: string) => void;
    onStatusChange: (isActive: boolean) => void;
    onSortChange: (sort: string) => void;
}

const GstCategorySetupList = ({
                                    stockCategories,
                                    isLoading,
                                    onSearchChange,
                                    onStatusChange,
                                    onSortChange
                                }: StockCategorySetupListProps) => {

    return (
        <div className=''>
            <GstCategorySetupListHeader
                onSearchChange={onSearchChange}
                onStatusChange={onStatusChange}
             
            />
            <GstCategorySetupListTable
                stockCategories={stockCategories}
                isLoading={isLoading}
                 onSortChange={onSortChange}
            />
        </div>
    )
}

export default GstCategorySetupList
