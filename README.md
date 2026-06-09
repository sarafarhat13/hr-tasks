# HR Tasks · New Hire Onboarding

A self-contained React app that combines a **Form Builder**, a **Task
Timeline**, and a dynamic **Form Renderer** to drive a new hire onboarding
workflow. Schemas authored in the Form Builder are stored in a shared React
Context. When a new hire opens a task that has a schema attached, the form is
rendered on-the-fly; submitting it automatically marks the task as completed.

Built with **React 19 + TypeScript + Vite**, **Tailwind CSS**, and
**Lucide Icons**. Deployed to GitHub Pages via the `gh-pages` npm package.

## Live demo

`https://sarafarhat13.github.io/hr-tasks`

## Features

- **Form Builder** — create and edit form schemas (text, long text, email,
  number, date, dropdown, checkbox), reorder fields, mark required fields,
  add helper text, and view the JSON schema output.
- **Task Timeline** — visualize onboarding tasks on a vertical timeline with
  status badges, due-day chips, progress meter, edit/delete controls, and a
  "reset" action for completed tasks.
- **Form Renderer** — opens in a modal when a task is clicked, validates
  required fields, and on submission flips the task status to **Completed**.
- **State bridge** — a single `OnboardingContext` exposes both the form
  schemas and the tasks, plus action creators (`addSchema`, `submitTaskForm`,
  `attachSchemaToTask`, …). State is persisted to `localStorage`.
- **Polished UI** — Modus-blueprint inspired tokens (Inter, sky-blue primary
  scale, slate neutrals, soft shadows, motion).

## Project structure

```
src/
├── App.tsx                          # Tabbed shell (Timeline / Builder)
├── main.tsx
├── index.css                        # Tailwind layers + design tokens
├── types.ts                         # FormField, FormSchema, OnboardingTask
├── context/
│   ├── OnboardingContext.tsx        # Provider + state logic
│   ├── onboardingContextValue.ts    # createContext + interface
│   └── useOnboarding.ts             # Hook
└── components/
    ├── Modal.tsx
    ├── FormBuilder.tsx              # Schema authoring UI
    ├── FormRenderer.tsx             # Renders a schema inside a task
    └── TaskTimeline.tsx             # Timeline + task editor
```

## Local development

```bash
npm install
npm run dev      # http://localhost:5173/hr-tasks/
npm run build    # type-check + production build
npm run preview  # serve dist/ locally
npm run lint
```

## Deployment to GitHub Pages

1. The Vite `base` is set to `"/hr-tasks/"` in `vite.config.ts`.
2. `gh-pages` is wired into `package.json`:
   ```json
   "predeploy": "npm run build",
   "deploy": "gh-pages -d dist"
   ```
3. Push the source to `main`, then run `npm run deploy` — the contents of
   `dist/` are pushed to the `gh-pages` branch and served by GitHub.
