import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import api from "../../api/axios";
import DashboardLayout from "../../layouts/DashboardLayout";

const initialForm = {
    category: "",
    title: "",
    description: "",
    pricing_type: "STARTING_FROM",
    price: "",
    duration_hours: "",
    service_area: "",
};

function AddService() {
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const loadCategories = async () => {
            setLoadingCategories(true);
            try {
                const response = await api.get("services/categories/");
                const data = response.data;
                const categoryList = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.results)
                        ? data.results
                        : [];
                if (isMounted) {
                    setCategories(categoryList);
                }
            } catch (requestError) {
                if (isMounted) {
                    setError(
                        requestError.response?.data?.detail
                        || requestError.response?.data?.message
                        || "Unable to load service categories."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoadingCategories(false);
                }
            }
        };

        loadCategories();
        return () => {
            isMounted = false;
        };
    }, []);

    const handleChange = (event) => {
        setForm((current) => ({
            ...current,
            [event.target.name]: event.target.value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError("");

        try {
            await api.post("services/listings/", {
                ...form,
                price: form.price || null,
                duration_hours: form.duration_hours || null,
            });
            navigate("/services/provider/dashboard");
        } catch (requestError) {
            setError(
                requestError.response?.data?.detail
                || requestError.response?.data?.message
                || "Unable to create the service listing."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <DashboardLayout>
            <section>
                <div className="dashboard-page-heading">
                    <div>
                        <p className="dashboard-page-eyebrow">SERVICE PROVIDER WORKSPACE</p>
                        <h1 className="dashboard-page-title">Add a service</h1>
                        <p className="dashboard-page-description">
                            Create a listing customers can discover and request.
                        </p>
                    </div>
                    <Link className="btn btn-outline-primary" to="/services/provider/dashboard">
                        Cancel
                    </Link>
                </div>

                {error && <div className="alert alert-danger" role="alert">{error}</div>}

                <form className="card" onSubmit={handleSubmit}>
                    <div className="card-body d-grid gap-3">
                        <div>
                            <label className="form-label" htmlFor="service-category">Category</label>
                            <select
                                className="form-select"
                                id="service-category"
                                name="category"
                                value={form.category}
                                onChange={handleChange}
                                required
                                disabled={loadingCategories}
                            >
                                <option value="">
                                    {loadingCategories ? "Loading categories..." : "Select a category"}
                                </option>
                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="form-label" htmlFor="service-title">Service title</label>
                            <input
                                className="form-control"
                                id="service-title"
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                maxLength={200}
                                required
                            />
                        </div>

                        <div>
                            <label className="form-label" htmlFor="service-description">Description</label>
                            <textarea
                                className="form-control"
                                id="service-description"
                                name="description"
                                rows={5}
                                value={form.description}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="form-label" htmlFor="service-pricing">Pricing type</label>
                                <select
                                    className="form-select"
                                    id="service-pricing"
                                    name="pricing_type"
                                    value={form.pricing_type}
                                    onChange={handleChange}
                                >
                                    <option value="FIXED">Fixed price</option>
                                    <option value="STARTING_FROM">Starting from</option>
                                    <option value="HOURLY">Hourly</option>
                                    <option value="QUOTE">Request a quote</option>
                                </select>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label" htmlFor="service-price">Price (KSh)</label>
                                <input
                                    className="form-control"
                                    id="service-price"
                                    name="price"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={form.price}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label" htmlFor="service-duration">Estimated duration (hours)</label>
                                <input
                                    className="form-control"
                                    id="service-duration"
                                    name="duration_hours"
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={form.duration_hours}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label" htmlFor="service-area">Service area</label>
                                <input
                                    className="form-control"
                                    id="service-area"
                                    name="service_area"
                                    value={form.service_area}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div>
                            <button className="btn btn-primary" type="submit" disabled={saving || loadingCategories}>
                                {saving ? "Creating service..." : "Create service"}
                            </button>
                        </div>
                    </div>
                </form>
            </section>
        </DashboardLayout>
    );
}

export default AddService;
