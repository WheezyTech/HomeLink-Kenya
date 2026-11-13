import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    FaArrowRight,
    FaBriefcase,
    FaCheckCircle,
    FaClock,
    FaPlus,
    FaStar,
} from "react-icons/fa";

import api from "../../api/axios";
import DashboardLayout from "../../layouts/DashboardLayout";

function getList(data) {
    if (Array.isArray(data)) {
        return data;
    }

    return Array.isArray(data?.results) ? data.results : [];
}

function ProviderDashboard() {
    const [provider, setProvider] = useState(null);
    const [listings, setListings] = useState([]);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadDashboard = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const providerResponse = await api.get("services/providers/me/");
            const providerData = providerResponse.data?.provider;
            if (!providerData) {
                throw new Error("The provider profile response was incomplete.");
            }
            setProvider(providerData);

            const [listingsResponse, requestsResponse] = await Promise.all([
                api.get("services/listings/mine/"),
                api.get("services/provider/requests/"),
            ]);

            setListings(getList(listingsResponse.data));
            setRequests(getList(requestsResponse.data));
        } catch (requestError) {
            if (requestError.response?.status === 404) {
                setProvider(null);
                setListings([]);
                setRequests([]);
            } else {
                setError(
                    requestError.response?.data?.message
                    || requestError.response?.data?.detail
                    || requestError.message
                    || "Unable to load your service provider dashboard."
                );
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    const pendingRequests = requests.filter((request) => request.status === "PENDING");
    const activeJobs = requests.filter((request) =>
        ["ACCEPTED", "IN_PROGRESS"].includes(request.status)
    );
    const completedJobs = requests.filter((request) => request.status === "COMPLETED");
    const isVerified = provider?.verification_status === "VERIFIED" && provider?.is_active;

    if (loading) {
        return (
            <DashboardLayout>
                <div className="text-center py-5" role="status">
                    <span className="spinner-border spinner-border-sm text-primary me-2" />
                    Loading your service provider dashboard...
                </div>
            </DashboardLayout>
        );
    }

    if (!provider) {
        return (
            <DashboardLayout>
                <section className="card">
                    <div className="card-body text-center py-5">
                        <div className="dashboard-stat-icon mx-auto mb-3">
                            <FaBriefcase />
                        </div>
                        <h1 className="h4 fw-bold">No provider profile found</h1>
                        <p className="text-muted">
                            Register your service provider profile to manage listings and customer requests.
                        </p>
                        <Link className="btn btn-primary" to="/services/provider/register">
                            Register as a provider
                        </Link>
                    </div>
                </section>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="container-fluid p-0">
                <div className="dashboard-page-heading">
                    <div>
                        <p className="dashboard-page-eyebrow">SERVICE PROVIDER WORKSPACE</p>
                        <h1 className="dashboard-page-title">Welcome, {provider.business_name}</h1>
                        <p className="dashboard-page-description">
                            Manage your services, review requests, and keep your provider profile up to date.
                        </p>
                    </div>
                    <span className={`badge ${isVerified ? "text-bg-success" : "text-bg-warning"}`}>
                        {provider.verification_status === "VERIFIED" && !provider.is_active
                            ? "Account inactive"
                            : provider.verification_status?.replaceAll("_", " ") || "Pending review"}
                    </span>
                </div>

                {error && (
                    <div className="alert alert-danger d-flex justify-content-between align-items-center gap-3">
                        <span>{error}</span>
                        <button className="btn btn-sm btn-outline-danger" onClick={loadDashboard}>
                            Try again
                        </button>
                    </div>
                )}

                {!isVerified && (
                    <div className="alert alert-info" role="status">
                        Your profile is awaiting verification. You can review your dashboard, but you
                        cannot publish or manage service requests until your provider account is verified.
                    </div>
                )}

                <div className="row g-3 mb-4">
                    <MetricCard title="Service listings" value={listings.length} icon={<FaBriefcase />} />
                    <MetricCard title="Pending requests" value={pendingRequests.length} icon={<FaClock />} />
                    <MetricCard title="Active jobs" value={activeJobs.length} icon={<FaArrowRight />} />
                    <MetricCard
                        title="Completed jobs"
                        value={provider.completed_jobs ?? completedJobs.length}
                        icon={<FaCheckCircle />}
                    />
                </div>

                <div className="row g-3 mb-4">
                    <div className="col-lg-7">
                        <section className="card h-100">
                            <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3">
                                <div>
                                    <h2 className="h5 fw-bold mb-1">{provider.business_name}</h2>
                                    <p className="text-muted mb-2">
                                        {[provider.provider_type, provider.primary_category_name, provider.county]
                                            .filter(Boolean)
                                            .join(" · ")}
                                    </p>
                                    <span className="text-warning">
                                        <FaStar className="me-2" />
                                        {Number(provider.rating || 0).toFixed(2)} provider rating
                                    </span>
                                </div>
                                <Link
                                    className="btn btn-outline-primary"
                                    to={`/services/providers/${provider.id}`}
                                >
                                    View public profile
                                </Link>
                            </div>
                        </section>
                    </div>
                    <div className="col-lg-5">
                        <section className="card h-100">
                            <div className="card-body">
                                <h2 className="h5 fw-bold mb-3">Quick actions</h2>
                                <div className="d-flex flex-wrap gap-2">
                                    <Link
                                        className={`btn ${isVerified ? "btn-primary" : "btn-secondary disabled"}`}
                                        aria-disabled={!isVerified}
                                        to={isVerified ? "/services/provider/listings/new" : "#"}
                                        onClick={(event) => {
                                            if (!isVerified) event.preventDefault();
                                        }}
                                    >
                                        <FaPlus className="me-2" />
                                        Add a service
                                    </Link>
                                    <Link className="btn btn-outline-primary" to="/services/provider/requests">
                                        View requests
                                    </Link>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>

                <section className="card mb-4">
                    <div className="card-body">
                        <div className="d-flex justify-content-between align-items-center gap-3 mb-3">
                            <div>
                                <h2 className="h5 fw-bold mb-1">My services</h2>
                                <p className="text-muted small mb-0">
                                    {listings.length} listing{listings.length === 1 ? "" : "s"}
                                </p>
                            </div>
                            {isVerified && (
                                <Link className="btn btn-sm btn-outline-primary" to="/services/provider/listings/new">
                                    Add service
                                </Link>
                            )}
                        </div>

                        {listings.length === 0 ? (
                            <div className="rounded border bg-light p-4 text-center">
                                <p className="fw-semibold mb-1">No service listings yet</p>
                                <p className="text-muted small mb-0">
                                    Your listings will appear here after you create them.
                                </p>
                            </div>
                        ) : (
                            <div className="row g-3">
                                {listings.map((listing) => (
                                    <div className="col-md-6 col-xl-4" key={listing.id}>
                                        <article className="border rounded-3 h-100 p-3">
                                            <h3 className="h6 fw-bold">{listing.title}</h3>
                                            <p className="text-muted small">
                                                {listing.description || "No description provided."}
                                            </p>
                                            <div className="d-flex justify-content-between align-items-center small">
                                                <span className="fw-semibold">
                                                    {listing.price ? `KSh ${listing.price}` : "Request a quote"}
                                                </span>
                                                <span className="text-muted">{listing.views || 0} views</span>
                                            </div>
                                        </article>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                <section className="card">
                    <div className="card-body">
                        <div className="d-flex justify-content-between align-items-center gap-3 mb-3">
                            <div>
                                <h2 className="h5 fw-bold mb-1">Recent requests</h2>
                                <p className="text-muted small mb-0">
                                    View and respond to customer service requests.
                                </p>
                            </div>
                            <Link className="btn btn-sm btn-outline-primary" to="/services/provider/requests">
                                All requests
                            </Link>
                        </div>

                        {requests.length === 0 ? (
                            <div className="rounded border bg-light p-4 text-center text-muted">
                                Customer requests will appear here.
                            </div>
                        ) : (
                            <div className="list-group list-group-flush">
                                {requests.slice(0, 5).map((request) => (
                                    <div
                                        className="list-group-item px-0 d-flex flex-wrap justify-content-between align-items-center gap-2"
                                        key={request.id}
                                    >
                                        <div>
                                            <strong>{request.listing_title || "Service request"}</strong>
                                            <div className="small text-muted">
                                                {request.customer_name || "Customer"}
                                                {request.service_location ? ` · ${request.service_location}` : ""}
                                            </div>
                                        </div>
                                        <span className="badge text-bg-light">{request.status}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </DashboardLayout>
    );
}

function MetricCard({ title, value, icon }) {
    return (
        <div className="col-sm-6 col-xxl-3">
            <div className="card dashboard-stat-card">
                <div className="card-body">
                    <div>
                        <span className="dashboard-stat-label">{title}</span>
                        <strong className="dashboard-stat-value">{value}</strong>
                    </div>
                    <span className="dashboard-stat-icon" aria-hidden="true">{icon}</span>
                </div>
            </div>
        </div>
    );
}

export default ProviderDashboard;
