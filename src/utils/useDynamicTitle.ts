import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const useDynamicTitle = () => {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname.split("/").filter(Boolean); 
    const lastSegment = path[path.length - 1] || "Home";

    // Convert to nice readable format
    const formatted = lastSegment.replace(/-/g, " ");
    document.title = formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }, [location]);
};

export default useDynamicTitle;
