import { Router } from 'express';
import { prisma } from '../lib/prisma';

export const projectsRouter = Router();

projectsRouter.get('/', async (_req, res, next) => {
  try {
    const projects = await prisma.project.findMany({
      include: {
        owner: true,
        tasks: {
          include: {
            assignee: true
          },
          orderBy: { createdAt: 'desc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(projects);
  } catch (error) {
    next(error);
  }
});

projectsRouter.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        owner: true,
        tasks: {
          include: {
            assignee: true,
            comments: {
              include: {
                author: true
              }
            }
          },
          orderBy: { updatedAt: 'desc' }
        }
      }
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json(project);
  } catch (error) {
    next(error);
  }
});

projectsRouter.post('/', async (req, res, next) => {
  try {
    const { name, description, ownerId } = req.body;

    if (!name || !description || !ownerId) {
      return res.status(400).json({ message: 'name, description, and ownerId are required' });
    }

    const project = await prisma.project.create({
      data: {
        name,
        description,
        ownerId: Number(ownerId)
      },
      include: {
        owner: true,
        tasks: true
      }
    });

    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
});

projectsRouter.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existingProject = await prisma.project.findUnique({ where: { id } });

    if (!existingProject) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const { name, description, ownerId } = req.body;
    const project = await prisma.project.update({
      where: { id },
      data: {
        name: name ?? existingProject.name,
        description: description ?? existingProject.description,
        ownerId: ownerId ? Number(ownerId) : existingProject.ownerId
      },
      include: {
        owner: true,
        tasks: true
      }
    });

    res.json(project);
  } catch (error) {
    next(error);
  }
});

projectsRouter.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existingProject = await prisma.project.findUnique({ where: { id } });

    if (!existingProject) {
      return res.status(404).json({ message: 'Project not found' });
    }

    await prisma.project.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
