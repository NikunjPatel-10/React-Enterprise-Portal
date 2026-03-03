import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Button from "../../shared/components/Buttons/Button";
import './TdsSetup.css'
import TdsList from "./component/TdsList/TdsList";
import { ROUTES } from "../../core/utilities/constants/routes";
import { ROUTE_LABELS } from "../../shared/components/BreadCrumb/BreadCrumb";
import { useBreadcrumb } from "../../store/breadcrumbContext";


export const TdsSetup = () => {

  const { setBreadcrumbs } = useBreadcrumb();

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.TDS_SETUP],
        link: ROUTES.TDS_SETUP,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);

  return (
    <main >
  
        <div className="tds-list">
          <TdsList />

         
        </div>
    </main>
  );
};