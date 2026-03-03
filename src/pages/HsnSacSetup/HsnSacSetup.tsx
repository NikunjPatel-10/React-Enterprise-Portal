import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Button from "../../shared/components/Buttons/Button";
import Pagination from "../../shared/components/Pagination/Pagination";
import './HsnSacSetup.css'
import HsnSacList from "./component/HsnSacList/HsnSacList";
import { useBreadcrumb } from "../../store/breadcrumbContext";
import { ROUTES } from "../../core/utilities/constants/routes";
import { ROUTE_LABELS } from "../../shared/components/BreadCrumb/BreadCrumb";


export const HsnSacSetup = () => {

 const { setBreadcrumbs } = useBreadcrumb(); 
  
    useEffect(() => {
      const breadcrumbs = [
        { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
        {
          label: ROUTE_LABELS[ROUTES.HSN_SAC_SETUP] ,
          link: ROUTES.HSN_SAC_SETUP ,
          active: true,
        },
      ];
      setBreadcrumbs(breadcrumbs);
    }, [setBreadcrumbs]);
 

  return (
    <main >
        <div className="hsn-sac-list">
          <HsnSacList />

       
        </div>
    </main>
  );
};