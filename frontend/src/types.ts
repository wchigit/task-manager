export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface User {
  id: number;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: string;
}

export interface TaskComment {
  id: number;
  content: string;
  taskId: number;
  authorId: number;
  createdAt: string;
  author?: User;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: number;
  assigneeId: number;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  assignee?: User;
  comments?: TaskComment[];
}

export interface Project {
  id: number;
  name: string;
  description: string;
  ownerId: number;
  createdAt: string;
  owner?: User;
  tasks?: Task[];
}
