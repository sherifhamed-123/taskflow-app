# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project state

TaskFlow is an early-stage Vite + React + TypeScript app. The entire product spec is `docs/vision.md`:

> TaskFlow helps small teams see what needs doing, who owns it, and when it ships.

Still undecided: the domain model, local-vs-backend, auth, routing, and the primary view (list/board/calendar). Expect to have to ask rather than infer. Commit `d76c6bf` mentions a "PRD stub" but no PRD file was ever committed on any branch.

`README.md` is the untouched Vite template README. It documents the template, not this product, so don't treat it as a source of project requirements.

## Commands

```bash
npm run dev       # Vite dev server with HMR
npm run build     # tsc -b && vite build  — typecheck runs first and will block the build
npm run lint      # eslint .
npm run preview   # serve the production build
```

**There is no test setup** — no runner, no test files, no CI. If tests are needed, the framework has to be chosen and installed first (Vitest is the natural fit alongside Vite).

To typecheck without building: `npx tsc -b`.

## TypeScript configuration

`tsconfig.json` is a solution file holding only project references; the real settings live in two configs with different `lib`/`types`:

- `tsconfig.app.json` → `src/`, DOM libs, `vite/client` types, `jsx: react-jsx`
- `tsconfig.node.json` → `vite.config.ts` only, Node types, `module: nodenext`

Because of the references, typechecking is `tsc -b` (build mode), not plain `tsc`. Adding a new top-level file outside `src/` means adding it to one of the two `include` arrays or it won't be checked.

Four flags are set in both configs and change what is legal to write:

- `erasableSyntaxOnly` — **no `enum`, no `namespace`, no constructor parameter properties.** Use union types or `as const` objects instead of enums.
- `verbatimModuleSyntax` — type-only imports must be written `import type { Foo } from './foo'`, otherwise the import survives into the emitted JS and breaks at runtime.
- `noUnusedLocals` / `noUnusedParameters` — unused bindings are build errors, not lint warnings. Prefix intentionally unused params with `_`.

## Assets

Two mechanisms, and the distinction matters:

- `src/assets/*` — imported (`import heroImg from './assets/hero.png'`), hashed and bundled by Vite. Use for anything referenced from code.
- `public/*` — served verbatim at the root path. `public/icons.svg` is an SVG sprite consumed as `<use href="/icons.svg#github-icon">`; these paths are **not** rewritten by the bundler, so they must stay absolute and the file must stay in `public/`.

## Linting

ESLint 10 flat config (`eslint.config.js`): JS recommended, typescript-eslint recommended, `react-hooks`, and `react-refresh` (Vite variant). Rules are **not** type-aware — `tseslint.configs.recommended`, not `recommendedTypeChecked`. The README documents how to upgrade to type-aware rules if that's wanted.

`react-refresh/only-export-components` means a module exporting a component should not also export non-component values, or HMR degrades to a full reload.

## Conventions

- No semicolons, single quotes, 2-space indent (Prettier defaults, though Prettier is not installed or enforced).
- React 19 with `StrictMode` on, so effects double-invoke in development.
- Keep non-component exports (types, fixtures, helpers) in their own module, e.g. `taskDetailData.ts` next to `TaskDetail.tsx`, to satisfy `react-refresh/only-export-components`.
- **Never give two files names that differ only in case** (e.g. `taskDetail.ts` beside `TaskDetail.tsx`). macOS is case-insensitive, so `import './TaskDetail'` can resolve to the wrong file and `tsc -b` fails with TS1149.

## Styling

Plain external CSS imported at the top of the module. No CSS modules, Tailwind, or CSS-in-JS. CSS nesting is used.

Two theming approaches coexist, and which one a new screen should use is an open decision:

- **App theme** (`index.css`): the Vite scaffold's variables (`--text`, `--text-h`, `--bg`, `--border`, `--accent` purple, …) with a `prefers-color-scheme: dark` override. The task list (`App.css`) uses these.
- **Design colours** (`TaskDetail.css`): the task detail screen uses the prototype's exact values (Nawy design system tokens) as `--td-*` variables scoped to `.task-detail`, so they don't leak into the rest of the app. It is **light-only** (`color-scheme: light`); it ignores dark mode on purpose. Some of these exact pairs fail WCAG AA contrast (white on `#ff5e00`, `#75828f` on white, `#3e8d7b` on `#cfe8e2`); don't "fix" them silently, since the colours were chosen to match the design exactly.

## Dev-only state switcher

The task detail screen has four states: `task`, `empty`, `error`, `loading`. To preview them:

- Run `npm run dev`, then use the **DEV** bar (bottom right) to switch states. The choice is written to the URL.
- Or open a state directly: `http://localhost:5173/?state=task|empty|error|loading`.

It is dev-only, guarded by `import.meta.env.DEV`, which Vite replaces with `false` at build time:

- `App.tsx` renders it as `{import.meta.env.DEV && <DevStateSwitcher … />}`, so `src/DevStateSwitcher.tsx` is tree-shaken from the production bundle.
- `initialTaskDetailState()` in `src/taskDetailData.ts` returns `'task'` early when `!import.meta.env.DEV`, so `?state=` does nothing in production.

Use the same guard for any other dev-only UI, and confirm with `npm run build` plus a grep of `dist/assets/*.js`.

## Git workflow

- **Never commit to `main`.** Create a branch from an up-to-date `main` (`feature/<name>` for features, `docs/<name>` for docs), commit there, push, and open a pull request into `main`.
- Changes reach `main` only by merging a PR.

## Commit messages

Short and in the imperative mood — "Add task list", not "Added task list" or "Adds task list". This matches the existing history (`Add product vision doc`, `Add README, PRD stub, and Vite React scaffold`).
