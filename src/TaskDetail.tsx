import { useState } from 'react'
import type { TaskDetail as Task, TaskDetailState } from './taskDetailData'
import './TaskDetail.css'

type Props = {
  state: TaskDetailState
  task: Task
  onBack: () => void
  onRefresh: () => void
  onRetry: () => void
  onCancelLoading: () => void
  onAddDetails: () => void
}

const PRIORITY_LABEL: Record<Task['priority'], string> = {
  low: 'Low priority',
  medium: 'Medium priority',
  high: 'High priority',
}

function formatDue(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

function Avatar({ name }: { name: string }) {
  return (
    <span className="td-avatar" aria-hidden="true">
      {initials(name)}
    </span>
  )
}

function BackIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  )
}

function RefreshIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12a9 9 0 1 1-2.6-6.4L21 8" />
      <path d="M21 3v5h-5" />
    </svg>
  )
}

function MoreIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="5" cy="12" r="1.8" />
      <circle cx="12" cy="12" r="1.8" />
      <circle cx="19" cy="12" r="1.8" />
    </svg>
  )
}

function TaskDetail({
  state,
  task,
  onBack,
  onRefresh,
  onRetry,
  onCancelLoading,
  onAddDetails,
}: Props) {
  const loading = state === 'loading'

  return (
    <div className="task-detail" aria-busy={loading}>
      <header className="td-header">
        <button type="button" className="td-icon-button" aria-label="Back to tasks" onClick={onBack}>
          <BackIcon />
        </button>
        {loading ? (
          <div className="td-header-text">
            <div className="td-skeleton" style={{ width: 120, height: 10 }} />
            <div className="td-skeleton" style={{ width: 80, height: 12 }} />
          </div>
        ) : (
          <div className="td-header-text">
            <span className="td-eyebrow">{task.project}</span>
            <span className="td-key">Task {task.key}</span>
          </div>
        )}
        {state === 'task' && (
          <button type="button" className="td-icon-button" aria-label="Refresh task" onClick={onRefresh}>
            <RefreshIcon />
          </button>
        )}
        {(state === 'task' || state === 'empty') && (
          <button type="button" className="td-icon-button" aria-label="More options">
            <MoreIcon />
          </button>
        )}
      </header>

      {state === 'task' && <LoadedBody key={task.key} task={task} />}
      {state === 'empty' && <EmptyBody task={task} onAddDetails={onAddDetails} />}
      {state === 'error' && <ErrorBody task={task} onRetry={onRetry} onBack={onBack} />}
      {state === 'loading' && <LoadingBody onCancel={onCancelLoading} />}
    </div>
  )
}

