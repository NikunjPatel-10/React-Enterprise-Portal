import { Outlet } from "react-router-dom";
import Navbar from "../Navbar/Navbar";
import { useEffect, useState, useRef } from "react";
import Sidebar from "../Sidebar/Sidebar";
import "./AppLayout.css";
import Overlay from "../../../shared/components/Overlay/Overlay";
import { useHeaderVisibility } from "../../utilities/hooks/userHeaderVisibility";

const AppLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const showHeader = useHeaderVisibility();
  const hasOpened = useRef(false); // track if sidebar ever opened

  const toggleSidebar = () => setIsSidebarOpen(prev => !prev);

  useEffect(() => {
    if (isSidebarOpen) {
      hasOpened.current = true;
    } 
    else if (hasOpened.current) {
    }
  }, [isSidebarOpen]);

  return (
    <div className="main-wrapper">
      {showHeader && (
        <div className="navbar-wrapper" style={{ padding: "0px 24px 84px 24px" }}>
          <Navbar onMenuClick={toggleSidebar} />
        </div>
      )}

      {isSidebarOpen && (
        <Overlay isActive={isSidebarOpen} dismisable={toggleSidebar} topOffset={75}>
          <Sidebar closeSidebar={toggleSidebar} />
        </Overlay>
      )}

      <div className="outlet">
        <Outlet />
      </div>
    </div>
  );
};

export default AppLayout;
