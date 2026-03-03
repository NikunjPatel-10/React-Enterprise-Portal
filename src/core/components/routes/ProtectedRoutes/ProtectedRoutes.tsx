// ProtectedRoutes.tsx
import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoutes = () => {
  const token = localStorage.getItem("jwt_access_token");
  const trialStatus = localStorage.getItem("trialStatus");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!trialStatus || trialStatus === "TRIAL_ACTIVATION_PENDING") {
    return <Navigate to="/module-config" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoutes;