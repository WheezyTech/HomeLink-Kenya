import {
    FaBell,
    FaBuilding,
    FaCalendarAlt,
    FaChartBar,
    FaClipboardList,
    FaCreditCard,
    FaFileAlt,
    FaHistory,
    FaHome,
    FaIdCard,
    FaMapMarkerAlt,
    FaSearch,
    FaUser,
    FaUsers,
} from "react-icons/fa";

const ROLE_PATHS = {
    POLICE_OFFICER: "police",
    DCI_OFFICER: "dci",
    ODPC_OFFICER: "odpc",
    COUNTY_OFFICER: "county",
    LAND_ADMINISTRATION_OFFICER: "land",
    AGENCY_ADMINISTRATOR: "agency",
};

function moduleItem(role, name, slug, description, icon) {
    const rolePath = ROLE_PATHS[role];
    return {
        name,
        title: name,
        slug,
        description,
        icon,
        path: `/dashboard/modules/${rolePath}/${slug}`,
        rolePath,
    };
}

function routeItem(name, path, icon) {
    return { name, path, icon };
}

export const INSTITUTIONAL_SIDEBARS = {
    POLICE_OFFICER: [
        moduleItem("POLICE_OFFICER", "Incident Reports", "incident-reports", "Review property-related incidents assigned for law-enforcement follow-up.", <FaFileAlt />),
        routeItem("Assigned Cases", "/dashboard/cases", <FaClipboardList />),
        moduleItem("POLICE_OFFICER", "Property Information Requests", "property-requests", "Track authorized requests for relevant property information.", <FaBuilding />),
        moduleItem("POLICE_OFFICER", "Occupancy Information Requests", "occupancy-requests", "Track authorized occupancy information requests.", <FaUsers />),
        moduleItem("POLICE_OFFICER", "Investigation Referrals", "investigation-referrals", "Review property-related cases referred for investigation.", <FaHistory />),
        moduleItem("POLICE_OFFICER", "Reports", "reports", "Review law-enforcement activity and case reports.", <FaChartBar />),
        routeItem("Notifications", "/dashboard/notifications", <FaBell />),
        routeItem("My Profile", "/dashboard/profile", <FaUser />),
    ],
    DCI_OFFICER: [
        moduleItem("DCI_OFFICER", "Investigations", "investigations", "Review assigned criminal investigations and their current status.", <FaSearch />),
        moduleItem("DCI_OFFICER", "Fraud Reports", "fraud-reports", "Review reports concerning suspected property and identity fraud.", <FaFileAlt />),
        routeItem("Case Management", "/dashboard/cases", <FaClipboardList />),
        moduleItem("DCI_OFFICER", "Evidence Records", "evidence-records", "Track authorized evidence records linked to investigations.", <FaIdCard />),
        moduleItem("DCI_OFFICER", "Property Investigation Requests", "property-investigations", "Track property information requests for assigned investigations.", <FaBuilding />),
        moduleItem("DCI_OFFICER", "Request Approvals", "request-approvals", "Review investigation requests awaiting an authorized decision.", <FaCreditCard />),
        moduleItem("DCI_OFFICER", "Investigation Reports", "investigation-reports", "Review investigation outcomes and reports.", <FaChartBar />),
        moduleItem("DCI_OFFICER", "Audit History", "audit-history", "Review the available investigation activity history.", <FaHistory />),
    ],
    ODPC_OFFICER: [
        moduleItem("ODPC_OFFICER", "Data Processing Activities", "processing-activities", "Review records describing how personal data is collected, used, stored, and shared.", <FaClipboardList />),
        moduleItem("ODPC_OFFICER", "Controller and Processor Records", "controllers-processors", "Review data controller and processor registrations and their compliance details.", <FaBuilding />),
        moduleItem("ODPC_OFFICER", "Privacy Complaints", "privacy-complaints", "Review privacy complaints and their assigned investigation status.", <FaFileAlt />),
        moduleItem("ODPC_OFFICER", "Data Breach Register", "data-breaches", "Track reported data breaches, assessments, and authorized follow-up actions.", <FaBell />),
        moduleItem("ODPC_OFFICER", "Compliance Assessments", "compliance-assessments", "Review compliance assessments and monitor recommendations and corrective actions.", <FaChartBar />),
        moduleItem("ODPC_OFFICER", "DPIA Records", "dpia-records", "Review data protection impact assessment records and their review status.", <FaFileAlt />),
        moduleItem("ODPC_OFFICER", "Regulatory Requests", "regulatory-requests", "Track regulatory information requests assigned to your account.", <FaUser />),
        moduleItem("ODPC_OFFICER", "Audit Reports", "audit-reports", "Review authorized audit findings and compliance reports.", <FaChartBar />),
    ],
    COUNTY_OFFICER: [
        moduleItem("COUNTY_OFFICER", "County Property Reports", "property-reports", "Review property records and reports referred to your county.", <FaBuilding />),
        moduleItem("COUNTY_OFFICER", "Building and Planning Records", "building-planning", "Review authorized building and planning records.", <FaHome />),
        moduleItem("COUNTY_OFFICER", "Business Permits", "business-permits", "Review permit verification requests for property-related businesses.", <FaFileAlt />),
        moduleItem("COUNTY_OFFICER", "Housing Reports", "housing-reports", "Review county-level housing reports and summaries.", <FaChartBar />),
        moduleItem("COUNTY_OFFICER", "County Complaints", "county-complaints", "Review property complaints referred to the county.", <FaBell />),
        moduleItem("COUNTY_OFFICER", "Verification Requests", "verification-requests", "Track county verification requests assigned to your account.", <FaClipboardList />),
        moduleItem("COUNTY_OFFICER", "Reports", "reports", "Review authorized county-level reports.", <FaChartBar />),
    ],
    LAND_ADMINISTRATION_OFFICER: [
        moduleItem("LAND_ADMINISTRATION_OFFICER", "Property Verification Requests", "property-verification", "Review authorized property and land verification requests.", <FaClipboardList />),
        moduleItem("LAND_ADMINISTRATION_OFFICER", "Parcel References", "parcel-references", "Track parcel reference inquiries and verification status.", <FaMapMarkerAlt />),
        moduleItem("LAND_ADMINISTRATION_OFFICER", "Title Reference Inquiries", "title-inquiries", "Review title reference inquiries without changing official records.", <FaFileAlt />),
        moduleItem("LAND_ADMINISTRATION_OFFICER", "Verification History", "verification-history", "Review the history of verification requests and responses.", <FaHistory />),
        moduleItem("LAND_ADMINISTRATION_OFFICER", "Land-related Referrals", "land-referrals", "Review land-related complaints and referrals.", <FaBuilding />),
        moduleItem("LAND_ADMINISTRATION_OFFICER", "Reports", "reports", "Review authorized land administration reports.", <FaChartBar />),
        moduleItem("LAND_ADMINISTRATION_OFFICER", "Audit History", "audit-history", "Review the available land inquiry activity history.", <FaHistory />),
    ],
    AGENCY_ADMINISTRATOR: [
        moduleItem("AGENCY_ADMINISTRATOR", "Organization Profile", "organization-profile", "Review your agency profile and organization details.", <FaBuilding />),
        moduleItem("AGENCY_ADMINISTRATOR", "Employee Management", "employee-management", "Manage employee access within your registered agency.", <FaUsers />),
        moduleItem("AGENCY_ADMINISTRATOR", "Agent Assignments", "agent-assignments", "Review agent assignments for your agency's listings.", <FaUser />),
        moduleItem("AGENCY_ADMINISTRATOR", "Property Listings", "property-listings", "Review property listings managed by your agency.", <FaHome />),
        moduleItem("AGENCY_ADMINISTRATOR", "Tenant Inquiries", "tenant-inquiries", "Review tenant inquiries directed to your agency.", <FaFileAlt />),
        moduleItem("AGENCY_ADMINISTRATOR", "Viewing Bookings", "viewing-bookings", "Track property viewing bookings managed by your agency.", <FaCalendarAlt />),
        moduleItem("AGENCY_ADMINISTRATOR", "Verification Status", "verification-status", "Review your agency's verification status.", <FaClipboardList />),
        moduleItem("AGENCY_ADMINISTRATOR", "Subscriptions", "subscriptions", "Review your agency subscription and payment status.", <FaCreditCard />),
        moduleItem("AGENCY_ADMINISTRATOR", "Reports", "reports", "Review reports for your agency's activity.", <FaChartBar />),
        moduleItem("AGENCY_ADMINISTRATOR", "Activity Logs", "activity-logs", "Review activity recorded for your agency.", <FaHistory />),
    ],
};

export function getInstitutionalModule(role, slug) {
    return INSTITUTIONAL_SIDEBARS[role]?.find((item) => item.slug === slug) || null;
}
