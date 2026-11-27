# Task Tracker UI

A React + Vite front end for my Task Tracker REST API: register, sign in with JWT, and manage tasks.

[![CI](https://github.com/dialarblack237/task-tracker-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/dialarblack237/task-tracker-ui/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

## Features

- Register and sign in (JWT), session kept across reloads, automatic sign-out on an expired token
- Create, list, complete/reopen (TODO/DONE) and delete tasks, with optional due dates and overdue highlighting
- Filter by status
- Client-side form validation and readable server/network error messages
- Configurable API base URL

## Tech Stack

React 19, Vite, Vitest, Testing Library, ESLint (flat config, react-hooks rules), GitHub Actions.

## Project Structure

```
src/
  api.js              API client (fetch, JWT, error mapping)
  App.jsx             state and wiring
  components/         AuthForm, TaskForm, TaskList, TaskItem
  test/               Vitest suites (fetch mocked)
docs/architecture.md  design notes
.github/workflows/    CI
```

## Quick Start

```bash
git clone https://github.com/dialarblack237/task-tracker-ui.git
cd task-tracker-ui
npm ci
cp .env.example .env     # optional, defaults to the hosted API
npm run dev              # http://localhost:5173
```

Production build: `npm run build` (output in `dist/`, preview with `npm run preview`).

## Configuration

| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | `https://task-tracker-j9q5.onrender.com` | Base URL of the Task Tracker API (no trailing slash). Read at build time. |

## Running tests

```bash
npm test        # 18 tests, fetch is mocked, the real API is never called
npm run lint
npm run build
```

## Roadmap

- Edit task title/description/due date inline
- Pagination and sorting if the API exposes them
- Move the token to an httpOnly cookie (needs API support)
- Deploy the static build (GitHub Pages / Netlify) and add CORS notes

## Notes

The API field names (`email`, `password`, `token`, `title`, `description`, `status`, `dueDate`) are assumed from the described contract and have not been checked against the live service; adjust them in `src/api.js` if they differ.

## Author

Alvares Arcel DIFFOUO - [github.com/dialarblack237](https://github.com/dialarblack237)

Licensed under the MIT License.
