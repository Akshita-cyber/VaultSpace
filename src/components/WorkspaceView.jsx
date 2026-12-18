import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import Projects from './Projects';
import ProjectView from './ProjectView';
import Members from './Members';
import WorkspaceSettings from './WorkspaceSettings';

function WorkspaceView({ workspace, onWorkspaceChanged }) {

    const [stats, setStats] = useState({
        projects: 0,
        tasks: 0,
        members: 0
    });

    const [role, setRole] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [refreshKey, setRefreshKey] = useState(0);
    const [selectedProject, setSelectedProject] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {

        let cancelled = false;

        async function fetchOverview() {

            setLoading(true);
            setError('');

            try {

                const { data: { user }, error: authError } =
                    await supabase.auth.getUser();

                if (authError) throw authError;
                if (!user) throw new Error('Not authenticated');

                const [
                    projectsResult,
                    tasksResult,
                    membersResult,
                    roleResult
                ] = await Promise.all([

                    supabase
                        .from('projects')
                        .select('id', {
                            count: 'exact',
                            head: true
                        })
                        .eq('workspace_id', workspace.id),

                    supabase
                        .from('tasks')
                        .select('id, projects!inner(workspace_id)', {
                            count: 'exact',
                            head: true
                        })
                        .eq('projects.workspace_id', workspace.id),

                    supabase.rpc('get_workspace_members', {
                        target_workspace_id: workspace.id
                    }),

                    supabase
                        .from('workspace_members')
                        .select('role')
                        .eq('workspace_id', workspace.id)
                        .eq('user_id', user.id)
                        .single()

                ]);

                for (const result of [
                    projectsResult,
                    tasksResult,
                    membersResult,
                    roleResult
                ]) {
                    if (result.error) throw result.error;
                }

                if (cancelled) return;

                setStats({
                    projects: projectsResult.count ?? 0,
                    tasks: tasksResult.count ?? 0,
                    members: membersResult.data.length
                });

                setRole(roleResult.data.role);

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

        fetchOverview();

        return () => {
            cancelled = true;
        };

    }, [workspace.id, refreshKey]);

if (selectedProject) {
    return (
        <ProjectView
            key={selectedProject.id}
            project={selectedProject}
            workspace={workspace}
            role={role}
            onBack={() => setSelectedProject(null)}
            onTasksChanged={() =>
                setRefreshKey(previous => previous + 1)
            }
        />
    );
}
    return (
        <>
            <header className="workspace-header">
                <div>
                    <h1>{workspace.name}</h1>
                    <p>A space for your team's best work.</p>
                </div>

                {!loading && !error && role && (
                    <span className={`role-badge ${role}`}>
                        {role}
                    </span>
                )}
            </header>

            <div className="workspace-tabs">

    <button
        className={activeTab === 'overview' ? 'active' : ''}
        onClick={() => setActiveTab('overview')}
    >
        Overview
    </button>

    <button
        className={activeTab === 'members' ? 'active' : ''}
        onClick={() => setActiveTab('members')}
    >
        Members
    </button>

    {role === 'owner' && (
    <button
        className={activeTab === 'settings' ? 'active' : ''}
        onClick={() => setActiveTab('settings')}
    >
        Settings
    </button>
)}

</div>

{activeTab === 'overview' ? (
    <>
            {error ? (
                <p className="dashboard-error">{error}</p>
            ) : (
                <div className="overview-grid">

                    <div className="overview-card sage">
                        <p>Projects</p>
                        <h2>{loading ? '—' : stats.projects}</h2>
                    </div>

                    <div className="overview-card lavender">
                        <p>Tasks</p>
                        <h2>{loading ? '—' : stats.tasks}</h2>
                    </div>

                    <div className="overview-card beige">
                        <p>Members</p>
                        <h2>{loading ? '—' : stats.members}</h2>
                    </div>

                </div>
            )}

            <Projects
    key={workspace.id}
    workspaceId={workspace.id}
    role={role}
    onOpenProject={setSelectedProject}
    onProjectsChanged={() =>
        setRefreshKey(previous => previous + 1)
    }
/>
    
         </>
) :activeTab === 'members' ? (
    <Members
        key={workspace.id}
        workspaceId={workspace.id}
        role={role}
        onMembersChanged={() =>
            setRefreshKey(previous => previous + 1)
        }
    />
    ) : (
    <WorkspaceSettings
        key={workspace.id}
        workspace={workspace}
        role={role}
        onWorkspaceChanged={onWorkspaceChanged}
    />
)}  </>
    );
}

export default WorkspaceView;