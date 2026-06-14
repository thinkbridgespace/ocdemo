import type { View } from '../../types/task'
import { useTasks } from '../../hooks/useTasks'

const views: { key: View; label: string; icon: string }[] = [
  { key: 'kanban', label: 'Kanban', icon: '📊' },
  { key: 'list', label: 'List', icon: '📋' },
  { key: 'calendar', label: 'Calendar', icon: '📅' },
  { key: 'search', label: 'Search', icon: '🔍' },
]

interface SidebarProps {
  view: View
  onViewChange: (v: View) => void
}

export default function Sidebar({ view, onViewChange }: SidebarProps) {
  const { tasks } = useTasks()

  const counts = {
    backlog: tasks.filter(t => t.status === 'backlog').length,
    'in-progress': tasks.filter(t => t.status === 'in-progress').length,
    done: tasks.filter(t => t.status === 'done').length,
  }

  return (
    <aside className="w-56 bg-white border-r border-gray-200 flex flex-col p-4 gap-6">
      <h1 className="text-xl font-bold text-gray-800 tracking-tight">Task Board</h1>

      <nav className="flex flex-col gap-1">
        {views.map(v => (
          <button
            key={v.key}
            onClick={() => onViewChange(v.key)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              view === v.key
                ? 'bg-blue-50 text-blue-700'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <span>{v.icon}</span>
            <span>{v.label}</span>
          </button>
        ))}
      </nav>

      <div className="border-t border-gray-200 pt-4">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Stats</h2>
        <div className="flex flex-col gap-1.5 text-sm text-gray-600">
          <span className="flex justify-between">
            <span>Backlog</span>
            <span className="font-medium">{counts.backlog}</span>
          </span>
          <span className="flex justify-between">
            <span>In Progress</span>
            <span className="font-medium">{counts['in-progress']}</span>
          </span>
          <span className="flex justify-between">
            <span>Done</span>
            <span className="font-medium">{counts.done}</span>
          </span>
          <span className="flex justify-between border-t border-gray-100 pt-1.5 mt-1.5 text-gray-800 font-semibold">
            <span>Total</span>
            <span>{tasks.length}</span>
          </span>
        </div>
      </div>
    </aside>
  )
}
