import { useState } from 'react'
import { useTasks } from '../../hooks/useTasks'
import type { Task, Status } from '../../types/task'
import TaskCard from './TaskCard'
import TaskForm from './TaskForm'

export default function TaskListView() {
  const { tasks, loaded, addTask, updateTask, deleteTask } = useTasks()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Task | null>(null)
  const [filter, setFilter] = useState<Status | 'all'>('all')

  if (!loaded) return <div className="text-gray-400 text-sm">Loading tasks...</div>

  const filtered = filter === 'all' ? tasks : tasks.filter(t => t.status === filter)

  return (
    <div className="flex flex-col gap-4 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Tasks</h2>
        <button
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
          onClick={() => setShowForm(true)}
        >
          + New Task
        </button>
      </div>

      <div className="flex gap-2">
        {(['all', 'backlog', 'in-progress', 'done'] as const).map(s => (
          <button
            key={s}
            className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors ${
              filter === s
                ? 'bg-blue-50 text-blue-700'
                : 'text-gray-500 hover:bg-gray-100'
            }`}
            onClick={() => setFilter(s)}
          >
            {s === 'in-progress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        {filtered.length === 0 && (
          <p className="text-gray-400 text-sm text-center py-8">No tasks yet. Create one!</p>
        )}
        {filtered.map(task => (
          <TaskCard
            key={task.id}
            task={task}
            onEdit={setEditing}
            onDelete={deleteTask}
          />
        ))}
      </div>

      {showForm && (
        <TaskForm
          onSubmit={data => {
            addTask({ ...data, status: data.status as Status })
            setShowForm(false)
          }}
          onClose={() => setShowForm(false)}
        />
      )}

      {editing && (
        <TaskForm
          task={editing}
          onSubmit={data => {
            updateTask({ ...editing, ...data })
            setEditing(null)
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
