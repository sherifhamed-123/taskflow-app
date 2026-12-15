# PRD: Task detail screen

> TaskFlow helps small teams see what needs doing, who owns it, and when it ships. (`docs/vision.md`)

**Status:** Draft. Every section is an assumed answer written for an exercise, not the result of user research. Validate each section before treating this PRD as final.

## Problem

_Assumed answer (exercise): replace with real user research before this PRD is finalized._

On a small team (3–10 people), the facts about a task are spread across places. The title is in a list, ownership was agreed in a chat thread, the due date lives in someone's head, and the latest decision is buried in a comment. If a teammate wants to know "who owns this, when does it ship, and what's still blocking it?", they have to ask in chat and wait, or work it out from several tools. That slows hand-offs, causes duplicated or dropped work, and makes stand-ups go over status instead of decisions.

**Evidence:** _none collected yet._ Before this PRD is finalized, do two things. First, count the messages asking "who owns / when is X due / is X done" in one pilot team's main chat channel over 5 working days. Second, record two short quotes from teammates about the last time they had to chase task status. Put the count and quotes here. (This count is also the baseline for the "Status questions in chat" metric.)

The task detail screen fixes this by showing one task's ownership, deadline, progress and latest discussion in one place, so someone can answer those questions alone in seconds.

## Goals

_Assumed answer (exercise)._

1. **Answer "who, when, what's left" at a glance.** Without scrolling, a teammate opening a task sees its owner, due date, priority and subtask progress.
   _Measured by:_ Time to answer "who/when/what's left"; Status questions in chat; Detail load time.
2. **Catch up on the latest discussion without leaving the task.** The latest comment, its author and when it was posted are on the screen.
   _Measured by:_ Latest-discussion recall.
3. **Never leave the user guessing.** When the task is missing, failed to load or is still loading, the screen says so clearly and offers a next step.
   _Measured by:_ Error recovery; Loading abandonment.

## Non-goals

_Assumed answer (exercise)._

Out of scope for v1:

- **Editing fields inline.** v1 only lets you mark the task done or reopen it. **Decision:** v1 **hides** the "Set date", "Assign someone", "Add description" and "Add subtasks" buttons rather than shipping buttons that do nothing. They come back with the editing flow, which gets its own PRD. _Requires a change to the build:_ the current screen shows all four buttons.
- **Full comment thread or posting comments.** v1 shows only the latest comment.
- **Activity history, attachments, watchers, labels.**
- **Real-time updates from other users.** The screen refreshes when it is opened, or when the user taps Refresh.
- **Dark mode.** The screen is light-only to match the design.
- **Permissions and roles.** Anyone who can see the task can mark it done.

## User stories

_Assumed answer (exercise)._

### Main flow

- As a **team member**, I open a task from the task list and see, without scrolling, its title, project, key, priority, due date and assignee, so I know who owns it and when it ships.
- As a **team member**, I see how many subtasks are done out of the total, with a progress bar and the subtask list, so I know what's left.
- As a **team member**, I read the task's description and its latest comment (author, how long ago, text), so I'm up to date without asking anyone.
- As the **assignee**, I mark the task done, and can reopen it if I made a mistake, so the team sees the true status.
- As a **team member**, I tap Back to return to the task list where I left it.

### Empty state

The task exists but has no details yet: no due date, assignee, description or subtasks.

- As a **team member** who opens a new, bare task, I see the title, "No details yet" and **Back to tasks**. I understand that the task isn't broken, it just needs filling in. _Requires a change to the build:_ the edit prompts are hidden in v1 (see Non-goals).
- If only some fields are missing, each empty field reads "Not set" and the rest of the task displays normally. The full "No details yet" panel appears only when every field is empty. _Requires a change to the build:_ the current screen has no partial state.

### Error state

The task couldn't be loaded.

- As a **team member** who opens a task while offline or during a server failure, I see "We couldn't load this task" with **Try again** and **Back to tasks**, so I'm never stuck on a blank screen.
- As a **team member** reporting a problem, I see an error code and the task key (e.g. `Error code 503 · TF-142`) that I can pass on to whoever fixes it.
- As a **team member** who is offline, I see a banner saying my changes will sync when I reconnect.
- **Edge case:** if the task was deleted or I no longer have access, I'm told that directly ("This task was deleted or moved"), not given a retry that can never succeed. _Requires a change to the build:_ the current error screen shows the same message for every failure.

### Loading state

- As a **team member** on a slow connection, I immediately see a skeleton laid out like the final screen and a "Loading task…" status, so I know it's working.
- As a **team member** who has waited too long, I can choose "Taking too long? Cancel" to go back to the list.
- Screen readers announce that it's loading (`aria-busy`, `role="status"`).

## Success metrics

_Assumed answer (exercise). The targets are placeholders until the baselines are measured._

**Instrumentation owner:** the engineering lead. They choose the analytics tool (Open question 7) and add the events before Phase 1 starts. Every baseline is measured during Phase 1 (internal) and Phase 2 (pilot) unless stated otherwise.

