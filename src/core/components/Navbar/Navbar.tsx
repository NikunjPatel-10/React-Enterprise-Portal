import React, { useEffect, useState } from "react";
import Breadcrumb from "../../../shared/components/BreadCrumb/BreadCrumb";
import SearchBar from "../../../shared/components/Inputs/SearchBar/SearchBar";
import {
    ArrowDown,
    Logo,
    LogOut,
    Menu,
    Notification,
    Profile,
    Settings,
} from "../../../shared/utilities/assets/shared.assets";
import "./Navbar.css";
import Overlay from "../../../shared/components/Overlay/Overlay";
import QuickMenu from "../../../shared/components/QuickAccess/QuickAccess";
import PopoverMenu from "../../../shared/components/Popover/Popover";
import { Link, useNavigate } from "react-router-dom";
import { jwtDecode } from "../../../utils/utils.ts";
import { getInitials, getNameColor } from "../../utilities/constants/core.constant.ts";
import ConfirmationModal from "../../../shared/components/Popups/ConfirmationModal/ConfirmationModal.tsx";
import axiosInstance, {endpoints} from "../../../utils/axios.ts";
import {COLORS} from "../../utilities/constants/colors.tsx";
import {STRINGS} from "../../utilities/constants/strings.tsx";
import { useBreadcrumb } from "../../../store/breadcrumbContext.tsx";

import { ROUTES } from "../../utilities/constants/routes.tsx";
import {unsavedChangesBypass} from "../../../shared/utilities/hooks/useUnsavedChanges.tsx";

interface MenuClick {
    onMenuClick?: () => void;
}

const Navbar: React.FC<MenuClick> = ({ onMenuClick }) => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isQuickAccessOpen, setIsQuickAccessOpen] = useState(false);
    const [username, setUserName] = useState('');
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
    const navigate = useNavigate()

const { breadcrumbs } = useBreadcrumb();
    const toggleQuickAccess = () => setIsQuickAccessOpen((prev) => !prev);
    console.log("toggleQuickAcsess clicked ");
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 0);
        };

        window.addEventListener("scroll", handleScroll);

        // Initial check
        handleScroll();

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);
    useEffect(() => {

        const token = localStorage.getItem('jwt_access_token')
        if (token) {
            const decodedToken = jwtDecode(token)
            setUserName(decodedToken.name)
        } else {
            setUserName('')
        }
    }, []);

    const handleLogout = () => {
        setIsLogoutModalOpen(true);
    }



    const confirmLogout = () => {
        unsavedChangesBypass.enabled = true; // 🔥 bypass active form blocker
        setIsLogoutModalOpen(false);
        sessionStorage.clear()
        localStorage.clear()
        navigate('/login')
    }

    const logoutApi = async () => {
        try {
            const response = await axiosInstance.post(endpoints.auth.logout);
            const res = response.data;
            if (res.rcode === 200) {
                confirmLogout();
            }
        } catch (error) {
            console.log(error);
        }
    };

    const activityHandler = ()=>{
        navigate(ROUTES.ACTIVITY)
    }

    const profileHandler = (e)=>{
        //  e.stopPropagation();
         navigate(ROUTES.PROFILE)
    }

    function getCurrentFinancialYear(): string {
        const today = new Date();
        const year = today.getFullYear();
        const month = today.getMonth() + 1; // Months are 0-indexed
        const startYear = month >= 4 ? year : year - 1;
        const endYear = startYear + 1;
        return `${startYear}-${endYear.toString().slice(-2)}`;
    }

    return (
        <header className={`navbar-container ${isScrolled ? "scrolled" : ""}`}>
            <div className={`navbar ${isScrolled ? "scrolled" : ""}`}>
                <div className="navbar-left">
                    <div style={{ display: "flex", alignItems: "center" }}>
                        <button className="navbar-menu-button" title="Menu" onClick={onMenuClick}>
                            <span className="">
                                <img src={Menu} alt="Menu" />
                            </span>
                        </button>
                        <Link to="/home" className="logo" >
                            <img
                                src={Logo}
                                alt="Clapcle"
                                className="logo-image "
                                height={45}
                                width={112}
                            />
                        </Link>
                    </div>
                    <SearchBar searchValue="" onChange={() => {
                    }} placeholder="Search" />
                </div>
                <div className="navbar-right">
                    <div className="financial-year" style={{ textWrap: "nowrap" }}>
                        <span>{STRINGS.FINANCIAL_YEAR}</span>
                        <span className="year-value">{getCurrentFinancialYear()}</span>
                    </div>
                    <div className="quick-access dropdown" onClick={toggleQuickAccess}>
                        <span style={{ textWrap: "nowrap" }}>{STRINGS.QUICK_ACCESS}</span>
                        <span className="dropdown-arrow">
                            <img src={ArrowDown} />
                        </span>
                    </div>
                    <div className="activities dropdown" onClick={activityHandler}>
                        <span>Activities</span>
                        <span className="dropdown-arrow">
                            <img src={ArrowDown} />
                        </span>
                    </div>
                    <span className="divider"></span>
                    <div className="notification-icon">
                        <img src={Notification} alt="Notification" />
                    </div>
                    <PopoverMenu
                        border={true}
                        position="right"
                        trigger={
                            <div className="user-profile dropdown">
                                <div style={{
                                    backgroundColor: getNameColor(username ?? ''),
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '8px',
                                    marginRight: '8px',
                                    objectFit: 'cover',
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    fontSize: '16px',
                                    fontWeight: 600,
                                    color: '#fff',
                                }}>
                                    {getInitials(username ?? '')}</div>
                                <span className="username">{username}</span>
                                <button className="dropdown-arrow">
                                    <img src={ArrowDown} />
                                </button>
                            </div>
                        }
                    >
                        <div
                            onClick={profileHandler}
                            style={{ width: "140px" }}
                            className="dropdown-nav-item"
                        >
                            <img
                                src={Profile}
                                alt="My Profile"
                                className="table-menu-icon"
                            />{" "}
                            {STRINGS.MY_PROFILE}
                        </div>
                        <div className="dropdown-nav-item">
                            <img src={Settings} alt="Settings" className="table-menu-icon" />
                            {STRINGS.SETTINGS}
                        </div>
                        <div onClick={handleLogout} className="dropdown-nav-item">
                            <img src={LogOut} height={20} alt="Settings" className="table-menu-icon" />
                            {STRINGS.LOGOUT}
                        </div>
                    </PopoverMenu>
                </div>


            </div>

        <Breadcrumb items={breadcrumbs} />

            <Overlay
                isActive={isQuickAccessOpen}
                dismissible={() => toggleQuickAccess()}
                topOffset={78}
            >
                <QuickMenu />
            </Overlay>

            <ConfirmationModal
                title={STRINGS.LOGOUT}
                message={STRINGS.LOGOUT_DESC_TEXT}
                isActive={isLogoutModalOpen}
                onConfirm={logoutApi}
                onCancel={() => setIsLogoutModalOpen(false)}
                confirmText={STRINGS.YES}
                cancelText={STRINGS.NO}
                confirmColor={COLORS.SUCCESS}
                cancelColor={COLORS.CANCEL_BUTTON_COLOR}
            />
        </header>
    );
};

export default Navbar;
