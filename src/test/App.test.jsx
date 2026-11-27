import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App.jsx';

const json = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
const tasks = [
  { id: 1, title: 'Write report', description: 'Q4', status: 'TODO', dueDate: '2000-01-01' },
  { id: 2, title: 'Buy milk', status: 'DONE', dueDate: null },
];

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn());
});

async function signIn(user) {
  fetch.mockResolvedValueOnce(json(200, { token: 'jwt-1' })); // login
  fetch.mockResolvedValueOnce(json(200, tasks)); // list
  await user.type(screen.getByLabelText('Email'), 'me@example.com');
  await user.type(screen.getByLabelText('Password'), 'secret12');
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
  await screen.findByText('Write report');
}

describe('App', () => {
  it('validates the sign-in form before calling the API', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText('Email'), 'not-an-email');
    await user.type(screen.getByLabelText('Password'), '123456');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/valid email/i);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('signs in, stores the token and shows the tasks', async () => {
    const user = userEvent.setup();
    render(<App />);
    await signIn(user);
    expect(localStorage.getItem('tt.token')).toBe('jwt-1');
    expect(screen.getByText('Your tasks (2)')).toBeInTheDocument();
    expect(screen.getByText(/\(overdue\)/)).toBeInTheDocument();
  });

  it('shows the server error when login fails', async () => {
    const user = userEvent.setup();
    render(<App />);
    fetch.mockResolvedValueOnce(json(401, { message: 'Bad credentials' }));
    await user.type(screen.getByLabelText('Email'), 'me@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret12');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Bad credentials')).toBeInTheDocument();
    expect(localStorage.getItem('tt.token')).toBeNull();
  });

  it('registers then signs in automatically', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /No account yet/ }));
    fetch.mockResolvedValueOnce(json(201, {})); // register
    fetch.mockResolvedValueOnce(json(200, { token: 'jwt-2' })); // login
    fetch.mockResolvedValueOnce(json(200, [])); // list
    await user.type(screen.getByLabelText('Email'), 'new@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret12');
    await user.click(screen.getByRole('button', { name: 'Register' }));
    expect(await screen.findByText('No tasks to show.')).toBeInTheDocument();
    expect(fetch.mock.calls[0][0]).toMatch(/auth\/register$/);
    expect(fetch.mock.calls[1][0]).toMatch(/auth\/login$/);
  });

  it('creates a task and shows it first', async () => {
    const user = userEvent.setup();
    render(<App />);
    await signIn(user);
    fetch.mockResolvedValueOnce(json(201, { id: 3, title: 'Deploy', status: 'TODO', dueDate: '2099-12-31' }));
    await user.type(screen.getByLabelText('Title'), 'Deploy');
    await user.type(screen.getByLabelText(/Due date/), '2099-12-31');
    await user.click(screen.getByRole('button', { name: 'Add task' }));
    await screen.findByText('Deploy');
    const body = JSON.parse(fetch.mock.calls.at(-1)[1].body);
    expect(body).toMatchObject({ title: 'Deploy', status: 'TODO', dueDate: '2099-12-31' });
    expect(screen.getByText('Your tasks (3)')).toBeInTheDocument();
  });

  it('refuses an empty title', async () => {
    const user = userEvent.setup();
    render(<App />);
    await signIn(user);
    const calls = fetch.mock.calls.length;
    await user.click(screen.getByRole('button', { name: 'Add task' }));
    expect(screen.getByText('A title is required.')).toBeInTheDocument();
    expect(fetch.mock.calls.length).toBe(calls);
  });

  it('toggles a task between TODO and DONE with PUT', async () => {
    const user = userEvent.setup();
    render(<App />);
    await signIn(user);
    fetch.mockResolvedValueOnce(json(200, { id: 1, title: 'Write report', status: 'DONE' }));
    await user.click(screen.getByRole('checkbox', { name: /Write report/ }));
    await waitFor(() => expect(screen.getByRole('checkbox', { name: /Write report/ })).toBeChecked());
    const [url, opts] = fetch.mock.calls.at(-1);
    expect(url).toMatch(/tasks\/1$/);
    expect(opts.method).toBe('PUT');
    expect(JSON.parse(opts.body).status).toBe('DONE');
  });

  it('deletes a task', async () => {
    const user = userEvent.setup();
    render(<App />);
    await signIn(user);
    fetch.mockResolvedValueOnce({ ok: true, status: 204 });
    await user.click(screen.getByRole('button', { name: /Delete "Buy milk"/ }));
    await waitFor(() => expect(screen.queryByText('Buy milk')).not.toBeInTheDocument());
  });

  it('filters tasks by status', async () => {
    const user = userEvent.setup();
    render(<App />);
    await signIn(user);
    await user.click(screen.getByRole('button', { name: 'DONE' }));
    const list = screen.getByRole('list');
    expect(within(list).getByText('Buy milk')).toBeInTheDocument();
    expect(within(list).queryByText('Write report')).not.toBeInTheDocument();
  });

  it('signs out when the API answers 401 (expired token)', async () => {
    localStorage.setItem('tt.token', 'old');
    fetch.mockResolvedValueOnce(json(401, { message: 'expired' }));
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(localStorage.getItem('tt.token')).toBeNull();
  });

  it('signs out on demand', async () => {
    const user = userEvent.setup();
    render(<App />);
    await signIn(user);
    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(localStorage.getItem('tt.token')).toBeNull();
  });
});
