import { FaCalendarAlt } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";

function DashboardHeader() {
    const { user } = useAuth();
    const today = new Date().toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    return (
        <div className="dashboard-page-heading">
            <div>
                <p className="dashboard-page-eyebrow">OVERVIEW</p>
                <h1 className="dashboard-page-title">
                    Welcome back{user?.first_name ? `, ${user.first_name}` : ""}
                </h1>
                <p className="dashboard-page-description">
                    Here’s what’s happening with your HomeLink account today.
                </p>
            </div>
            <div className="dashboard-date-chip">
                <FaCalendarAlt aria-hidden="true" />
                <span>{today}</span>
            </div>
        </div>
    );
}

export default DashboardHeader;