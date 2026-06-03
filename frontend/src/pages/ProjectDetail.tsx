import { FormEvent, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import type { Project, TaskPriority, TaskStatus, User } from '../types';

const taskStatuses: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];
const taskPriorities: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH'];

const initialForm = {
  title: '',
  description: '',
  status: 'TODO' as TaskStatus,
  priority: 'MEDIUM' as TaskPriority,
  assigneeId: '',
  dueDate: ''
};

export function ProjectDetail() {
  const { projectId } = useParams<{ projectId: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadData() {
    if (!projectId) {
      return;
    }

    try {
      setLoading(true);
      const [projectData, usersData] = await Promise.all([api.getProject(projectId), api.getUsers()]);
      setProject(projectData);
      setUsers(usersData);
      setError('');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load project');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, [projectId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!projectId) {
      return;
    }

    try {
      await api.createTask({
        title: form.title,
        description: form.description,
        status: form.status,
        priority: form.priority,
        projectId: Number(projectId),
        assigneeId: Number(form.assigneeId),
        dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null
      });
      setForm(initialForm);
      await loadData();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to create task');
    }
  }

  if (loading) {
    return <p>Loading project...</p>;
  }

  if (error) {
    return <p className="error-message">{error}</p>;
  }

  if (!project) {
    return <p>Project not found.</p>;
  }

  return (
    <div className="grid-layout">
      <section className="panel">
        <Link className="text-link" to="/">
          ← Back to projects
        </Link>
        <h2>{project.name}</h2>
        <p>{project.description}</p>
        <p className="subtle">Owner: {project.owner?.name ?? 'Unknown owner'}</p>

        <div className="card-list compact-list">
          {project.tasks?.map((task) => (
            <article key={task.id} className="card">
              <div className="card-meta">
                <span>{task.status.replace('_', ' ')}</span>
                <span>{task.priority}</span>
              </div>
              <h3>{task.title}</h3>
              <p>{task.description}</p>
              <p className="subtle">Assignee: {task.assignee?.name ?? 'Unassigned'}</p>
              <Link className="button-link" to={`/tasks/${task.id}`}>
                View task
              </Link>
            </article>
          ))}
          {project.tasks?.length === 0 ? <p>No tasks yet.</p> : null}
        </div>
      </section>

      <section className="panel">
        <h2>Create task</h2>
        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            Title
            <input
              value={form.title}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              required
            />
          </label>
          <label>
            Description
            <textarea
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
              required
            />
          </label>
          <label>
            Status
            <select
              value={form.status}
              onChange={(event) =>
                setForm((current) => ({ ...current, status: event.target.value as TaskStatus }))
              }
            >
              {taskStatuses.map((status) => (
                <option key={status} value={status}>
                  {status.replace('_', ' ')}
                </option>
              ))}
            </select>
          </label>
          <label>
            Priority
            <select
              value={form.priority}
              onChange={(event) =>
                setForm((current) => ({ ...current, priority: event.target.value as TaskPriority }))
              }
            >
              {taskPriorities.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </label>
          <label>
            Assignee
            <select
              value={form.assigneeId}
              onChange={(event) => setForm((current) => ({ ...current, assigneeId: event.target.value }))}
              required
            >
              <option value="">Select assignee</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Due date
            <input
              type="date"
              value={form.dueDate}
              onChange={(event) => setForm((current) => ({ ...current, dueDate: event.target.value }))}
            />
          </label>
          <button type="submit">Create task</button>
        </form>
      </section>
    </div>
  );
}
