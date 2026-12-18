function Sidebar({
    workspaces,
    selectedWorkspace,
    onSelectWorkspace,
    onCreateWorkspace,
    session,
    onLogout
}) {
    return (
        <aside className="sidebar">

            <div className="brand">
                <div className="brand-icon">V</div>
                <span>VaultSpace</span>
            </div>

            <div className="sidebar-section">

                <p className="section-label">
                    WORKSPACES
                </p>

                <div className="workspace-list">
                    {workspaces.map(workspace => (
                        <button
                            key={workspace.id}
                            className={`workspace-item ${
                                selectedWorkspace?.id === workspace.id
                                    ? 'active'
                                    : ''
                            }`}
                            onClick={() =>
                                onSelectWorkspace(workspace)
                            }
                        >
                            <span className="workspace-icon">
                                {workspace.name.charAt(0).toUpperCase()}
                            </span>

                            <span>{workspace.name}</span>
                        </button>
                    ))}
                </div>

                <button
                    className="new-workspace-btn"
                    onClick={onCreateWorkspace}
                >
                    + New workspace
                </button>

            </div>

            <div className="sidebar-footer">

                <div className="profile-avatar">
                    {session.user.email.charAt(0).toUpperCase()}
                </div>

                <div className="profile-info">
                    <p>{session.user.email}</p>
                    <button onClick={onLogout}>
                        Sign out
                    </button>
                </div>

            </div>

        </aside>
    );
}

export default Sidebar;