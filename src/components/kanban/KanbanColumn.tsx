import { useDroppable } from '@dnd-kit/core'
import KanbanCard from './KanbanCard'
import type { Task } from '../../types/task'

interface KanbanColumnProps {
  id: string
  label: string
  count: number
  colorClass: string
  tasks: Task[]
  onEdit: (task: Task) => void
}

export default function KanbanColumn({ id, label, count, colorClass, tasks, onEdit }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id })

  return (
    <div
      ref={setNodeRef}
      className={`flex-shrink-0 w-72 bg-gray-50 rounded-xl border-t-4 ${colorClass} border border-gray-200 flex flex-col ${
        isOver ? 'ring-2 ring-blue-400' : ''
      }`}
    >
      <div className="flex items-center justify-between px-3 py-3">
        <h3 className="text-sm font-semibold text-gray-700">{label}</h3>
        <span className="text-xs font-medium text-gray-400 bg-white px-2 py-0.5 rounded-full border border-gray-200">
          {count}
        </span>
      </div>
      <div className="flex flex-col gap-2 p-2 min-h-[200px] overflow-y-auto">
        {tasks.length === 0 && (
          <p className="text-xs text-gray-400 text-center py-6">Drop tasks here</p>
        )}
        {tasks.map(task => (
          <KanbanCard key={task.id} task={task} onEdit={onEdit} />
        ))}
      </div>
    </div>
  )
}
