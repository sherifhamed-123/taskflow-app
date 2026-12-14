export type TaskDetailState = 'task' | 'empty' | 'error' | 'loading'

export const TASK_DETAIL_STATES: readonly TaskDetailState[] = [
  'task',
  'empty',
  'error',
  'loading',
]

export type Subtask = {
  id: string
  label: string
  done: boolean
}

export type TaskDetail = {
  key: string
  project: string
  title: string
  done: boolean
  priority: 'low' | 'medium' | 'high'
  // ISO date (YYYY-MM-DD); null when not set
  dueDate: string | null
  assignee: string | null
  description: string
  subtasks: Subtask[]
  latestComment: { author: string; postedAgo: string; text: string } | null
}

// Sample data until there is a real data source
export const sampleTask: TaskDetail = {
  key: 'TF-142',
  project: 'Website relaunch',
  title: 'Finalize onboarding email copy',
  done: false,
  priority: 'high',
  dueDate: '2026-12-17',
  assignee: 'Mona Adel',
  description:
    'Tighten the welcome sequence so new users reach their first task in under two minutes. Keep the tone warm and direct. Tamam [Sherif]',
  subtasks: [
    { id: 's1', label: 'Draft subject lines', done: true },
    { id: 's2', label: 'Write welcome email', done: true },
    { id: 's3', label: 'Review with design', done: false },
    { id: 's4', label: 'Schedule in mail tool', done: false },
  ],
  latestComment: {
    author: 'Karim Fathy',
    postedAgo: '2h ago',
    text: 'Can we shorten the subject line?',
  },
}

export function isTaskDetailState(value: unknown): value is TaskDetailState {
  return TASK_DETAIL_STATES.includes(value as TaskDetailState)
}

// Dev only: lets ?state=empty|error|loading pick the starting state
export function initialTaskDetailState(): TaskDetailState {
  if (!import.meta.env.DEV) return 'task'
  const param = new URLSearchParams(window.location.search).get('state')
  return isTaskDetailState(param) ? param : 'task'
}