function LoadedBody({ task }: { task: Task }) {
  const [done, setDone] = useState(task.done)
  const [subtasks, setSubtasks] = useState(task.subtasks)
  const doneCount = subtasks.filter((s) => s.done).length
  const progress = subtasks.length ? (doneCount / subtasks.length) * 100 : 0

  function toggleSubtask(id: string) {
    setSubtasks((prev) =>
      prev.map((s) => (s.id === id ? { ...s, done: !s.done } : s)),
    )
  }

  return (
    <>
      <main className="td-body">
        <div className="td-title-block">
          <div className="td-badges">
            {done ? (
              <span className="td-badge td-badge-success">Completed</span>
            ) : (
              <span className="td-badge td-badge-accent">In progress</span>
            )}
            {task.priority === 'high' ? (
              <span className="td-badge td-badge-warning">{PRIORITY_LABEL.high}</span>
            ) : (
              <span className="td-badge">{PRIORITY_LABEL[task.priority]}</span>
            )}
          </div>
          <h1 className="td-title">{task.title}</h1>
        </div>

        <div className="td-meta">
          <div className="td-card td-meta-card">
            <span className="td-meta-label">Due date</span>
            <span className="td-meta-value">
              {task.dueDate ? formatDue(task.dueDate) : 'Not set'}
            </span>
          </div>
          <div className="td-card td-meta-card td-meta-card-row">
            {task.assignee && <Avatar name={task.assignee} />}
            <div className="td-meta-stack">
              <span className="td-meta-label">Assignee</span>
              <span className="td-meta-value">{task.assignee ?? 'Unassigned'}</span>
            </div>
          </div>
        </div>

        <section className="td-section">
          <h2 className="td-section-heading">Description</h2>
          <p className="td-description">{task.description}</p>
        </section>

        <section className="td-section">
          <div className="td-section-row">
            <h2 className="td-section-heading" id="td-subtasks-heading">Subtasks</h2>
            <span className="td-count">
              {doneCount} of {subtasks.length} done
            </span>
          </div>
          <div
            className="td-progress"
            role="progressbar"
            aria-labelledby="td-subtasks-heading"
            aria-valuemin={0}
            aria-valuemax={subtasks.length}
            aria-valuenow={doneCount}
          >
            <div className="td-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <ul className="td-card td-subtasks">
            {subtasks.map((s) => (
              <li key={s.id} className={s.done ? 'done' : undefined}>
                <label>
                  <input type="checkbox" checked={s.done} onChange={() => toggleSubtask(s.id)} />
                  <span>{s.label}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>

        {task.latestComment && (
          <section className="td-card td-comment" aria-label="Latest comment">
            <Avatar name={task.latestComment.author} />
            <p>
              <strong>{task.latestComment.author.split(' ')[0]}</strong> left a comment ·{' '}
              {task.latestComment.postedAgo}
              <br />“{task.latestComment.text}”
            </p>
          </section>
        )}
      </main>

      <footer className="td-footer">
        {done ? (
          <button type="button" className="td-button td-button-outline" onClick={() => setDone(false)}>
            Reopen task
          </button>
        ) : (
          <button type="button" className="td-button td-button-primary td-button-lg" onClick={() => setDone(true)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6L9 17l-5-5" />
            </svg>
            Mark complete
          </button>
        )}
      </footer>
    </>
  )
}

function EmptyBody({ task, onAddDetails }: { task: Task; onAddDetails: () => void }) {
  return (
    <main className="td-body td-body-roomy">
      <div className="td-title-block">
        <div className="td-badges">
          <span className="td-badge">To do</span>
        </div>
        <h1 className="td-title">{task.title}</h1>
      </div>

      <div className="td-meta">
        <button type="button" className="td-card td-meta-card td-meta-empty">
          <span className="td-meta-label">Due date</span>
          <span className="td-meta-value td-link">Set date</span>
        </button>
        <button type="button" className="td-card td-meta-card td-meta-empty">
          <span className="td-meta-label">Assignee</span>
          <span className="td-meta-value td-link">Assign someone</span>
        </button>
      </div>

      <section className="td-card td-placeholder">
        <div className="td-placeholder-icon td-placeholder-icon-accent">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="5" y="4" width="14" height="17" rx="2" />
            <path d="M9 4V3h6v1" />
            <path d="M9 10h6" />
            <path d="M9 14h4" />
          </svg>
        </div>
        <h2>No details yet</h2>
        <p>Add a description and break the work into subtasks so everyone knows what done looks like.</p>
        <div className="td-actions">
          <button type="button" className="td-button td-button-primary" onClick={onAddDetails}>
            Add description
          </button>
          <button type="button" className="td-button td-button-outline" onClick={onAddDetails}>
            Add subtasks
          </button>
        </div>
      </section>
    </main>
  )
}

function ErrorBody({
  task,
  onRetry,
  onBack,
}: {
  task: Task
  onRetry: () => void
  onBack: () => void
}) {
  return (
    <>
      <div className="td-banner" role="alert">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 8.8a15 15 0 0 1 20 0" />
          <path d="M5 12.6a10 10 0 0 1 14 0" />
          <path d="M8.5 16.4a5 5 0 0 1 7 0" />
          <path d="M3 3l18 18" />
        </svg>
        <span>You're offline. Changes will sync when you reconnect.</span>
      </div>
      <main className="td-body td-placeholder td-placeholder-bare">
        <div className="td-placeholder-icon td-placeholder-icon-danger">
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7.5v5.5" />
            <path d="M12 16.5h.01" />
          </svg>
        </div>
        <h1>We couldn't load this task</h1>
        <p>Check your connection and try again. If it keeps happening, the task may have been moved or deleted.</p>
        <div className="td-actions">
          <button type="button" className="td-button td-button-primary" onClick={onRetry}>
            <RefreshIcon size={18} />
            Try again
          </button>
          <button type="button" className="td-button td-button-ghost" onClick={onBack}>
            Back to tasks
          </button>
        </div>
        <p className="td-error-code">Error code 503 · {task.key}</p>
      </main>
    </>
  )
}

function LoadingBody({ onCancel }: { onCancel: () => void }) {
  return (
    <main className="td-body td-body-roomy">
      <div className="td-title-block">
        <div className="td-badges">
          <div className="td-skeleton" style={{ width: 92, height: 26 }} />
          <div className="td-skeleton" style={{ width: 104, height: 26 }} />
        </div>
        <div className="td-skeleton td-skeleton-block" style={{ width: '100%', height: 22 }} />
        <div className="td-skeleton td-skeleton-block" style={{ width: '62%', height: 22 }} />
      </div>

      <div className="td-meta">
        <div className="td-skeleton td-skeleton-card" />
        <div className="td-skeleton td-skeleton-card" />
      </div>

      <div className="td-skeleton-lines">
        <div className="td-skeleton" style={{ width: 96, height: 10 }} />
        <div className="td-skeleton" style={{ width: '100%', height: 12 }} />
        <div className="td-skeleton" style={{ width: '94%', height: 12 }} />
        <div className="td-skeleton" style={{ width: '70%', height: 12 }} />
      </div>

      <div className="td-card td-skeleton-list">
        {['58%', '70%', '48%'].map((width) => (
          <div key={width} className="td-skeleton-row">
            <div className="td-skeleton td-skeleton-box" />
            <div className="td-skeleton" style={{ width, height: 12 }} />
          </div>
        ))}
      </div>

      <div className="td-loading-status" role="status">
        <div className="td-loading-label">
          <svg className="td-spinner" width="18" height="18" viewBox="0 0 24 24" fill="none" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="var(--td-skeleton)" />
            <path d="M21 12a9 9 0 0 0-9-9" stroke="var(--td-strong)" />
          </svg>
          <span>Loading task…</span>
        </div>
        <button type="button" className="td-text-button" onClick={onCancel}>
          Taking too long? Cancel
        </button>
      </div>
    </main>
  )
}

export default TaskDetail