| Metric | Definition | Baseline | Target |
| --- | --- | --- | --- |
| Time to answer "who/when/what's left" | Median time from opening the screen to finding owner, due date and subtask progress, in a moderated usability test with 5 users | Same test run against pilot teams' current tools before Phase 2 | ≤ 10 s, 5/5 users succeed without help |
| Latest-discussion recall | In the same usability test, the share of users who can state the latest comment's point and author without leaving the screen | n/a (new capability) | 5/5 users |
| Status questions in chat | Count of "who owns / when is X due / is X done" messages in each pilot team's main channel over 5 working days, counted by the product owner | Count from the Problem section's evidence step, before Phase 2 | −30% in the last week of Phase 2 |
| Detail load time | p75 time from tap to fully rendered task | Measured in Phase 1 | ≤ 1 s on broadband, ≤ 3 s on Fast 3G |
| Error recovery | Share of error-state views where *Try again* then succeeds | Measured in Phase 1 | ≥ 80% |
| Loading abandonment | Share of loads the user cancels | Measured in Phase 1 | ≤ 2% |

_The empty-state activation metric was removed because v1 hides the edit prompts. It moves to the editing-flow PRD._

## Rollout

_Assumed answer (exercise)._

- **Feature flag:** put the screen behind `VITE_FEATURE_TASK_DETAIL`. When it's off, tasks in the list are not clickable. TaskFlow has no flag service, so this is a build-time env flag.
- **How the pilot is targeted:** a build-time flag can't switch the screen on for some teams only. Instead, Phases 1 and 2 use a **separate pilot deployment**: a second build of the same commit with the flag on, served at its own URL. Only the TaskFlow team and pilot teams get that URL. The main deployment keeps the flag off until Phase 3, so no runtime flag service is needed.
- **Phases:**
  1. **Internal:** the TaskFlow team uses the pilot deployment for one week. The dev state switcher stays dev-only.
  2. **Pilot:** 2–3 friendly small teams use the pilot deployment for two weeks. Count chat questions and run the usability test (see Success metrics).
  3. **General availability:** turn the flag on for everyone, then remove it one release later.
- **Exit criteria per phase:** no open P0/P1 bugs, load-time target met, and the error state reached in < 1% of opens.
- **Sign-off:** each phase needs all three.

  | Role | Signs off on | Name |
  | --- | --- | --- |
  | Product owner | Scope and metrics | _[name, to fill]_ |
  | Design lead | Visual match with the prototype, and the contrast exceptions below | _[name, to fill]_ |
  | Engineering lead | Quality, instrumentation and the rollback plan | _[name, to fill]_ |

- **Rollback:** in Phases 1–2, take the pilot deployment down. In Phase 3, turn the flag off and redeploy.

## Open questions and risks

_Assumed answer (exercise). Items marked **(from code)** come from the current implementation and are real._

**Open questions**

Owners are roles until the sign-off names are filled in. "Blocks pilot" means it must be decided before Phase 2 starts.

| # | Question | Owner | Decide by | Blocks pilot? |
| --- | --- | --- | --- | --- |
| 1 | **Data source:** where do tasks come from: local storage, a backend, or a third-party API? Error and loading behaviour depend on this. **(from code)** All data is currently `sampleTask`. | Engineering lead | 2027-01-08 | Yes |
| 2 | **Routing:** does a task get its own URL (e.g. `/tasks/TF-142`) that can be shared and deep-linked? There is no router yet. **(from code)** | Engineering lead | 2027-01-15 | No |
| 3 | **Auth and permissions:** who can see a task, and who can mark it done? | Product owner | 2027-01-15 | No (2–3 trusted pilot teams can run without access control) |
| 4 | **Error taxonomy:** **(from code)** the error state shows "You're offline" *and* "Error code 503" *and* "may have been moved or deleted" all at once. Should offline, server error and not-found/no-access be three separate states? | Design lead | 2027-01-08 | Yes |
| 5 | **Empty vs partial:** **(from code)** the empty state assumes *all* details are missing. Is the proposed "Not set" treatment for partly filled tasks (see User stories) the right one? | Design lead | 2027-01-15 | No |
| 6 | **Comment timestamps:** **(from code)** `postedAgo` is a pre-formatted string ("2h ago"). Should the API return a timestamp and the client format it? | Engineering lead | 2027-01-15 | No |
| 7 | **Analytics:** which tool records the success metrics? There is none today. | Engineering lead | 2027-01-08 | Yes |
| 8 | **Theme:** should this screen keep its own light-only design tokens, or move to the app theme with dark mode? **(from code)** | Design lead | 2027-02-01 | No |

**Risks**

- **Accessibility:** **(from code)** some design colour pairs fail WCAG AA contrast (white on `#ff5e00`, `#75828f` on white, `#3e8d7b` on `#cfe8e2`). Shipping them needs an explicit design sign-off, or new colours.
- **No tests or CI:** **(from code)** nothing would catch a regression in the four states. Consider adding Vitest before the pilot.
