// PublicRoutes.tsx
import { Navigate, Outlet } from "react-router-dom";

const PublicRoutes = () => {
  const token = localStorage.getItem("jwt_access_token");
  if (token) {
    const trialStatus = localStorage.getItem("trialStatus");
    if (trialStatus === "TRIAL_ACTIVATION_PENDING") {
      return <Navigate to="/module-config" replace />;
    }
    return <Navigate to="/home" replace />; 
  }
  return <Outlet />;
};

export default PublicRoutes;