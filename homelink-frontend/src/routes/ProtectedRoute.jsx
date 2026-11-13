import { Navigate } from "react-router-dom";
import { normalizeRole, useAuth } from "../context/AuthContext";


function ProtectedRoute({ children, roles = [], serviceProviderOnly = false }) {


    const {
        user,
        loading
    } = useAuth();

    const normalizedRole = normalizeRole(user?.role);



    if(loading){

        return <h2>Loading...</h2>;

    }



    if (!user) {

        return (
            <Navigate
                to="/login"
                replace
            />
        );

    }

    if (serviceProviderOnly && user.is_service_provider !== true) {
        return <Navigate to="/services/provider/login" replace />;
    }


    if (roles.length > 0) {
        const allowedRoles = roles.map((role) => role.toUpperCase());

        if (!allowedRoles.includes(normalizedRole)) {
            return <Navigate to="/dashboard" replace />;
        }
    }


    return children;


}


export default ProtectedRoute;