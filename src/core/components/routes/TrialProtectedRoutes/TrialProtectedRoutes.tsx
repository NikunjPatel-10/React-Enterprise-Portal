import { Navigate, Outlet } from "react-router-dom";

const TrialProtectedRoutes = () => {
  const token = localStorage.getItem("jwt_access_token");
  const trialStatus = localStorage.getItem("trialStatus");



  if (!token) {
    return <Navigate to="/login" replace />;
  }

 if (
  trialStatus !== "TRIAL_ACTIVATION_PENDING" &&
  trialStatus !== "MODULE_SELECTED_TRIAL_ACTIVATION_PENDING"
) {
  return <Navigate to={trialStatus ? "/home" : "/login"} replace />;
}


  return <Outlet />;
};

export default TrialProtectedRoutes;