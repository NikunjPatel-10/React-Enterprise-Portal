import React, { useState, useEffect } from "react";

import "./UnitSetup.css";
import UnitList from "./component/UnitList/UnitList";
import { useBreadcrumb } from "../../store/breadcrumbContext";
import { ROUTES } from "../../core/utilities/constants/routes";
import { ROUTE_LABELS } from "../../shared/components/BreadCrumb/BreadCrumb";

export const UnitSetup = () => {

   const { setBreadcrumbs } = useBreadcrumb(); 
  
    useEffect(() => {
      const breadcrumbs = [
        { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
        {
          label: ROUTE_LABELS[ROUTES.UNIT_SETUP] ,
          link: ROUTES.UNIT_SETUP ,
          active: true,
        },
      ];
      setBreadcrumbs(breadcrumbs);
    }, [setBreadcrumbs]);


  return (
    <>


      <div className="unit-list">
        <UnitList />
      </div>
    </>
  );
};
