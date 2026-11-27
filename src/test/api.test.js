import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as api from '../api.js';

const json = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn());
});

describe('api client', () => {
  it('logs in and returns the token (accepts token/accessToken/jwt)', async () => {
    fetch.mockResolvedValueOnce(json(200, { accessToken: 'abc' }));
    await expect(api.login('a@b.co', 'secret1')).resolves.toBe('abc');
    const [url, opts] = fetch.mock.calls[0];
    expect(url).toMatch(/\/api\/v1\/auth\/login$/);
    expect(opts.method).toBe('POST');
    expect(JSON.parse(opts.body)).toEqual({ email: 'a@b.co', password: 'secret1' });
    expect(opts.headers.Authorization).toBeUndefined();
  });

  it('throws when login returns no token', async () => {
    fetch.mockResolvedValueOnce(json(200, {}));
    await expect(api.login('a@b.co', 'secret1')).rejects.toThrow(/token/i);
  });

  it('sends the bearer token on task requests', async () => {
    api.tokenStore.set('tok123');
    fetch.mockResolvedValueOnce(json(200, []));
    await api.listTasks();
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer tok123');
  });

  it('accepts a paged response for the task list', async () => {
    fetch.mockResolvedValueOnce(json(200, { content: [{ id: 1, title: 'x' }] }));
    await expect(api.listTasks()).resolves.toEqual([{ id: 1, title: 'x' }]);
  });

  it('maps HTTP errors to ApiError with the server message', async () => {
    fetch.mockResolvedValueOnce(json(400, { message: 'Email already used' }));
    await expect(api.register('a@b.co', 'secret1')).rejects.toMatchObject({ name: 'ApiError', status: 400, message: 'Email already used' });
  });

  it('gives a friendly message when the network fails', async () => {
    fetch.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(api.listTasks()).rejects.toMatchObject({ status: 0 });
  });

  it('handles 204 on delete', async () => {
    fetch.mockResolvedValueOnce({ ok: true, status: 204 });
    await expect(api.deleteTask(5)).resolves.toBeNull();
    expect(fetch.mock.calls[0][0]).toMatch(/\/api\/v1\/tasks\/5$/);
    expect(fetch.mock.calls[0][1].method).toBe('DELETE');
  });
});
