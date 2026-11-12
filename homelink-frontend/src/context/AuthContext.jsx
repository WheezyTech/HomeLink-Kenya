import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import { jwtDecode } from "jwt-decode";

export const USER_ROLE_GROUPS = {
    SYSTEM_ADMINISTRATION: [
        "SUPER_ADMIN",
        "PLATFORM_ADMIN",
    ],
    PROPERTY_USERS: [
        "TENANT",
        "LANDLORD",
        "AGENT",
    ],
    GOVERNMENT_AND_REGULATORY_USERS: [
        "POLICE_OFFICER",
        "DCI_OFFICER",
        "ODPC_OFFICER",
        "COUNTY_OFFICER",
        "LAND_ADMINISTRATION_OFFICER",
        "AGENCY_ADMINISTRATOR",
    ],
};

const ROLE_LABELS = {
    SUPER_ADMIN: "Super Admin",
    PLATFORM_ADMIN: "Platform Admin",
    TENANT: "Tenant",
    LANDLORD: "Landlord",
    AGENT: "Agent",
    POLICE_OFFICER: "Police Officer",
    DCI_OFFICER: "DCI Officer",
    ODPC_OFFICER: "ODPC Officer",
    COUNTY_OFFICER: "County Officer",
    LAND_ADMINISTRATION_OFFICER: "Land Administration Officer",
    AGENCY_ADMINISTRATOR: "Agency Administrator",
};

export function normalizeRole(role) {
    return typeof role === "string" ? role.trim().toUpperCase() : "";
}

export function getRoleLabel(role) {
    const normalizedRole = normalizeRole(role);
    return ROLE_LABELS[normalizedRole] || normalizedRole;
}


const AuthContext = createContext();


export function AuthProvider({children}) {

    const [user,setUser] = useState(null);
    const [loading,setLoading] = useState(true);
    const role = normalizeRole(user?.role);
    const roleGroup = Object.entries(USER_ROLE_GROUPS).find(([, roles]) =>
        roles.includes(role)
    )?.[0] || null;


    useEffect(()=>{

        const token = localStorage.getItem("access");
        const storedUser = localStorage.getItem("user");

        if(token){

            try{
                const decoded = jwtDecode(token);

                if(storedUser){
                    setUser(JSON.parse(storedUser));
                } else {
                    setUser(decoded);
                }

            }catch(error){
                localStorage.removeItem("access");
                localStorage.removeItem("refresh");
                localStorage.removeItem("user");

            }

        }

        setLoading(false);

    },[]);



    const logout = ()=>{

        localStorage.clear();

        setUser(null);

    };



    return (

        <AuthContext.Provider
            value={{
                user,
                setUser,
                logout,
                loading,
                role,
                roleGroup,
                roleLabel: getRoleLabel(role),
            }}
        >

            {children}

        </AuthContext.Provider>

    );

}



export function useAuth(){

    return useContext(AuthContext);

}