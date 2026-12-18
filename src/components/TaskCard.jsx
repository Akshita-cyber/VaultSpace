function TaskCard({
    task,
    members,
    role,
    userId,
    onStatusChange,
    onAssign,
    onEdit,
    onDelete,
    saving
}) {

    const canManage =
        role === 'owner' || role === 'admin';

    const canEdit =
        canManage ||
        (role === 'member' && task.assigned_to === userId);

    const assignee = members.find(
        member => member.user_id === task.assigned_to
    );

    return (
        <article className="task-card">

            <h3>{task.title}</h3>

            <p>
                {task.description || 'No description'}
            </p>

            <div className="task-field">

                <label>Status</label>

                <select
                    aria-label={`Status of ${task.title}`}
                    value={task.status}
                    disabled={!canEdit || saving}
                    onChange={e =>
                        onStatusChange(task.id, e.target.value)
                    }
                >
                    <option value="todo">To do</option>

                    <option value="in_progress">
                        In progress
                    </option>

                    <option value="completed">
                        Completed
                    </option>
                </select>

            </div>

            <div className="task-field">

                <label>Assigned to</label>

                {canManage ? (

                    <select
                        aria-label={`Assignee of ${task.title}`}
                        value={task.assigned_to || ''}
                        disabled={saving}
                        onChange={e =>
                            onAssign(
                                task.id,
                                e.target.value || null
                            )
                        }
                    >
                        <option value="">Unassigned</option>

                        {members.map(member => (
                            <option
                                key={member.user_id}
                                value={member.user_id}
                            >
                                {member.email}
                            </option>
                        ))}
                    </select>

                ) : (

                    <span>
                        {assignee?.email || 'Unassigned'}
                    </span>

                )}

            </div>

            <div className="task-actions">

                {canEdit && (
                    <button
                        disabled={saving}
                        onClick={() => onEdit(task)}
                    >
                        Edit
                    </button>
                )}

                {canManage && (
                    <button
                        className="delete-btn"
                        disabled={saving}
                        onClick={() => onDelete(task)}
                    >
                        Delete
                    </button>
                )}

            </div>

        </article>
    );
}

export default TaskCard;