import { TaskPriority, TaskStatus } from '@prisma/client';
import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { commentsRouter } from './comments';

export const tasksRouter = Router();

tasksRouter.use('/:id/comments', commentsRouter);

tasksRouter.get('/', async (req, res, next) => {
  try {
    const projectId = req.query.projectId ? Number(req.query.projectId) : undefined;
    const tasks = await prisma.task.findMany({
      where: projectId ? { projectId } : undefined,
      include: {
        project: true,
        assignee: true,
        comments: {
          include: {
            author: true
          },
          orderBy: { createdAt: 'asc' }
        }
      },
      orderBy: { updatedAt: 'desc' }
    });

    res.json(tasks);
  } catch (error) {
    next(error);
  }
});

tasksRouter.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        project: true,
        assignee: true,
        comments: {
          include: {
            author: true
          },
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    next(error);
  }
});

tasksRouter.post('/', async (req, res, next) => {
  try {
    const { title, description, status, priority, projectId, assigneeId, dueDate } = req.body;

    if (!title || !description || !projectId || !assigneeId) {
      return res.status(400).json({ message: 'title, description, projectId, and assigneeId are required' });
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        status: status && Object.values(TaskStatus).includes(status) ? status : TaskStatus.TODO,
        priority: priority && Object.values(TaskPriority).includes(priority) ? priority : TaskPriority.MEDIUM,
        projectId: Number(projectId),
        assigneeId: Number(assigneeId),
        dueDate: dueDate ? new Date(dueDate) : null
      },
      include: {
        project: true,
        assignee: true,
        comments: true
      }
    });

    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
});

tasksRouter.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existingTask = await prisma.task.findUnique({ where: { id } });

    if (!existingTask) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const { title, description, status, priority, projectId, assigneeId, dueDate } = req.body;
    const task = await prisma.task.update({
      where: { id },
      data: {
        title: title ?? existingTask.title,
        description: description ?? existingTask.description,
        status: status && Object.values(TaskStatus).includes(status) ? status : existingTask.status,
        priority: priority && Object.values(TaskPriority).includes(priority) ? priority : existingTask.priority,
        projectId: projectId ? Number(projectId) : existingTask.projectId,
        assigneeId: assigneeId ? Number(assigneeId) : existingTask.assigneeId,
        dueDate: dueDate === null ? null : dueDate ? new Date(dueDate) : existingTask.dueDate
      },
      include: {
        project: true,
        assignee: true,
        comments: {
          include: {
            author: true
          }
        }
      }
    });

    res.json(task);
  } catch (error) {
    next(error);
  }
});

tasksRouter.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existingTask = await prisma.task.findUnique({ where: { id } });

    if (!existingTask) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await prisma.task.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
