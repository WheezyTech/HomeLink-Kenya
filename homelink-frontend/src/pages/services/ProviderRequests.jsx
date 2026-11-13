import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../../api/axios";
import DashboardLayout from "../../layouts/DashboardLayout";

function getRequests(data) {
    if (Array.isArray(data)) {
        return data;
    }

    return Array.isArray(data?.results) ? data.results : [];
}

function ProviderRequests() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);
    const [error, setError] = useState("");

    const loadRequests = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("services/provider/requests/");
            setRequests(getRequests(response.data));
        } catch (requestError) {
            setError(
                requestError.response?.data?.message
                || requestError.response?.data?.detail
                || requestError.message
                || "Unable to load service requests."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadRequests();
    }, [loadRequests]);

    const updateRequest = async (id, action) => {
        setProcessingId(id);
        setError("");
        try {
            await api.post(`services/provider/requests/${id}/${action}/`, {});
            await loadRequests();
        } catch (requestError) {
            setError(
                requestError.response?.data?.detail
                || requestError.response?.data?.message
                || `Unable to ${action} this request.`
            );
        } finally {
            setProcessingId(null);
        }
    };

    return (
        <DashboardLayout>
            <section>
                <div className="dashboard-page-heading">
                    <div>
                        <p className="dashboard-page-eyebrow">SERVICE PROVIDER WORKSPACE</p>
                        <h1 className="dashboard-page-title">Service requests</h1>
                        <p className="dashboard-page-description">
                            Review and manage customer requests for your services.
                        </p>
                    </div>
                    <Link className="btn btn-outline-primary" to="/services/provider/dashboard">
                        Back to dashboard
                    </Link>
                </div>

                {error && (
                    <div className="alert alert-danger" role="alert">
                        {error}
                        {!loading && (
                            <button className="btn btn-sm btn-outline-danger ms-3" onClick={loadRequests}>
                                Try again
                            </button>
                        )}
                    </div>
                )}

                {loading ? (
                    <div className="text-center py-5" role="status">
                        <span className="spinner-border spinner-border-sm text-primary me-2" />
                        Loading requests...
                    </div>
                ) : requests.length === 0 ? (
                    <div className="card">
                        <div className="card-body text-center py-5">
                            <h2 className="h5 fw-bold">No service requests yet</h2>
                            <p className="text-muted mb-0">
                                Customer requests for your listings will appear here.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="d-grid gap-3">
                        {requests.map((request) => (
                            <article className="card" key={request.id}>
                                <div className="card-body">
                                    <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
                                        <div>
                                            <h2 className="h5 fw-bold mb-1">
                                                {request.listing_title || "Service request"}
                                            </h2>
                                            <p className="text-muted mb-0">
                                                Customer: {request.customer_name || "Customer"}
                                            </p>
                                        </div>
                                        <span className="badge text-bg-light">
                                            {request.status?.replaceAll("_", " ") || "Unknown"}
                                        </span>
                                    </div>

                                    <div className="row g-3 mt-2">
                                        <RequestInfo label="Location" value={request.service_location} />
                                        <RequestInfo label="County" value={request.county} />
                                        <RequestInfo label="Preferred date" value={request.preferred_date} />
                                        <RequestInfo label="Preferred time" value={request.preferred_time || "Flexible"} />
                                        <RequestInfo
                                            label="Budget"
                                            value={request.budget ? `KSh ${request.budget}` : "Not specified"}
                                        />
                                        <RequestInfo label="Customer phone" value={request.customer_phone} />
                                    </div>

                                    {request.description && (
                                        <p className="mt-3 mb-0">{request.description}</p>
                                    )}

                                    <div className="d-flex flex-wrap gap-2 mt-4">
                                        {request.status === "PENDING" && (
                                            <>
                                                <button
                                                    className="btn btn-success"
                                                    disabled={processingId === request.id}
                                                    onClick={() => updateRequest(request.id, "accept")}
                                                >
                                                    Accept
                                                </button>
                                                <button
                                                    className="btn btn-outline-danger"
                                                    disabled={processingId === request.id}
                                                    onClick={() => updateRequest(request.id, "reject")}
                                                >
                                                    Reject
                                                </button>
                                            </>
                                        )}
                                        {request.status === "ACCEPTED" && (
                                            <button
                                                className="btn btn-primary"
                                                disabled={processingId === request.id}
                                                onClick={() => updateRequest(request.id, "start")}
                                            >
                                                Start job
                                            </button>
                                        )}
                                        {request.status === "IN_PROGRESS" && (
                                            <button
                                                className="btn btn-success"
                                                disabled={processingId === request.id}
                                                onClick={() => updateRequest(request.id, "complete")}
                                            >
                                                Complete job
                                            </button>
                                        )}
                                        {processingId === request.id && (
                                            <span className="align-self-center small text-muted" role="status">
                                                Updating request...
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </DashboardLayout>
    );
}

function RequestInfo({ label, value }) {
    return (
        <div className="col-sm-6 col-lg-4">
            <div className="small text-muted">{label}</div>
            <div>{value || "Not provided"}</div>
        </div>
    );
}

export default ProviderRequests;
