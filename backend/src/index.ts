import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { projectsRouter } from './routes/projects';
import { tasksRouter } from './routes/tasks';
import { usersRouter } from './routes/users';

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/users', usersRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/tasks', tasksRouter);

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(error);
  res.status(500).json({ message: 'Internal server error' });
});

app.listen(port, () => {
  console.log(`Backend API listening on http://localhost:${port}`);
});
