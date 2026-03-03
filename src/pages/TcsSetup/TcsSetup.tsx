import { useNavigate } from "react-router-dom";
import Button from "../../shared/components/Buttons/Button";
import './TcsSetup.css'
import TcsList from "./component/TcsList/TcsList";
import { useBreadcrumb } from "../../store/breadcrumbContext";
import { useEffect } from "react";
import { ROUTES } from "../../core/utilities/constants/routes";
import { ROUTE_LABELS } from "../../shared/components/BreadCrumb/BreadCrumb";


export const TcsSetup = () => {
 
   const { setBreadcrumbs } = useBreadcrumb(); 
    
      useEffect(() => {
        const breadcrumbs = [
          { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
          {
            label: ROUTE_LABELS[ROUTES.TCS_SETUP] ,
            link: ROUTES.TCS_SETUP ,
            active: true,
          },
        ];
        setBreadcrumbs(breadcrumbs);
      }, [setBreadcrumbs]);


  return (
    <main >
        <div className="tcs-list">
          <TcsList />

         
        </div>
    </main>
  );
};