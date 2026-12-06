
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

function Dashboard({ session, onLogout }) {
    const [workspaces, setWorkspaces] = useState([]);
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function fetchWorkspaces() {
        const { data, error } = await supabase
            .from('workspaces')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            setError(error.message);
            return;
        }

        setWorkspaces(data);
    }

    useEffect(() => {
        fetchWorkspaces();
    }, []);

    async function createWorkspace(e) {
        e.preventDefault();

        if (!name.trim()) return;

        setLoading(true);
        setError('');

        const { error } = await supabase
            .from('workspaces')
            .insert({
                name: name.trim(),
                owner_id: session.user.id
            });

        if (error) {
            setError(error.message);
        } else {
            setName('');
            await fetchWorkspaces();
        }

        setLoading(false);
    }

    return (
        <div style={{ padding: '40px', background: '#10111a',
                      color: 'white', minHeight: '100vh' }}>

            <h1>VaultSpace</h1>

            <p>Welcome, {session.user.email}</p>

            <button onClick={onLogout}>Logout</button>

            <hr />

            <h2>Create a workspace</h2>

            <form onSubmit={createWorkspace}>
                <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Workspace name"
                    required
                />

                <button disabled={loading}>
                    {loading ? 'Creating...' : 'Create Workspace'}
                </button>
            </form>

            {error && <p style={{ color: '#f87171' }}>{error}</p>}

            <h2>Your workspaces</h2>

            {workspaces.length === 0 ? (
                <p>No workspaces yet. Create your first one!</p>
            ) : (
                workspaces.map(workspace => (
                    <div key={workspace.id}>
                        <h3>{workspace.name}</h3>
                        <small>Owner: {workspace.owner_id}</small>
                    </div>
                ))
            )}

        </div>
    );
}

export default Dashboard;
