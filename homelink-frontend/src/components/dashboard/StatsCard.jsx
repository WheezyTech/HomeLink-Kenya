function StatsCard({
    title,
    value,
    icon,
    color,
}) {
    return (
        <div
            className="card dashboard-stat-card"
            style={{ "--stat-accent": color }}
        >
            <div className="card-body">
                <div>
                    <span className="dashboard-stat-label">{title}</span>
                    <strong className="dashboard-stat-value">{value ?? 0}</strong>
                </div>
                <span className="dashboard-stat-icon" aria-hidden="true">
                    {icon}
                </span>
            </div>
        </div>
    );
}

export default StatsCard;