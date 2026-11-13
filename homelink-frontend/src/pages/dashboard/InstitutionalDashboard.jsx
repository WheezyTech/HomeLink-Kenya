import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    FaBriefcase,
    FaCheckCircle,
    FaClock,
    FaExclamationTriangle,
    FaShieldAlt,
} from "react-icons/fa";

import api from "../../api/axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { getRoleLabel, normalizeRole, useAuth } from "../../context/AuthContext";

const ROLE_CONTENT = {
    POLICE_OFFICER: {
        heading: "Police Officer Portal",
        description: "Review assigned property-related incidents and record case progress.",
        focus: "Assigned law-enforcement cases",
    },
    DCI_OFFICER: {
        heading: "DCI Investigation Portal",
        description: "Track assigned criminal investigations and record investigation progress.",
        focus: "Assigned criminal investigations",
    },
    ODPC_OFFICER: {
        heading: "Data Protection Portal",
        description: "Review assigned privacy and data-protection matters.",
        focus: "Assigned data-protection cases",
    },
    COUNTY_OFFICER: {
        heading: "County Officer Portal",
        description: "Review county-related matters referred to you.",
        focus: "Assigned county-compliance cases",
    },
    LAND_ADMINISTRATION_OFFICER: {
        heading: "Land Administration Portal",
        description: "Track assigned land-administration inquiries and their outcomes.",
        focus: "Assigned land-administration cases",
    },
    AGENCY_ADMINISTRATOR: {
        heading: "Agency Administrator Portal",
        description: "Review agency-operation matters explicitly assigned to your account.",
        focus: "Assigned agency-operation cases",
    },
};

const CASE_STATUSES = [
    { value: "ASSIGNED", label: "Assigned" },
    { value: "IN_REVIEW", label: "In review" },
    { value: "RESOLVED", label: "Resolved" },
    { value: "REJECTED", label: "Rejected" },
];

function getErrorMessage(error, fallback) {
    return error.response?.data?.detail || error.message || fallback;
}

