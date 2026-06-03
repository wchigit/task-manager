import { FormEvent, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import type { Task, User } from '../types';

export function TaskDetail() {
  const { taskId } = useParams<{ taskId: string }>();
  const [task, setTask] = useState<Task | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [content, setContent] = useState('');
  const [authorId, setAuthorId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadData() {
    if (!taskId) {
      return;
    }

    try {
      setLoading(true);
      const [taskData, usersData] = await Promise.all([api.getTask(taskId), api.getUsers()]);
      setTask(taskData);
      setUsers(usersData);
      setError('');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load task');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, [taskId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!taskId) {
      return;
    }

    try {
      await api.createComment(taskId, {
        content,
        authorId: Number(authorId)
      });
      setContent('');
      setAuthorId('');
      await loadData();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to add comment');
    }
  }

  if (loading) {
    return <p>Loading task...</p>;
  }

  if (error) {
    return <p className="error-message">{error}</p>;
  }

  if (!task) {
    return <p>Task not found.</p>;
  }

  return (
    <div className="grid-layout">
      <section className="panel">
        <Link className="text-link" to={`/projects/${task.projectId}`}>
          ← Back to project
        </Link>
        <h2>{task.title}</h2>
        <p>{task.description}</p>
        <div className="detail-grid">
          <div>
            <span className="subtle">Status</span>
            <strong>{task.status.replace('_', ' ')}</strong>
          </div>
          <div>
            <span className="subtle">Priority</span>
            <strong>{task.priority}</strong>
          </div>
          <div>
            <span className="subtle">Assignee</span>
            <strong>{task.assignee?.name ?? 'Unknown'}</strong>
          </div>
          <div>
            <span className="subtle">Due date</span>
            <strong>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'Not set'}</strong>
          </div>
        </div>

        <h3>Comments</h3>
        <div className="comment-list">
          {task.comments?.map((comment) => (
            <article key={comment.id} className="comment-card">
              <div className="card-meta">
                <strong>{comment.author?.name ?? 'Unknown author'}</strong>
                <span>{new Date(comment.createdAt).toLocaleString()}</span>
              </div>
              <p>{comment.content}</p>
            </article>
          ))}
          {task.comments?.length === 0 ? <p>No comments yet.</p> : null}
        </div>
      </section>

      <section className="panel">
        <h2>Add comment</h2>
        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            Author
            <select value={authorId} onChange={(event) => setAuthorId(event.target.value)} required>
              <option value="">Select author</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Comment
            <textarea value={content} onChange={(event) => setContent(event.target.value)} required />
          </label>
          <button type="submit">Add comment</button>
        </form>
      </section>
    </div>
  );
}
