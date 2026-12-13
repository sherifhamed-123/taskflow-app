# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project state

TaskFlow is **pre-implementation**. The repo is the stock Vite + React + TypeScript scaffold renamed `taskflow-app`, plus a one-sentence vision doc. None of the product exists yet.

The entire product spec is `docs/vision.md`:

> TaskFlow helps small teams see what needs doing, who owns it, and when it ships.

Nothing else is decided — no domain model (Task, Owner, Status, dates), no local-vs-backend decision, no auth, no primary view (list/board/calendar). Expect to have to ask rather than infer. Commit `d76c6bf` mentions a "PRD stub" but no PRD file was ever committed on any branch.

`src/App.tsx` is the unmodified Vite welcome page (logo hero, a `useState` counter, Vite/React/social link cards). It is placeholder scaffolding to be replaced wholesale, not a pattern to imitate. `README.md` is likewise the untouched Vite template README — it documents the template, not this product, so don't treat it as a source of project requirements.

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

Two mechanisms, both already in use in `App.tsx`, and the distinction matters:

- `src/assets/*` — imported (`import heroImg from './assets/hero.png'`), hashed and bundled by Vite. Use for anything referenced from code.
- `public/*` — served verbatim at the root path. `public/icons.svg` is an SVG sprite consumed as `<use href="/icons.svg#github-icon">`; these paths are **not** rewritten by the bundler, so they must stay absolute and the file must stay in `public/`.

## Linting

ESLint 10 flat config (`eslint.config.js`): JS recommended, typescript-eslint recommended, `react-hooks`, and `react-refresh` (Vite variant). Rules are **not** type-aware — `tseslint.configs.recommended`, not `recommendedTypeChecked`. The README documents how to upgrade to type-aware rules if that's wanted.

`react-refresh/only-export-components` means a module exporting a component should not also export non-component values, or HMR degrades to a full reload.

## Conventions in the existing scaffold

- No semicolons, single quotes, 2-space indent (Prettier defaults, though Prettier is not installed or enforced).
- Styling is plain external CSS (`index.css` global/theme, `App.css` component) imported at the top of the module. No CSS modules, Tailwind, or CSS-in-JS — if a styling approach is wanted for real features, that's an open decision.
- React 19 with `StrictMode` on, so effects double-invoke in development.

## Commit messages

Short and in the imperative mood — "Add task list", not "Added task list" or "Adds task list". This matches the existing history (`Add product vision doc`, `Add README, PRD stub, and Vite React scaffold`).
