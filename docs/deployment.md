# Deployment Notes

## Environment

Configure client-safe variables in `.env` (never committed):

```text
VITE_CLERK_PUBLISHABLE_KEY=
VITE_ENABLE_DEV_ROLE_SWITCHER=false
```

Never place secret keys (`CLERK_SECRET_KEY`, LLM provider keys, etc.) in the frontend environment or repository.

## Build & Deploy (GitHub Pages)

```bash
npm install
npm run build
npm run deploy
```

`npm run deploy` runs `predeploy` (`npm run build`) and publishes `dist/` to the `gh-pages` branch with Vite's `base: "/OpenEd/"`.

SPA deep links are handled via `public/404.html` and the redirect decoder in `index.html`.

## Smoke Checks

- Visiting `/OpenEd/` redirects to `/OpenEd/learn/courses/fme` and prompts unauthenticated users at `/OpenEd/login`.
- Signing in routes straight to `/OpenEd/learn/courses/fme`.
- Unknown or legacy paths redirect cleanly to `/OpenEd/learn/courses/fme`.
- Course workspace screens load under `/OpenEd/learn/courses/fme/course/*`.
- **Capstone Studio** opens at `/OpenEd/capstone/brief` and `← Back to Course` returns to `/OpenEd/learn/courses/fme/course/dashboard`.
