import { Request, Router } from 'express';
import { prisma } from '../lib/prisma';

type CommentRouteParams = {
  id: string;
  commentId?: string;
};

export const commentsRouter = Router({ mergeParams: true });

commentsRouter.get('/', async (req: Request<CommentRouteParams>, res, next) => {
  try {
    const taskId = Number(req.params.id);
    const comments = await prisma.taskComment.findMany({
      where: { taskId },
      include: {
        author: true
      },
      orderBy: { createdAt: 'asc' }
    });

    res.json(comments);
  } catch (error) {
    next(error);
  }
});

commentsRouter.post('/', async (req: Request<CommentRouteParams>, res, next) => {
  try {
    const taskId = Number(req.params.id);
    const { content, authorId } = req.body;

    if (!content || !authorId) {
      return res.status(400).json({ message: 'content and authorId are required' });
    }

    const comment = await prisma.taskComment.create({
      data: {
        content,
        taskId,
        authorId: Number(authorId)
      },
      include: {
        author: true
      }
    });

    res.status(201).json(comment);
  } catch (error) {
    next(error);
  }
});

commentsRouter.put('/:commentId', async (req: Request<CommentRouteParams>, res, next) => {
  try {
    const taskId = Number(req.params.id);
    const commentId = Number(req.params.commentId);
    const existingComment = await prisma.taskComment.findFirst({
      where: { id: commentId, taskId }
    });

    if (!existingComment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    const { content, authorId } = req.body;
    const comment = await prisma.taskComment.update({
      where: { id: commentId },
      data: {
        content: content ?? existingComment.content,
        authorId: authorId ? Number(authorId) : existingComment.authorId
      },
      include: {
        author: true
      }
    });

    res.json(comment);
  } catch (error) {
    next(error);
  }
});

commentsRouter.delete('/:commentId', async (req: Request<CommentRouteParams>, res, next) => {
  try {
    const taskId = Number(req.params.id);
    const commentId = Number(req.params.commentId);
    const existingComment = await prisma.taskComment.findFirst({
      where: { id: commentId, taskId }
    });

    if (!existingComment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    await prisma.taskComment.delete({ where: { id: commentId } });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
