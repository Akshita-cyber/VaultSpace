import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

function Members({ workspaceId, role, onMembersChanged }) {

    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [email, setEmail] = useState('');

    const isOwner = role === 'owner';

    const canManage =
        role === 'owner' || role === 'admin';

    async function fetchMembers() {

        setLoading(true);

        try {

            const { data, error } = await supabase.rpc(
                'get_workspace_members',
                {
                    target_workspace_id: workspaceId
                }
            );

            if (error) throw error;

            setMembers(data || []);

        } catch (err) {

            setError(err.message);

        } finally {

            setLoading(false);

        }
    }

    useEffect(() => {
        fetchMembers();
    }, [workspaceId]);

    async function runMutation(operation, afterSuccess) {

        if (saving) return;

        setSaving(true);
        setError('');

        try {

            const { error } = await operation();

            if (error) throw error;

            afterSuccess?.();

            onMembersChanged?.();

            await fetchMembers();

        } catch (err) {

            setError(err.message);

        } finally {

            setSaving(false);

        }
    }

    async function addMember(e) {

        e.preventDefault();

        if (!email.trim() || !canManage) return;

        await runMutation(

            () => supabase.rpc('add_workspace_member', {

                target_workspace_id: workspaceId,
                member_email: email.trim(),
                member_role: 'member'

            }),

            () => {
                setEmail('');
                setShowModal(false);
            }

        );
    }

    async function changeRole(member, newRole) {

        if (!isOwner || member.role === 'owner') return;

        const confirmed = window.confirm(
            `Change ${member.email}'s role to ${newRole}?`
        );

        if (!confirmed) return;

        await runMutation(() =>
            supabase.rpc('change_member_role', {

                target_workspace_id: workspaceId,
                target_user_id: member.user_id,
                new_role: newRole

            })
        );
    }

    async function removeMember(member) {

        const confirmed = window.confirm(
            `Remove ${member.email} from this workspace?`
        );

        if (!confirmed) return;

        await runMutation(() =>
            supabase.rpc('remove_workspace_member', {

                target_workspace_id: workspaceId,
                target_user_id: member.user_id

            })
        );
    }

    function canRemove(member) {

        if (member.role === 'owner') return false;

        if (isOwner) return true;

        return role === 'admin' &&
            member.role === 'member';
    }

    return (

        <section className="members-section">

            <div className="section-header">

                <div>
                    <h2>Team members</h2>
                    <p className="section-description">
                        Manage access to your workspace.
                    </p>
                </div>

                {canManage && (
                    <button
                        className="primary-btn"
                        disabled={saving}
                        onClick={() => {
                            setError('');
                            setEmail('');
                            setShowModal(true);
                        }}
                    >
                        + Add member
                    </button>
                )}

            </div>

            {error && !showModal && (
                <p className="dashboard-error">{error}</p>
            )}

            {loading ? (

                <p>Loading members...</p>

            ) : (

                <div className="members-list">

                    {members.map(member => (

                        <article
                            className="member-row"
                            key={member.user_id}
                        >

                            <div className="member-avatar">
                                {member.email?.[0]?.toUpperCase() || '?'}
                            </div>

                            <div className="member-info">

                                <h3>{member.email}</h3>

                                <p>
                                    Joined {new Date(
                                        member.joined_at
                                    ).toLocaleDateString()}
                                </p>

                            </div>

                            <span
                                className={`role-badge ${member.role}`}
                            >
                                {member.role}
                            </span>

                            <div className="member-actions">

                                {isOwner &&
                                    member.role !== 'owner' && (

                                    <select
                                        aria-label={`Role of ${member.email}`}
                                        value={member.role}
                                        disabled={saving}
                                        onChange={e =>
                                            changeRole(
                                                member,
                                                e.target.value
                                            )
                                        }
                                    >
                                        <option value="member">
                                            Member
                                        </option>

                                        <option value="admin">
                                            Admin
                                        </option>

                                    </select>

                                )}

                                {canRemove(member) && (

                                    <button
                                        className="remove-member-btn"
                                        disabled={saving}
                                        onClick={() =>
                                            removeMember(member)
                                        }
                                    >
                                        Remove
                                    </button>

                                )}

                            </div>

                        </article>

                    ))}

                </div>

            )}

            {showModal && (

                <div className="modal-overlay">

                    <form
                        className="modal-card"
                        onSubmit={addMember}
                    >

                        <h2>Add team member</h2>

                        <p>
                            Enter the email of an existing
                            VaultSpace user.
                        </p>

                        <label htmlFor="member-email">
                            Email address
                        </label>

                        <input
                            id="member-email"
                            type="email"
                            value={email}
                            onChange={e =>
                                setEmail(e.target.value)
                            }
                            placeholder="name@example.com"
                            required
                            autoFocus
                        />

                        <p>
                            New users will join this workspace
                            as regular members.
                        </p>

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
                                    setShowModal(false);
                                    setError('');
                                }}
                            >
                                Cancel
                            </button>

                            <button
                                className="primary-btn"
                                disabled={saving}
                            >
                                {saving
                                    ? 'Adding...'
                                    : 'Add member'}
                            </button>

                        </div>

                    </form>

                </div>

            )}

        </section>

    );
}

export default Members;