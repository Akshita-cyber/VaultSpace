import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import TaskCard from './TaskCard';

const columns = [
    { id: 'todo', name: 'To do', color: 'beige' },
    { id: 'in_progress', name: 'In progress', color: 'lavender' },
    { id: 'completed', name: 'Completed', color: 'sage' }
];

function ProjectView({
    project,
    workspace,
    role,
    onBack,
    onTasksChanged
}) {

    const [tasks, setTasks] = useState([]);
    const [members, setMembers] = useState([]);
    const [userId, setUserId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [editingTask, setEditingTask] = useState(null);

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    async function fetchTasks() {

        const { data, error } = await supabase
            .from('tasks')
            .select('*')
            .eq('project_id', project.id)
            .order('created_at', { ascending: false });

        if (error) throw error;

        setTasks(data || []);
    }

    useEffect(() => {

        let cancelled = false;

        async function initialize() {

            setLoading(true);
            setError('');

            try {

                const [authResult, tasksResult, membersResult] =
                    await Promise.all([

                        supabase.auth.getUser(),

                        supabase
                            .from('tasks')
                            .select('*')
                            .eq('project_id', project.id)
                            .order('created_at', {
                                ascending: false
                            }),

                        supabase.rpc('get_workspace_members', {
                            target_workspace_id: workspace.id
                        })

                    ]);

                for (const result of [
                    authResult,
                    tasksResult,
                    membersResult
                ]) {
                    if (result.error) throw result.error;
                }

                if (cancelled) return;

                setUserId(authResult.data.user.id);
                setTasks(tasksResult.data || []);
                setMembers(membersResult.data || []);

            } catch (err) {

                if (!cancelled) {
                    setError(err.message);
                }

            } finally {

                if (!cancelled) {
                    setLoading(false);
                }

            }
        }

        initialize();

        return () => {
            cancelled = true;
        };

    }, [project.id, workspace.id]);

    async function runMutation(operation, afterSuccess) {

        if (saving) return;

        setSaving(true);
        setError('');

        try {

            const result = await operation();

            if (result.error) throw result.error;

            afterSuccess?.();

            onTasksChanged?.();

            await fetchTasks();

        } catch (err) {

            setError(err.message);

        } finally {

            setSaving(false);

        }
    }

    function openCreateModal() {

        setEditingTask(null);
        setTitle('');
        setDescription('');
        setError('');
        setShowModal(true);
    }

    function openEditModal(task) {

        setEditingTask(task);
        setTitle(task.title);
        setDescription(task.description || '');
        setError('');
        setShowModal(true);
    }

    async function saveTask(e) {

        e.preventDefault();

        if (!title.trim() || !userId || saving) return;

        await runMutation(

            () => {

                if (editingTask) {

                    return supabase
                        .from('tasks')
                        .update({
                            title: title.trim(),
                            description: description.trim()
                        })
                        .eq('id', editingTask.id)
                        .eq('project_id', project.id)
                        .select('id')
                        .single();

                }

                return supabase
                    .from('tasks')
                    .insert({
                        title: title.trim(),
                        description: description.trim(),
                        project_id: project.id,
                        created_by: userId,
                        status: 'todo'
                    })
                    .select('id')
                    .single();

            },

            () => setShowModal(false)

        );
    }

    async function updateStatus(taskId, status) {

        await runMutation(() =>
            supabase
                .from('tasks')
                .update({ status })
                .eq('id', taskId)
                .eq('project_id', project.id)
                .select('id')
                .single()
        );
    }

    async function assignTask(taskId, targetUserId) {

        await runMutation(() =>
            supabase.rpc('assign_task', {
                target_task_id: taskId,
                target_user_id: targetUserId
            })
        );
    }

    async function deleteTask(task) {

        if (!window.confirm(`Delete "${task.title}"?`)) {
            return;
        }

        await runMutation(() =>
            supabase
                .from('tasks')
                .delete()
                .eq('id', task.id)
                .eq('project_id', project.id)
                .select('id')
                .single()
        );
    }

    return (
        <div className="project-view">

            <button
                className="back-btn"
                onClick={onBack}
                disabled={saving}
            >
                ← Back to workspace
            </button>

            <header className="workspace-header">

                <div>
                    <h1>{project.name}</h1>

                    <p>
                        {project.description ||
                            'Manage your project tasks.'}
                    </p>
                </div>

                {role && userId && !loading && (
                    <button
                        className="primary-btn"
                        onClick={openCreateModal}
                        disabled={saving}
                    >
                        + New task
                    </button>
                )}

            </header>

            {error && !showModal && (
                <p className="dashboard-error">
                    {error}
                </p>
            )}

            {loading ? (

                <p>Loading tasks...</p>

            ) : (

                <div className="kanban-board">

                    {columns.map(column => {

                        const columnTasks = tasks.filter(
                            task => task.status === column.id
                        );

                        return (

                            <section
                                key={column.id}
                                className={`kanban-column ${column.color}`}
                            >

                                <div className="kanban-header">

                                    <h3>{column.name}</h3>

                                    <span>
                                        {columnTasks.length}
                                    </span>

                                </div>

                                {columnTasks.length === 0 && (
                                    <p className="empty-column">
                                        No tasks
                                    </p>
                                )}

                                {columnTasks.map(task => (

                                    <TaskCard
                                        key={task.id}
                                        task={task}
                                        members={members}
                                        role={role}
                                        userId={userId}
                                        saving={saving}
                                        onStatusChange={updateStatus}
                                        onAssign={assignTask}
                                        onEdit={openEditModal}
                                        onDelete={deleteTask}
                                    />

                                ))}

                            </section>

                        );

                    })}

                </div>

            )}

            {showModal && (

                <div className="modal-overlay">

                    <form
                        className="modal-card"
                        onSubmit={saveTask}
                    >

                        <h2>
                            {editingTask
                                ? 'Edit task'
                                : 'Create task'}
                        </h2>

                        <label htmlFor="task-title">
                            Task title
                        </label>

                        <input
                            id="task-title"
                            value={title}
                            onChange={e =>
                                setTitle(e.target.value)
                            }
                            placeholder="e.g. Prepare project brief"
                            required
                            autoFocus
                        />

                        <label htmlFor="task-description">
                            Description
                        </label>

                        <textarea
                            id="task-description"
                            value={description}
                            onChange={e =>
                                setDescription(e.target.value)
                            }
                            rows={4}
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
                                    ? 'Saving...'
                                    : 'Save task'}
                            </button>

                        </div>

                    </form>

                </div>

            )}

        </div>
    );
}

export default ProjectView;