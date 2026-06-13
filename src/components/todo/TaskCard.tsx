import type { Task } from '../../types/task'

const priorityColors: Record<string, string> = {
  low: 'bg-gray-100 text-gray-600',
  medium: 'bg-amber-100 text-amber-700',
  high: 'bg-red-100 text-red-700',
}

interface TaskCardProps {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
}

export default function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const formattedDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : null

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-medium text-gray-800">{task.title}</h3>
        <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${priorityColors[task.priority]}`}>
          {task.priority}
        </span>
      </div>
      {task.description && (
        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{task.description}</p>
      )}
      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center gap-2">
          {formattedDate && (
            <span className="text-[11px] text-gray-400">{formattedDate}</span>
          )}
          <span className={`text-[11px] font-medium px-1.5 py-0.5 rounded ${
            task.status === 'done' ? 'bg-green-100 text-green-700'
            : task.status === 'in-progress' ? 'bg-blue-100 text-blue-700'
            : 'bg-gray-100 text-gray-600'
          }`}>
            {task.status === 'in-progress' ? 'In Progress' : task.status.charAt(0).toUpperCase() + task.status.slice(1)}
          </span>
        </div>
        <div className="flex gap-1">
          <button
            className="text-gray-400 hover:text-blue-600 transition-colors text-xs px-1.5 py-0.5 rounded hover:bg-blue-50"
            onClick={() => onEdit(task)}
          >
            Edit
          </button>
          <button
            className="text-gray-400 hover:text-red-600 transition-colors text-xs px-1.5 py-0.5 rounded hover:bg-red-50"
            onClick={() => onDelete(task.id)}
          >
            Del
          </button>
        </div>
      </div>
    </div>
  )
}
