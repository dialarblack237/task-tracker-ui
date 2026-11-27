const isOverdue = (task) =>
  task.status !== 'DONE' && task.dueDate && task.dueDate < new Date().toISOString().slice(0, 10);

export default function TaskItem({ task, onToggle, onDelete }) {
  const done = task.status === 'DONE';
  return (
    <li className={`task${done ? ' done' : ''}`}>
      <input
        type="checkbox"
        checked={done}
        onChange={() => onToggle(task)}
        aria-label={`Mark "${task.title}" as ${done ? 'to do' : 'done'}`}
      />
      <div className="body">
        <strong>{task.title}</strong>
        {task.description && <p>{task.description}</p>}
        {task.dueDate && (
          <small className={isOverdue(task) ? 'overdue' : ''}>
            Due {task.dueDate}
            {isOverdue(task) ? ' (overdue)' : ''}
          </small>
        )}
      </div>
      <span className={`badge ${done ? 'ok' : ''}`}>{done ? 'DONE' : 'TODO'}</span>
      <button className="btn danger" onClick={() => onDelete(task)} aria-label={`Delete "${task.title}"`}>
        Delete
      </button>
    </li>
  );
}
