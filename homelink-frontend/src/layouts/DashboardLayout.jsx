import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
    FaBell,
    FaBuilding,
    FaCalendarAlt,
    FaChartBar,
    FaChevronRight,
    FaClipboardList,
    FaCog,
    FaCreditCard,
    FaFileAlt,
    FaHome,
    FaIdCard,
    FaPlus,
    FaSignOutAlt,
    FaUser,
    FaBars,
} from "react-icons/fa";

import {
    getRoleLabel,
    normalizeRole,
    USER_ROLE_GROUPS,
    useAuth,
} from "../context/AuthContext";
import { INSTITUTIONAL_SIDEBARS } from "../config/institutionalDashboard";
import "../styles/dashboard-layout.css";

function DashboardLayout({ children }) {
    const location = useLocation();
    const { user, logout } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const role = normalizeRole(user?.role);
    const isInstitutional = USER_ROLE_GROUPS.GOVERNMENT_AND_REGULATORY_USERS.includes(role);
    const isServiceProvider = user?.is_service_provider === true;
    const firstName = user?.first_name || "User";
    const fullName = [user?.first_name, user?.last_name].filter(Boolean).join(" ") || "HomeLink user";
    const initials = fullName
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join("");

    const commonItems = [
        { name: "Notifications", icon: <FaBell />, path: "/dashboard/notifications" },
        { name: "Profile", icon: <FaUser />, path: "/dashboard/profile" },
        { name: "Settings", icon: <FaCog />, path: "/dashboard/settings" },
    ];

    const tenantItems = [
        { name: "Find Properties", icon: <FaHome />, path: "/properties" },
        { name: "My Applications", icon: <FaFileAlt />, path: "/dashboard/bookings" },
        { name: "My Bookings", icon: <FaCalendarAlt />, path: "/dashboard/bookings" },
        { name: "My Lease", icon: <FaIdCard />, path: "/tenant/my-rentals" },
        { name: "Rent Payments", icon: <FaCreditCard />, path: "/tenant/my-rentals" },
    ];

    const landlordItems = [
        { name: "My Properties", icon: <FaBuilding />, path: "/dashboard/my-properties" },
        { name: "Add Property", icon: <FaPlus />, path: "/properties/add" },
        { name: "Tenants & Bookings", icon: <FaCalendarAlt />, path: "/dashboard/manage-bookings" },
        { name: "Leases", icon: <FaIdCard />, path: "/dashboard/leases" },
        { name: "Payments", icon: <FaCreditCard />, path: "/dashboard/payments" },
        { name: "Analytics", icon: <FaChartBar />, path: "/dashboard/analytics" },
    ];

    const agentItems = [
        { name: "My Listings", icon: <FaBuilding />, path: "/dashboard/my-properties" },
        { name: "Add Property", icon: <FaPlus />, path: "/properties/add" },
        { name: "Clients & Bookings", icon: <FaCalendarAlt />, path: "/dashboard/manage-bookings" },
        { name: "Analytics", icon: <FaChartBar />, path: "/dashboard/analytics" },
        { name: "Payments", icon: <FaCreditCard />, path: "/dashboard/payments" },
    ];

    const serviceProviderItems = [
        { name: "My Services", icon: <FaBuilding />, path: "/services/provider/dashboard" },
        { name: "Add Service", icon: <FaPlus />, path: "/services/provider/listings/new" },
        { name: "Service Requests", icon: <FaCalendarAlt />, path: "/services/provider/requests" },
        { name: "Public Profile", icon: <FaUser />, path: user?.service_provider_id ? `/services/providers/${user.service_provider_id}` : "/services/provider/dashboard" },
    ];

    const dashboardItem = {
        name: role === "TENANT" && !isServiceProvider ? "Home" : "Dashboard",
        icon: <FaHome />,
        path: isServiceProvider ? "/services/provider/dashboard" : "/dashboard",
    };

    const roleItems = isServiceProvider
        ? serviceProviderItems
        : isInstitutional
        ? INSTITUTIONAL_SIDEBARS[role] || []
        : role === "TENANT"
            ? tenantItems
            : role === "LANDLORD"
                ? landlordItems
                : role === "AGENT"
                    ? agentItems
                    : [];

    const workspaceItems = [dashboardItem, ...roleItems];
    const accountItems = isInstitutional ? [] : commonItems;
    const activeItem = [...workspaceItems, ...accountItems].find((item) =>
        item.path === location.pathname
        || (item.path !== "/dashboard" && location.pathname.startsWith(item.path))
    );
    const currentPage = activeItem?.name || "Workspace";

    const renderNavigationItem = (item) => {
        const isActive = item.path === location.pathname
            || (item.path !== "/dashboard" && location.pathname.startsWith(item.path));

        return (
            <li key={`${item.name}-${item.path}`}>
                <Link
                    to={item.path}
                    className={isActive ? "is-active" : ""}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setSidebarOpen(false)}
                >
                    <span className="dashboard-nav-icon">{item.icon}</span>
                    <span>{item.name}</span>
                </Link>
            </li>
        );
    };

    return (
        <div className="dashboard-wrapper">
            {sidebarOpen && (
                <button
                    className="dashboard-sidebar-overlay"
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <aside className={`sidebar${sidebarOpen ? " is-open" : ""}`}>
                <Link to="/" className="dashboard-brand text-decoration-none">
                    <span className="dashboard-brand-mark"><FaHome /></span>
                    <span className="dashboard-brand-copy">
                        <strong>HomeLink</strong>
                        <small>KENYA · PROPERTY</small>
                    </span>
                </Link>

                <nav
                    id="dashboard-navigation"
                    className="dashboard-navigation"
                    aria-label="Dashboard navigation"
                >
                    <p className="dashboard-nav-label">Workspace</p>
                    <ul>{workspaceItems.map(renderNavigationItem)}</ul>

                    {accountItems.length > 0 && (
                        <>
                            <p className="dashboard-nav-label dashboard-nav-label--account">Account</p>
                            <ul>{accountItems.map(renderNavigationItem)}</ul>
                        </>
                    )}
                </nav>

                <div className="dashboard-sidebar-footer">
                    <Link
                        to="/dashboard/profile"
                        className="dashboard-sidebar-user"
                        onClick={() => setSidebarOpen(false)}
                    >
                        {user?.profile_photo ? (
                            <img src={user.profile_photo} alt="" className="dashboard-avatar" />
                        ) : (
                            <span className="dashboard-avatar dashboard-avatar--initials">{initials}</span>
                        )}
                        <span className="dashboard-sidebar-user-copy">
                            <strong>{fullName}</strong>
                            <small>{getRoleLabel(role) || "HomeLink user"}</small>
                        </span>
                    </Link>
                    <button className="dashboard-logout" type="button" onClick={logout}>
                        <FaSignOutAlt />
                        <span>Sign out</span>
                    </button>
                </div>
            </aside>

            <div className="dashboard-main">
                <header className="dashboard-topbar">
                    <div className="dashboard-topbar-leading">
                        <button
                            className="dashboard-menu-toggle"
                            type="button"
                            aria-label="Open navigation menu"
                            aria-expanded={sidebarOpen}
                            aria-controls="dashboard-navigation"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <FaBars />
                        </button>
                        <div className="dashboard-breadcrumb">
                            <span>Workspace</span>
                            <FaChevronRight aria-hidden="true" />
                            <strong>{currentPage}</strong>
                        </div>
                    </div>

                    <div className="dashboard-topbar-actions">
                        <Link
                            className="dashboard-notification-link"
                            to="/dashboard/notifications"
                            aria-label="View notifications"
                        >
                            <FaBell />
                        </Link>
                        <span className="dashboard-topbar-divider" aria-hidden="true" />
                        <Link className="dashboard-topbar-user" to="/dashboard/profile">
                            {user?.profile_photo ? (
                                <img src={user.profile_photo} alt="" className="dashboard-avatar" />
                            ) : (
                                <span className="dashboard-avatar dashboard-avatar--initials">{initials}</span>
                            )}
                            <span className="dashboard-topbar-user-copy">
                                <strong>{firstName}</strong>
                                <small>{getRoleLabel(role) || "HomeLink user"}</small>
                            </span>
                        </Link>
                    </div>
                </header>

                <main className="dashboard-content">{children}</main>
            </div>
        </div>
    );
}

export default DashboardLayout;
