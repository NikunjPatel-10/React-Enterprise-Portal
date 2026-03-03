// import "../../../UnitMaster/component/UnitMasterList/UnitMasterList.css";
import "./GstGroupSetupList.css";
import {GstGroupModelList} from "../../utilities/services/gst-group.service.tsx";

import GstGroupSetupListHeader from './GstGroupSetupListHeader/GstGroupSetupListHeader.tsx'
import GstGroupSetupListTable from '../GstGroupSetupListTable/GstGroupSetupListTable.tsx'

interface StockCategorySetupListProps {
    gstGroup: GstGroupModelList[];
    isLoading: boolean;
    onSearchChange: (search: string) => void;
    onStatusChange: (isActive: boolean) => void;
    onSortChange: (sort: string) => void;
}

const GstGroupSetupList = ({
                               gstGroup,
                                    isLoading,
                                    onSearchChange,
                                    onStatusChange,
                                    onSortChange
                                }: StockCategorySetupListProps) => {

    return (
        <div >
            <GstGroupSetupListHeader
                onSearchChange={onSearchChange}
                onStatusChange={onStatusChange}
               
            />
            <GstGroupSetupListTable
                gstGroup={gstGroup}
                isLoading={isLoading}
                 onSortChange={onSortChange}
            />
        </div>
    )
}

export default GstGroupSetupList
