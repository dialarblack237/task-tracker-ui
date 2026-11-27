import { useState } from 'react';

export default function TaskForm({ onCreate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!title.trim()) return setError('A title is required.');
    setError('');
    setBusy(true);
    try {
      await onCreate({
        title: title.trim(),
        description: description.trim() || null,
        dueDate: dueDate || null,
        status: 'TODO',
      });
      setTitle('');
      setDescription('');
      setDueDate('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={submit} noValidate aria-label="New task">
      <h2>New task</h2>
      <label htmlFor="title">Title</label>
      <input id="title" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} />
      <label htmlFor="desc">Description (optional)</label>
      <textarea id="desc" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
      <label htmlFor="due">Due date (optional)</label>
      <input id="due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      <p className="error" role="alert">{error}</p>
      <button className="btn primary" type="submit" disabled={busy}>Add task</button>
    </form>
  );
}
