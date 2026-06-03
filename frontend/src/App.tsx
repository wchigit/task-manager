import { Link, Route, Routes } from 'react-router-dom';
import { ProjectDetail } from './pages/ProjectDetail';
import { ProjectList } from './pages/ProjectList';
import { TaskDetail } from './pages/TaskDetail';

export default function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>Task Manager</h1>
          <p>Track projects, tasks, owners, assignees, and comments.</p>
        </div>
        <nav>
          <Link to="/">Projects</Link>
        </nav>
      </header>

      <main className="page-content">
        <Routes>
          <Route path="/" element={<ProjectList />} />
          <Route path="/projects/:projectId" element={<ProjectDetail />} />
          <Route path="/tasks/:taskId" element={<TaskDetail />} />
        </Routes>
      </main>
    </div>
  );
}
