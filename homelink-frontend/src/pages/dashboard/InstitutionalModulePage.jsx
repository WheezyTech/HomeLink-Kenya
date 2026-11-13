import { FaArrowRight, FaClipboardCheck } from "react-icons/fa";
import { Link, Navigate, useParams } from "react-router-dom";

import { getInstitutionalModule } from "../../config/institutionalDashboard";
import { getRoleLabel, normalizeRole, useAuth } from "../../context/AuthContext";
import DashboardLayout from "../../layouts/DashboardLayout";

function InstitutionalModulePage() {
    const { role: rolePath, module } = useParams();
    const { user } = useAuth();
    const role = normalizeRole(user?.role);
    const moduleInfo = getInstitutionalModule(role, module);

    if (!moduleInfo || moduleInfo.rolePath !== rolePath) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <DashboardLayout>
            <section className="institutional-module-page">
                <div className="dashboard-page-heading">
                    <div>
                        <p className="dashboard-page-eyebrow">
                            {getRoleLabel(role).toUpperCase()} WORKSPACE
                        </p>
                        <h1 className="dashboard-page-title">{moduleInfo.title}</h1>
                        <p className="dashboard-page-description">{moduleInfo.description}</p>
                    </div>
                    <span className="odpc-module-badge">Authorized access only</span>
                </div>

                <div className="card odpc-module-empty">
                    <div className="card-body">
                        <span className="odpc-module-empty-icon" aria-hidden="true">
                            <FaClipboardCheck />
                        </span>
                        <h2>No records available</h2>
                        <p>
                            This section is not connected to an underlying records workflow yet.
                            No sample or unverified records are shown here.
                        </p>
                        <Link className="btn btn-primary" to="/dashboard/cases">
                            Open assigned cases
                            <FaArrowRight className="ms-2" aria-hidden="true" />
                        </Link>
                    </div>
                </div>
            </section>
        </DashboardLayout>
    );
}

export default InstitutionalModulePage;
