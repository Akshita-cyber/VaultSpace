import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

function Projects({ workspaceId, role, onProjectsChanged, onOpenProject }) {

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [editingProject, setEditingProject] = useState(null);

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');

    const canManage = role === 'owner' || role === 'admin';

    const colors = ['sage', 'lavender', 'beige', 'blue'];

    async function fetchProjects() {

        setLoading(true);
        setError('');

        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .eq('workspace_id', workspaceId)
            .order('created_at', { ascending: false });

        if (error) {
            setError(error.message);
        } else {
            setProjects(data);
        }

        setLoading(false);
    }

    useEffect(() => {
        fetchProjects();
    }, [workspaceId]);

    function openCreateModal() {

        setEditingProject(null);
        setName('');
        setDescription('');
        setError('');
        setShowModal(true);
    }

    function openEditModal(project) {

        setEditingProject(project);
        setName(project.name);
        setDescription(project.description || '');
        setError('');
        setShowModal(true);
    }

    async function saveProject(e) {

        e.preventDefault();

        if (!name.trim() || saving) return;

        setSaving(true);
        setError('');

        try {

            let result;

            if (editingProject) {

                result = await supabase
                    .from('projects')
                    .update({
                        name: name.trim(),
                        description: description.trim()
                    })
                    .eq('id', editingProject.id)
                    .eq('workspace_id', workspaceId)
                    .select('id')
                    .single();

            } else {

                result = await supabase
                    .from('projects')
                    .insert({
                        name: name.trim(),
                        description: description.trim(),
                        workspace_id: workspaceId
                    })
                    .select('id')
                    .single();
            }

            if (result.error) throw result.error;

            setShowModal(false);

            await fetchProjects();
            onProjectsChanged?.();

        } catch (err) {

            setError(err.message);

        } finally {

            setSaving(false);
        }
    }

    async function deleteProject(project) {

        const confirmed = window.confirm(
            `Delete "${project.name}"? All its tasks will also be deleted.`
        );

        if (!confirmed || saving) return;

        setSaving(true);
        setError('');

        try {

            const { error } = await supabase
                .from('projects')
                .delete()
                .eq('id', project.id)
                .eq('workspace_id', workspaceId)
                .select('id')
                .single();

            if (error) throw error;

            await fetchProjects();
            onProjectsChanged?.();

        } catch (err) {

            setError(err.message);

        } finally {

            setSaving(false);
        }
    }

    return (
        <section className="projects-section">

            <div className="section-header">

                <h2>Your projects</h2>

                {canManage && (
                    <button
                        className="primary-btn"
                        onClick={openCreateModal}
                        disabled={saving}
                    >
                        + New project
                    </button>
                )}

            </div>

            {error && !showModal && (
                <p className="dashboard-error">{error}</p>
            )}

            {loading ? (

                <p>Loading projects...</p>

            ) : projects.length === 0 ? (

                <div className="empty-state">

                    <h3>No projects yet</h3>

                    <p>
                        {canManage
                            ? 'Create your first project to get started.'
                            : 'Projects will appear here once they are created.'}
                    </p>

                    {canManage && (
                        <button
                            className="primary-btn"
                            onClick={openCreateModal}
                            disabled={saving}
                        >
                            + Create project
                        </button>
                    )}

                </div>

            ) : (

                <div className="project-grid">

                    {projects.map((project, index) => (

                        <article
                            key={project.id}
                            className={`project-card ${
                                colors[index % colors.length]
                            }`}
                        >

                            <div className="project-card-top">

                                <div className="project-icon">
                                    ▣
                                </div>

                                {canManage && (
                                    <div className="project-actions">

                                        <button
                                            disabled={saving}
                                            onClick={() =>
                                                openEditModal(project)
                                            }
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="delete-btn"
                                            disabled={saving}
                                            onClick={() =>
                                                deleteProject(project)
                                            }
                                        >
                                            Delete
                                        </button>

                                    </div>
                                )}

                            </div>

                            <h3>{project.name}</h3>

                            <p>
                                {project.description ||
                                    'No description added.'}
                            </p>

                            <div className="project-card-footer">
                                <span>
                                    Created {new Date(
                                        project.created_at
                                    ).toLocaleDateString()}
                                </span>

                                <button
                                    className="open-project-btn"
                                    onClick={() => onOpenProject(project)}
                                >
                                    Open project →
                                </button>
                            </div>

                        </article>

                    ))}

                </div>

            )}

            {showModal && (

                <div className="modal-overlay">

                    <form
                        className="modal-card"
                        onSubmit={saveProject}
                    >

                        <h2>
                            {editingProject
                                ? 'Edit project'
                                : 'Create project'}
                        </h2>

                        <label htmlFor="project-name">
                            Project name
                        </label>

                        <input
                            id="project-name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="e.g. Brand Strategy"
                            required
                            autoFocus
                        />

                        <label htmlFor="project-description">
                            Description
                        </label>

                        <textarea
                            id="project-description"
                            value={description}
                            onChange={e =>
                                setDescription(e.target.value)
                            }
                            placeholder="What is this project about?"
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
                                    : editingProject
                                        ? 'Save changes'
                                        : 'Create project'}
                            </button>

                        </div>

                    </form>

                </div>

            )}

        </section>
    );
}

export default Projects;