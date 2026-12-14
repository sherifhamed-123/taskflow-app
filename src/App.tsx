import { useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'
import TaskDetail from './TaskDetail'
import DevStateSwitcher from './DevStateSwitcher'
import { initialTaskDetailState, sampleTask } from './taskDetailData'
import type { TaskDetailState } from './taskDetailData'

type Task = {
  id: string
  title: string
  done: boolean
}

// crypto.randomUUID only exists in secure contexts (HTTPS or localhost)
function newId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

function App() {
  const [view, setView] = useState<'list' | 'detail'>('detail')
  const [detailState, setDetailState] = useState<TaskDetailState>(
    initialTaskDetailState,
  )
  const [tasks, setTasks] = useState<Task[]>([])
  const [title, setTitle] = useState('')

  function addTask(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    setTasks((prev) => [
      ...prev,
      { id: newId(), title: trimmed, done: false },
    ])
    setTitle('')
  }

  function toggleTask(id: string) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    )
  }

  if (view === 'detail') {
    return (
      <>
        <TaskDetail
          state={detailState}
          task={sampleTask}
          onBack={() => setView('list')}
          onRefresh={() => setDetailState('loading')}
          onRetry={() => setDetailState('task')}
          onCancelLoading={() => setDetailState('error')}
          onAddDetails={() => setDetailState('task')}
        />
        {import.meta.env.DEV && (
          <DevStateSwitcher value={detailState} onChange={setDetailState} />
        )}
      </>
    )
  }

  return (
    <main className="task-app">
      <button
        type="button"
        className="td-text-button"
        onClick={() => setView('detail')}
      >
        Open sample task ({sampleTask.key})
      </button>
      <h1>Tasks</h1>
      <form onSubmit={addTask}>
        <input
          type="text"
          className="new-task"
          placeholder="What needs doing?"
          aria-label="New task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
        />
      </form>
      {tasks.length === 0 ? (
        <p className="empty">No tasks yet. Type a title and press Enter.</p>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => (
            <li key={task.id} className={task.done ? 'done' : undefined}>
              <label>
                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={() => toggleTask(task.id)}
                />
                <span>{task.title}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
