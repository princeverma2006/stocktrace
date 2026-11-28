function PageHeader({ title, subtitle, action, prefix }) {
    return (
        <header className="workspace-header">
            <div className="workspace-heading">
                {prefix}
                <div>
                    <h1>{title}</h1>
                    {subtitle && <p>{subtitle}</p>}
                </div>
            </div>

            <div className="workspace-header-actions">
                {action}
               
                <span className="user-chip">
                    <span className="user-avatar">A</span>
                    <span>Admin</span>
                   
                </span>
            </div>
        </header>
    );
}

export default PageHeader;
