import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import Sidebar from './Sidebar';
import './Dashboard.css';
import WorkspaceView from './WorkspaceView';

function Dashboard({ session, onLogout }) {

    const [workspaces, setWorkspaces] = useState([]);
    const [selectedWorkspace, setSelectedWorkspace] = useState(null);

    const [name, setName] = useState('');
    const [showCreate, setShowCreate] = useState(false);

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState('');

    async function fetchWorkspaces() {

        setFetching(true);

        const { data, error } = await supabase
            .from('workspaces')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            setError(error.message);
            setFetching(false);
            return;
        }

        setWorkspaces(data);

        setSelectedWorkspace(previous =>
            data.find(w => w.id === previous?.id)
            || data[0]
            || null
        );

        setFetching(false);
    }

    useEffect(() => {
        fetchWorkspaces();
    }, []);

    async function createWorkspace(e) {

        e.preventDefault();

        if (!name.trim()) return;

        setLoading(true);
        setError('');

        const { data, error } = await supabase
    .from('workspaces')
    .insert({
        name: name.trim(),
        owner_id: session.user.id
    })
    .select()
    .single();

        if (error) {
    setError(error.message);
} else {
    setName('');
    setShowCreate(false);

    await fetchWorkspaces();
    setSelectedWorkspace(data);
}
        

        setLoading(false);
    }

    return (
        <div className="dashboard">

            <Sidebar
                workspaces={workspaces}
                selectedWorkspace={selectedWorkspace}
                onSelectWorkspace={setSelectedWorkspace}
                onCreateWorkspace={() => {
                    setError('');
                    setShowCreate(true);
                }}
                session={session}
                onLogout={onLogout}
            />

            <main className="dashboard-main">

                <p className="breadcrumb">
                    VaultSpace / Overview
                </p>

                {error && !showCreate && (
                    <p className="dashboard-error">
                        {error}
                    </p>
                )}

                {fetching ? (

    <p>Loading workspaces...</p>

) : selectedWorkspace ? (

    <WorkspaceView
        key={selectedWorkspace.id}
        workspace={selectedWorkspace}
        onWorkspaceChanged={() => fetchWorkspaces()}
    />

) : (

    <div className="empty-state">
        <h1>Welcome to VaultSpace</h1>

        <p>Create your first workspace to get started.</p>

        <button
            className="primary-btn"
            onClick={() => setShowCreate(true)}
        >
            + Create workspace
        </button>
    </div>

)}

            </main>

            {showCreate && (

                <div className="modal-overlay">

                    <form
                        className="modal-card"
                        onSubmit={createWorkspace}
                    >
                        <h2>Create workspace</h2>

                        <p>Give your new workspace a name.</p>

                        <label htmlFor="workspace-name">
                            Workspace name
                        </label>

                        <input
                            id="workspace-name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="e.g. Engineering"
                            autoFocus
                            required
                        />

                        {error && (
                            <p className="dashboard-error">
                                {error}
                            </p>
                        )}

                        <div className="modal-actions">

                            <button
                                type="button"
                                className="secondary-btn"
                                disabled={loading}
                                onClick={() => {
                                    setShowCreate(false);
                                    setError('');
                                    setName('');
                                }}
                            >
                                Cancel
                            </button>

                            <button
                                className="primary-btn"
                                disabled={loading}
                            >
                                {loading ? 'Creating...' : 'Create'}
                            </button>

                        </div>

                    </form>

                </div>

            )}

        </div>
    );
}

export default Dashboard;