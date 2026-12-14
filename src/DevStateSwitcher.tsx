import { TASK_DETAIL_STATES } from './taskDetailData'
import type { TaskDetailState } from './taskDetailData'

type Props = {
  value: TaskDetailState
  onChange: (state: TaskDetailState) => void
}

// Dev-only control for previewing each task detail state.
// The caller renders it only when import.meta.env.DEV is true.
function DevStateSwitcher({ value, onChange }: Props) {
  function select(state: TaskDetailState) {
    const url = new URL(window.location.href)
    url.searchParams.set('state', state)
    window.history.replaceState(null, '', url)
    onChange(state)
  }

  return (
    <div className="dev-switcher" role="group" aria-label="Preview state (dev only)">
      <span className="dev-switcher-label">Dev</span>
      {TASK_DETAIL_STATES.map((state) => (
        <button
          key={state}
          type="button"
          aria-pressed={state === value}
          onClick={() => select(state)}
        >
          {state}
        </button>
      ))}
    </div>
  )
}

export default DevStateSwitcher
