import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';

function WorkspaceSettings({
    workspace,
    role,
    onWorkspaceChanged
}) {

    const [name, setName] = useState(workspace.name);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const [showDelete, setShowDelete] = useState(false);
    const [confirmation, setConfirmation] = useState('');

    async function renameWorkspace(e) {

        e.preventDefault();

        if (role !== 'owner' || !name.trim() || saving) {
            return;
        }

        setSaving(true);
        setError('');
        setMessage('');

        try {

            const { data, error } = await supabase
                .from('workspaces')
                .update({ name: name.trim() })
                .eq('id', workspace.id)
                .select('id, name')
                .single();

            if (error) throw error;

            setName(data.name);
            setMessage('Workspace updated successfully.');

            await onWorkspaceChanged();

        } catch (err) {

            setError(err.message);

        } finally {

            setSaving(false);

        }
    }

    async function deleteWorkspace(e) {

        e.preventDefault();

        if (
            role !== 'owner' ||
            confirmation !== workspace.name ||
            saving
        ) {
            return;
        }

        setSaving(true);
        setError('');
        setMessage('');

        try {

            const { error } = await supabase
                .from('workspaces')
                .delete()
                .eq('id', workspace.id)
                .select('id')
                .single();

            if (error) throw error;

            setShowDelete(false);

            await onWorkspaceChanged();

        } catch (err) {

            setError(err.message);

        } finally {

            setSaving(false);

        }
    }

    if (role !== 'owner') {
        return (
            <div className="empty-state">
                <h3>Access restricted</h3>
                <p>Only the workspace owner can manage settings.</p>
            </div>
        );
    }

    return (

        <section className="settings-section">

            <form
                className="settings-card"
                onSubmit={renameWorkspace}
            >

                <h2>General settings</h2>

                <p>
                    Update your workspace information.
                </p>

                <label htmlFor="settings-name">
                    Workspace name
                </label>

                <input
                    id="settings-name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                />

                {message && (
                    <p className="settings-success">
                        {message}
                    </p>
                )}

                {error && !showDelete && (
                    <p className="dashboard-error">
                        {error}
                    </p>
                )}

                <div className="modal-actions">

                    <button
                        className="primary-btn"
                        disabled={
                            saving ||
                            !name.trim() ||
                            name.trim() === workspace.name
                        }
                    >
                        {saving ? 'Saving...' : 'Save changes'}
                    </button>

                </div>

            </form>

            <div className="settings-card danger-zone">

                <h2>Danger zone</h2>

                <p>
                    Permanently delete this workspace and all
                    associated projects, tasks and memberships.
                    This action cannot be undone.
                </p>

                <button
                    className="danger-btn"
                    disabled={saving}
                    onClick={() => {
                        setConfirmation('');
                        setError('');
                        setShowDelete(true);
                    }}
                >
                    Delete workspace
                </button>

            </div>

            {showDelete && (

                <div className="modal-overlay">

                    <form
                        className="modal-card"
                        onSubmit={deleteWorkspace}
                    >

                        <h2>Delete workspace?</h2>

                        <p>
                            This will permanently delete
                            all data belonging to this workspace.
                        </p>

                        <p>
                            Type <strong>{workspace.name}</strong>
                            {' '}to confirm.
                        </p>

                        <input
                            aria-label="Confirm workspace name"
                            value={confirmation}
                            onChange={e =>
                                setConfirmation(e.target.value)
                            }
                            placeholder={workspace.name}
                            required
                            autoFocus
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
                                disabled={saving}
                                onClick={() => {
                                    setShowDelete(false);
                                    setError('');
                                }}
                            >
                                Cancel
                            </button>

                            <button
                                className="danger-btn"
                                disabled={
                                    saving ||
                                    confirmation !== workspace.name
                                }
                            >
                                {saving
                                    ? 'Deleting...'
                                    : 'Delete permanently'}
                            </button>

                        </div>

                    </form>

                </div>

            )}

        </section>

    );
}

export default WorkspaceSettings;