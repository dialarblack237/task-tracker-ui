# Architecture

A single-page React app (Vite) that talks to the Task Tracker REST API over `fetch`. There is no router and no state library: state lives in `App.jsx`.

```
main.jsx -> App.jsx --+-- AuthForm   (login / register, client-side validation)
                      +-- TaskForm   (create task)
                      +-- TaskList -- TaskItem (toggle TODO/DONE, delete)
                 api.js  <-- the only module that touches the network
```

- **api.js** builds requests, attaches `Authorization: Bearer <jwt>`, and converts failures into `ApiError(message, status)`. The base URL comes from `VITE_API_URL` at build time. It accepts the token as `token`, `accessToken` or `jwt`, and a task list as a plain array or a `{ content: [] }` page. These field names are assumptions about the API contract and are isolated in this file.
- **Auth**: the JWT is kept in `localStorage` (key `tt.token`). Any 401 response clears it and returns the user to the sign-in form. localStorage is readable by injected scripts; a hardened deployment would prefer httpOnly cookies, which needs API support.
- **Tests**: Vitest + Testing Library in jsdom, with `fetch` stubbed. No test contacts the real API.
- **Hosting note**: the default API runs on a free Render instance that may take a while to wake up on the first request.
