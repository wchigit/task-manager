import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import type { Project, User } from '../types';

const initialForm = {
  name: '',
  description: '',
  ownerId: ''
};

export function ProjectList() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadData() {
    try {
      setLoading(true);
      const [projectsData, usersData] = await Promise.all([api.getProjects(), api.getUsers()]);
      setProjects(projectsData);
      setUsers(usersData);
      setError('');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load projects');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await api.createProject({
        name: form.name,
        description: form.description,
        ownerId: Number(form.ownerId)
      });
      setForm(initialForm);
      await loadData();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to create project');
    }
  }

  return (
    <div className="grid-layout">
      <section className="panel">
        <h2>Projects</h2>
        {loading ? <p>Loading projects...</p> : null}
        {error ? <p className="error-message">{error}</p> : null}
        <div className="card-list">
          {projects.map((project) => (
            <article key={project.id} className="card">
              <div className="card-meta">
                <span>{project.owner?.name ?? 'Unknown owner'}</span>
                <span>{project.tasks?.length ?? 0} tasks</span>
              </div>
              <h3>{project.name}</h3>
              <p>{project.description}</p>
              <Link className="button-link" to={`/projects/${project.id}`}>
                View project
              </Link>
            </article>
          ))}
          {!loading && projects.length === 0 ? <p>No projects yet.</p> : null}
        </div>
      </section>

      <section className="panel">
        <h2>Create project</h2>
        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            Name
            <input
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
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
            Owner
            <select
              value={form.ownerId}
              onChange={(event) => setForm((current) => ({ ...current, ownerId: event.target.value }))}
              required
            >
              <option value="">Select owner</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </label>
          <button type="submit">Create project</button>
        </form>
      </section>
    </div>
  );
}
