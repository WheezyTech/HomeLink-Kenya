import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import {
    normalizeRole,
    USER_ROLE_GROUPS,
    useAuth,
} from "../../context/AuthContext";
import authService from "../../services/authService";

import "../../styles/auth.css";

const STAFF_ROLES = [
    ...USER_ROLE_GROUPS.SYSTEM_ADMINISTRATION,
    ...USER_ROLE_GROUPS.GOVERNMENT_AND_REGULATORY_USERS,
];

function Login({ staffOnly = false, providerOnly = false }) {

    const navigate = useNavigate();
    const { setUser } = useAuth();

    const [formData,setFormData]=useState({
        email:"",
        password:"",
    });
    const [showPassword, setShowPassword] = useState(false);

    const handleChange=(e)=>{

        const { name, value } = e.target;

        setFormData((prevData) => ({
            ...prevData,
            [name]: value,
        }));

    };

    const handleSubmit=async(e)=>{

        e.preventDefault();

        try{

            const rawIdentifier = formData.email.trim();
            const normalizedIdentifier = rawIdentifier.includes("@")
                ? rawIdentifier.toLowerCase()
                : rawIdentifier;

            const payload = {
                email: normalizedIdentifier,
                password: formData.password,
            };

            const response = await authService.login(payload);
            const loggedInUser = response?.data?.user;

            const loggedInRole = normalizeRole(loggedInUser?.role);
            const hasAllowedRole = staffOnly
                ? STAFF_ROLES.includes(loggedInRole)
                : USER_ROLE_GROUPS.PROPERTY_USERS.includes(loggedInRole);
            const hasRequiredProviderProfile = !providerOnly
                || loggedInUser?.is_service_provider === true;

            if (!hasAllowedRole || !hasRequiredProviderProfile) {
                authService.logout();
                setUser(null);
                toast.error(
                    providerOnly
                        ? "No service provider profile is linked to this account."
                        : staffOnly
                            ? "This account does not have staff access. Use customer login instead."
                            : "Staff accounts must use the staff sign-in page."
                );
                return;
            }

            if(loggedInUser){
                setUser(loggedInUser);
            }

            toast.success("Login successful");

            navigate(loggedInUser.is_service_provider
                ? "/services/provider/dashboard"
                : "/dashboard");

        }catch(error){

            const backendMessage =
                error.response?.data?.message ||
                error.response?.data?.data?.non_field_errors?.[0] ||
                error.response?.data?.data?.detail ||
                "Invalid email or password";

            toast.error(backendMessage);

        }

    };

    return(

        <div className="auth-page">

            <div className="auth-card">

                <div className="auth-logo">

                    🏠 HomeLink

                </div>

                <h2 className="auth-title">

                    {providerOnly
                        ? "Service Provider Sign In"
                        : staffOnly
                            ? "Staff Sign In"
                            : "Welcome Back"}

                </h2>

                <p className="auth-subtitle">

                    {providerOnly
                        ? "Sign in to manage your HomeLink services"
                        : staffOnly
                            ? "Sign in to your HomeLink staff account"
                            : "Login to your tenant, landlord, or agent account"}

                </p>

                <form onSubmit={handleSubmit}>

                    <div className="mb-3">

                        <input

                            type="text"

                            className="form-control"

                            placeholder="Email or phone"

                            name="email"

                            value={formData.email}

                            onChange={handleChange}

                            required

                        />

                    </div>

                    <div className="mb-4 position-relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            className="form-control"
                            placeholder="Password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                        <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary password-toggle"
                            onClick={() => setShowPassword((s) => !s)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                            {showPassword ? "Hide" : "Show"}
                        </button>
                    </div>

                    {!staffOnly && (
                        <div className="text-end mb-3">
                            <Link
                                to="/forgot-password"
                                className="text-decoration-none"
                            >
                                Forgot Password?
                            </Link>
                        </div>
                    )}

                    <button

                        className="btn btn-primary btn-auth"

                    >

                        {providerOnly
                            ? "Provider Login"
                            : staffOnly
                                ? "Staff Login"
                                : "Login"}

                    </button>

                </form>

                <div className="auth-footer">

                    {providerOnly ? (
                        <>
                            Not registered as a provider?{" "}
                            <Link to="/services/provider/register">Register here</Link>
                        </>
                    ) : staffOnly ? (
                        <>
                            Customer account?{" "}
                            <Link to="/login">Customer login</Link>
                        </>
                    ) : (
                        <>
                            Don&apos;t have an account?{" "}
                            <Link to="/register">Register</Link>
                            <div className="auth-staff-link">
                                HomeLink staff?{" "}
                                <Link to="/staff-login">Staff sign in</Link>
                            </div>
                        </>
                    )}

                </div>

            </div>

        </div>

    );

}

export default Login;