import { Router } from 'express';
import { prisma } from '../lib/prisma';

export const usersRouter = Router();

usersRouter.get('/', async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(users);
  } catch (error) {
    next(error);
  }
});

usersRouter.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        ownedProjects: true,
        assignedTasks: true,
        taskComments: true
      }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
});

usersRouter.post('/', async (req, res, next) => {
  try {
    const { email, name, passwordHash } = req.body;

    if (!email || !name || !passwordHash) {
      return res.status(400).json({ message: 'email, name, and passwordHash are required' });
    }

    const user = await prisma.user.create({
      data: { email, name, passwordHash }
    });

    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
});

usersRouter.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { email, name, passwordHash } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = await prisma.user.update({
      where: { id },
      data: {
        email: email ?? existingUser.email,
        name: name ?? existingUser.name,
        passwordHash: passwordHash ?? existingUser.passwordHash
      }
    });

    res.json(user);
  } catch (error) {
    next(error);
  }
});

usersRouter.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existingUser = await prisma.user.findUnique({ where: { id } });

    if (!existingUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    await prisma.user.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
