import type { Project, Task, TaskComment, User } from '../types';

async function request<T>(input: string, init?: RequestInit): Promise<T> {
  const response = await fetch(input, {
    headers: {
      'Content-Type': 'application/json'
    },
    ...init
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'Request failed');
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const api = {
  getProjects: () => request<Project[]>('/api/projects'),
  getProject: (projectId: string) => request<Project>(`/api/projects/${projectId}`),
  createProject: (payload: { name: string; description: string; ownerId: number }) =>
    request<Project>('/api/projects', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  getTask: (taskId: string) => request<Task>(`/api/tasks/${taskId}`),
  createTask: (payload: {
    title: string;
    description: string;
    status: string;
    priority: string;
    projectId: number;
    assigneeId: number;
    dueDate: string | null;
  }) =>
    request<Task>('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  createComment: (taskId: string, payload: { content: string; authorId: number }) =>
    request<TaskComment>(`/api/tasks/${taskId}/comments`, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  getUsers: () => request<User[]>('/api/users')
};
