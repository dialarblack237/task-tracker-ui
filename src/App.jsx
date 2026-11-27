import { useCallback, useEffect, useState } from 'react';
import * as api from './api.js';
import AuthForm from './components/AuthForm.jsx';
import TaskForm from './components/TaskForm.jsx';
import TaskList from './components/TaskList.jsx';

export default function App() {
  const [token, setToken] = useState(() => api.tokenStore.get());
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(() => Boolean(api.tokenStore.get()));
  const [error, setError] = useState('');

  const logout = useCallback(() => {
    api.tokenStore.clear();
    setToken(null);
    setTasks([]);
  }, []);

  const guard = useCallback(
    (err) => {
      if (err.status === 401) {
        logout();
        return;
      }
      setError(err.message);
    },
    [logout],
  );

  useEffect(() => {
    if (!token) return undefined;
    let cancelled = false;
    api
      .listTasks()
      .then((list) => !cancelled && setTasks(list))
      .catch((err) => !cancelled && guard(err))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [token, guard]);

  async function handleLogin(email, password) {
    const t = await api.login(email, password);
    api.tokenStore.set(t);
    setError('');
    setLoading(true);
    setToken(t);
  }

  async function handleRegister(email, password) {
    await api.register(email, password);
    await handleLogin(email, password);
  }

  async function handleCreate(task) {
    try {
      const created = await api.createTask(task);
      setTasks((prev) => [created, ...prev]);
    } catch (err) {
      if (err.status === 401) guard(err);
      throw err;
    }
  }

  async function handleToggle(task) {
    const next = { ...task, status: task.status === 'DONE' ? 'TODO' : 'DONE' };
    try {
      const saved = await api.updateTask(task.id, next);
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...next, ...(saved || {}) } : t)));
    } catch (err) {
      guard(err);
    }
  }

  async function handleDelete(task) {
    try {
      await api.deleteTask(task.id);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
    } catch (err) {
      guard(err);
    }
  }

  return (
    <>
      <header className="top">
        <h1>Task Tracker</h1>
        {token && (
          <button className="btn ghost" onClick={logout}>
            Sign out
          </button>
        )}
      </header>
      <main>
        {!token ? (
          <AuthForm onLogin={handleLogin} onRegister={handleRegister} />
        ) : (
          <div className="grid">
            <TaskForm onCreate={handleCreate} />
            <div>
              <p className="error" role="alert">{error}</p>
              {loading ? <p role="status">Loading tasks…</p> : <TaskList tasks={tasks} onToggle={handleToggle} onDelete={handleDelete} />}
            </div>
          </div>
        )}
      </main>
      <footer>
        Front end for the <a href="https://github.com/dialarblack237/task-tracker">Task Tracker API</a>
      </footer>
    </>
  );
}
