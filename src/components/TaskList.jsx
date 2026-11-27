import { useState } from 'react';
import TaskItem from './TaskItem.jsx';

const FILTERS = ['ALL', 'TODO', 'DONE'];

export default function TaskList({ tasks, onToggle, onDelete }) {
  const [filter, setFilter] = useState('ALL');
  const shown = filter === 'ALL' ? tasks : tasks.filter((t) => t.status === filter);

  return (
    <section className="card" aria-labelledby="tasks-h">
      <div className="row">
        <h2 id="tasks-h">Your tasks ({tasks.length})</h2>
        <div role="group" aria-label="Filter tasks" className="filters">
          {FILTERS.map((f) => (
            <button key={f} className={`chip${filter === f ? ' on' : ''}`} aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
      </div>
      {shown.length === 0 ? (
        <p className="empty">No tasks to show.</p>
      ) : (
        <ul className="tasks">
          {shown.map((t) => (
            <TaskItem key={t.id} task={t} onToggle={onToggle} onDelete={onDelete} />
          ))}
        </ul>
      )}
    </section>
  );
}
