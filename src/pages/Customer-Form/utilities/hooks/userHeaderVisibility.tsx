import { useLocation } from 'react-router-dom';

/**
 * Custom hook to hide header on specific routes
 * @param {string[]} routesToHide - Array of routes where header should be hidden
 * @returns {boolean} Whether the header should be visible
 */
export const useHeaderVisibility = (routesToHide = ['/login', '/signup', '/module-config', '/edit-module', "/payment", "/update-module","/verifyOTP",'/reset-password',"/forgot-password","/new-password"]) => {
  const { pathname } = useLocation();
  
  // Check if current path starts with any of the hidden routes
  const shouldHide = routesToHide.some(route => 
    pathname.startsWith(route)
  );
  
  return !shouldHide; // Visible if NOT in hidden routes
};