function CaseCard({ caseRecord, onSave }) {
    const [status, setStatus] = useState(caseRecord.status);
    const [notes, setNotes] = useState(caseRecord.notes || "");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [saved, setSaved] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError("");
        setSaved(false);

        try {
            await onSave(caseRecord.id, { status, notes });
            setSaved(true);
        } catch (requestError) {
            setError(getErrorMessage(requestError, "Unable to update this case."));
        } finally {
            setSaving(false);
        }
    };

    return (
        <article className="card border-0 shadow-sm mb-3">
            <div className="card-body">
                <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
                    <div>
                        <h5 className="fw-bold mb-1">{caseRecord.title}</h5>
                        <div className="small text-muted">
                            {caseRecord.case_type.replaceAll("_", " ")}
                            {" · "}
                            Updated {new Date(caseRecord.updated_at).toLocaleDateString()}
                        </div>
                    </div>
                    <span className="badge text-bg-light align-self-start">
                        {CASE_STATUSES.find((item) => item.value === caseRecord.status)?.label
                            || caseRecord.status}
                    </span>
                </div>

                <p className="mb-3">{caseRecord.description}</p>

                {caseRecord.source_summary && (
                    <div className="rounded bg-light p-3 mb-3">
                        {caseRecord.source_summary.property_title && (
                            <div>
                                <strong>Property:</strong> {caseRecord.source_summary.property_title}
                            </div>
                        )}
                        {caseRecord.source_summary.reason && (
                            <div>
                                <strong>Report category:</strong> {caseRecord.source_summary.reason}
                            </div>
                        )}
                        {caseRecord.source_summary.description && (
                            <div className="mt-2">{caseRecord.source_summary.description}</div>
                        )}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="row g-3">
                        <div className="col-md-4">
                            <label className="form-label" htmlFor={`case-status-${caseRecord.id}`}>
                                Case status
                            </label>
                            <select
                                id={`case-status-${caseRecord.id}`}
                                className="form-select"
                                value={status}
                                onChange={(event) => setStatus(event.target.value)}
                            >
                                {CASE_STATUSES.map((item) => (
                                    <option key={item.value} value={item.value}>
                                        {item.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-8">
                            <label className="form-label" htmlFor={`case-notes-${caseRecord.id}`}>
                                Case notes
                            </label>
                            <textarea
                                id={`case-notes-${caseRecord.id}`}
                                className="form-control"
                                rows="2"
                                value={notes}
                                onChange={(event) => setNotes(event.target.value)}
                            />
                        </div>
                    </div>
                    <div className="d-flex align-items-center gap-3 mt-3">
                        <button className="btn btn-primary" type="submit" disabled={saving}>
                            {saving ? "Saving..." : "Save case update"}
                        </button>
                        {saved && <span className="small text-success">Update saved.</span>}
                        {error && <span className="small text-danger">{error}</span>}
                    </div>
                </form>
            </div>
        </article>
    );
}

function InstitutionalDashboard({ casesOnly = false }) {
    const { user } = useAuth();
    const role = normalizeRole(user?.role);
    const roleContent = ROLE_CONTENT[role];
    const [cases, setCases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadCases = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const response = await api.get("reports/cases/");
            if (!Array.isArray(response.data)) {
                throw new Error("The case service returned an unexpected response.");
            }
            setCases(response.data);
        } catch (requestError) {
            setError(getErrorMessage(requestError, "Unable to load assigned cases."));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadCases();
    }, [loadCases]);

    const caseCounts = useMemo(() => {
        const pendingCases = cases.filter((item) =>
            item.status === "ASSIGNED" || item.status === "IN_REVIEW"
        );
        const completedCases = cases.filter((item) =>
            item.status === "RESOLVED" || item.status === "REJECTED"
        );
        return {
            assigned: cases.length,
            pending: pendingCases.length,
            completed: completedCases.length,
            activeIncidents: cases.filter((item) =>
                item.case_type === "POLICE_INVESTIGATION"
                && (item.status === "ASSIGNED" || item.status === "IN_REVIEW")
            ).length,
        };
    }, [cases]);

    const metricCards = role === "POLICE_OFFICER"
        ? [
            { label: "Assigned cases", value: caseCounts.assigned, icon: <FaBriefcase /> },
            { label: "Pending requests", value: caseCounts.pending, icon: <FaClock /> },
            { label: "Completed requests", value: caseCounts.completed, icon: <FaCheckCircle /> },
            { label: "Active incidents", value: caseCounts.activeIncidents, icon: <FaExclamationTriangle /> },
        ]
        : [
            { label: "Assigned records", value: caseCounts.assigned, icon: <FaBriefcase /> },
            { label: "Pending cases", value: caseCounts.pending, icon: <FaClock /> },
            { label: "Completed cases", value: caseCounts.completed, icon: <FaCheckCircle /> },
        ];

    const saveCase = async (id, changes) => {
        await api.patch(`reports/cases/${id}/`, changes);
        setCases((currentCases) => currentCases.map((item) =>
            item.id === id ? { ...item, ...changes } : item
        ));
    };

    return (
        <DashboardLayout>
            <div className="container-fluid p-0">
                {!casesOnly && (
                    <>
                        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
                            <div>
                                <p className="dashboard-page-eyebrow">HOMELINK KENYA · INSTITUTIONAL PORTAL</p>
                                <h1 className="dashboard-page-title">{roleContent?.heading || "Institutional Portal"}</h1>
                                <p className="dashboard-page-description">{roleContent?.description}</p>
                            </div>
                            <span className="badge rounded-pill text-bg-light border px-3 py-2">
                                <FaShieldAlt className="me-2" />
                                Assigned-case access
                            </span>
                        </div>

                        <div className="row g-3 mb-4">
                            {metricCards.map((card) => (
                                <div
                                    className={role === "POLICE_OFFICER" ? "col-sm-6 col-xxl-3" : "col-md-4"}
                                    key={card.label}
                                >
                                    <MetricCard
                                        label={card.label}
                                        value={card.value}
                                        icon={card.icon}
                                    />
                                </div>
                            ))}
                        </div>

                        <div className="alert alert-info">
                            <strong>{roleContent?.focus}.</strong>{" "}
                            Only cases assigned to your account are shown. County jurisdiction and
                            agency membership boundaries are not yet represented in the current data model.
                            {role === "ODPC_OFFICER"
                                && " Property-report summaries omit the reporter's narrative."}
                        </div>
                    </>
                )}

                <section id="assigned-cases">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                        <div>
                            <h2 className="h4 fw-bold mb-1">
                                {casesOnly ? "Assigned cases" : "Your assigned cases"}
                            </h2>
                            <p className="text-muted mb-0">
                                {getRoleLabel(role)} · Updates are limited to your assigned case records.
                            </p>
                        </div>
                        {!casesOnly && (
                            <Link className="btn btn-outline-primary" to="/dashboard/cases">
                                Open case workspace
                            </Link>
                        )}
                    </div>

                    {loading && <div className="text-center py-5">Loading assigned cases...</div>}
                    {!loading && error && (
                        <div className="alert alert-danger" role="alert">
                            {error}
                            <button className="btn btn-sm btn-outline-danger ms-3" onClick={loadCases}>
                                Try again
                            </button>
                        </div>
                    )}
                    {!loading && !error && cases.length === 0 && (
                        <div className="card border-0 shadow-sm">
                            <div className="card-body text-center py-5">
                                <h3 className="h5">No cases assigned</h3>
                                <p className="text-muted mb-0">
                                    Cases assigned to this account will appear here.
                                </p>
                            </div>
                        </div>
                    )}
                    {!loading && !error && cases.map((caseRecord) => (
                        <CaseCard
                            key={caseRecord.id}
                            caseRecord={caseRecord}
                            onSave={saveCase}
                        />
                    ))}
                </section>
            </div>
        </DashboardLayout>
    );
}

function MetricCard({ label, value, icon }) {
    return (
        <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex justify-content-between align-items-center">
                <div>
                    <div className="text-muted small">{label}</div>
                    <div className="h3 fw-bold mb-0">{value}</div>
                </div>
                <span className="text-primary fs-3">{icon}</span>
            </div>
        </div>
    );
}

export default InstitutionalDashboard;
