import React, { useEffect } from "react";
import "./ActivityFilterDrawer.css";
import { STRINGS } from "../../../../core/utilities/constants/strings";
import Overlay from "../../../../shared/components/Overlay/Overlay";
import { CloseCircle } from "../../../../shared/utilities/assets/shared.assets";
import Button from "../../../../shared/components/Buttons/Button";
import { useDispatch, useSelector } from "react-redux";
import { fetchSystemUsers } from "../../../Activity/utilities/services/activityService";
import SearchableMultiSelectInput from "../../../../shared/components/Inputs/SearchableMultiSelectInput/SearchableMultiSelectInput";
import { applyFilters } from "../../utilities/helper/applyFilters";
import LastActivity from "../LastActivity/LastActivity";
import {  setCustomEndDate, setCustomStartDate, setLastActivity, setPage, setSystemUsers } from "../../utilities/slices/singleResourceActivityFilterSlice";
import { resetActivities } from "../../utilities/slices/singleResourceActivitySlice";
import { jwtDecode } from "../../../../utils/utils";
import { ORG_ADMIN_ROLE } from "../../../../core/components/routes/RoleConstants";

interface FilterSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const ActivityFilterDrawer: React.FC<FilterSidebarProps> = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const filters = useSelector((state: RootState) => state.singleResourceActivityfilters);
   const token = localStorage.getItem("jwt_access_token");
    const decodedToken = jwtDecode(token);
    const user:any = JSON.stringify(
      decodedToken?.resource_access["clapcle-erp"]["roles"]
    );



  useEffect(() => {
    dispatch(fetchSystemUsers());
  }, [dispatch]);

  const systemUserList = useSelector(
    (state: RootState) => state.systemUsers.data
  );
  const selectedSystemUsers = useSelector(
    (state: RootState) => state.singleResourceActivityfilters.selectedSystemUsers
  );



  const handleApply = () => {
    dispatch(resetActivities());
    applyFilters(dispatch, filters);
    onClose()
  };

  const handleClear = () => {
    dispatch(setLastActivity('')); 
    dispatch(setSystemUsers([])); 
    dispatch(setCustomStartDate(null)); 
    dispatch(setCustomEndDate(null));
    dispatch(setPage(1)); 
    applyFilters(dispatch, {...filters,selectedSystemUsers:[],selectedLastActivity:'',customStartDate:null,customEndDate:null,page:1});
    onClose()
  };


  const handleSystemUSerSelection = (users: any) => {
    dispatch(setSystemUsers(users));
  };



  return (
    <Overlay isActive={isOpen} dismisable={onClose}>
      <div className={`sidebar ${isOpen ? "open" : ""}`} onClick={(e) => e.stopPropagation()}>
        <div className="filter-header">
          <h3 className="filter-title">{STRINGS.FILTERS}</h3>
          <button className="close-button" onClick={onClose}>
            <img src={CloseCircle} />
          </button>
        </div>

        <span className="filter-divider"></span>

        {/* <SystemUsers /> */}
    {user.includes(ORG_ADMIN_ROLE) &&    <SearchableMultiSelectInput
          options={systemUserList.map((item: any) => ({
            label: item?.name,
            value: item?.userId,
          }))}
          value={selectedSystemUsers}
          onChange={handleSystemUSerSelection}
          placeholder={"Select system user"}
          style={{ width: '330px' }}
        />
        }
        <LastActivity />



        {/* Buttons */}
        <div className="activity-filter-actions">
          <Button variant='tertiary' onClick={handleClear}>Clear</Button>
          <Button variant="primary" onClick={handleApply}>Apply Filter</Button>
        </div>
      </div>
    </Overlay>
  );
};

export default ActivityFilterDrawer;