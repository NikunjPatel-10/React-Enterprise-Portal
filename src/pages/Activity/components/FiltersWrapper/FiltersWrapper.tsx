
import React, { useState } from 'react';
import './FiltersWrapper.css';
import RadioButton from '../../../../shared/components/RadioButton/RadioButton';
import Button from '../../../../shared/components/Buttons/Button';
import ActivityTypes from '../ActivityTypes/ActivityTypes';
import LastActivity from '../LastActivity/LastActivity';
import ResourceType from '../ResourceType/ResourceType';
import SystemUsers from '../SystemUsers/SystemUsers';
import { jwtDecode } from '../../../../utils/utils';
import { ORG_ADMIN_ROLE } from '../../../../core/components/routes/RoleConstants';


const FiltersWrapper: React.FC = ({onApply,onClear}:any) => {

 const token = localStorage.getItem("jwt_access_token");
  const decodedToken = jwtDecode(token);
  const user:any = JSON.stringify(
    decodedToken?.resource_access["clapcle-erp"]["roles"]
  );

 


  return (
    <div className="filters-wrapper">
      <h3 className="filter-title">Filters</h3>
      <span className="filter-divider"></span>

      <ResourceType />
     {user.includes(ORG_ADMIN_ROLE) &&  <SystemUsers />}
      <ActivityTypes />
      <LastActivity />
      <span className="filter-divider"></span>


      {/* Buttons */}
      <div className="filter-actions">
        <Button variant='tertiary' onClick={onClear}>Clear</Button>
        <Button variant="primary" onClick={onApply}>Apply Filter</Button>
      </div>
    </div>
  );
};

export default FiltersWrapper;
