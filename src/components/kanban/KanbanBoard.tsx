import { useState } from 'react'
import confetti from 'canvas-confetti'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useTasks } from '../../hooks/useTasks'
import type { Task, Status } from '../../types/task'
import KanbanColumn from './KanbanColumn'
import KanbanCard from './KanbanCard'
import TaskForm from '../todo/TaskForm'

const columns: { id: Status; label: string }[] = [
  { id: 'backlog', label: 'Backlog' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'done', label: 'Done' },
]

const columnColors: Record<string, string> = {
  backlog: 'border-t-amber-400',
  'in-progress': 'border-t-blue-400',
  done: 'border-t-green-400',
}

export default function KanbanBoard() {
  const { tasks, addTask, updateTask, moveTask } = useTasks()
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Task | null>(null)

  const getTasksByStatus = (status: Status) =>
    tasks.filter(t => t.status === status)

  function fireConfettiIfDone(targetStatus: Status, currentStatus: Status) {
    if (targetStatus === 'done' && currentStatus !== 'done') {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } })
    }
  }

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find(t => t.id === event.active.id)
    if (task) setActiveTask(task)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTask(null)
    const { active, over } = event
    if (!over) return

    const taskId = active.id as string
    const overId = over.id as string

    const task = tasks.find(t => t.id === taskId)
    if (!task) return

    const overTask = tasks.find(t => t.id === overId)
    if (overTask && task.status !== overTask.status) {
      fireConfettiIfDone(overTask.status, task.status)
      moveTask(taskId, overTask.status)
    }
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    const activeTaskItem = tasks.find(t => t.id === activeId)
    if (!activeTaskItem) return

    const overTask = tasks.find(t => t.id === overId)
    const overColumn = columns.find(c => c.id === overId)

    if (overTask && activeTaskItem.status !== overTask.status) {
      fireConfettiIfDone(overTask.status, activeTaskItem.status)
      moveTask(activeId, overTask.status)
    } else if (overColumn && activeTaskItem.status !== overColumn.id) {
      fireConfettiIfDone(overColumn.id as Status, activeTaskItem.status)
      moveTask(activeId, overColumn.id as Status)
    }
  }

  return (
    <DndContext
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">Kanban</h2>
          <button
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
            onClick={() => setShowForm(true)}
          >
            + New Task
          </button>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-4">
          {columns.map(col => {
            const columnTasks = getTasksByStatus(col.id)
            return (
              <SortableContext
                key={col.id}
                items={columnTasks.map(t => t.id)}
                strategy={verticalListSortingStrategy}
              >
                <KanbanColumn
                  id={col.id}
                  label={col.label}
                  count={columnTasks.length}
                  colorClass={columnColors[col.id]}
                  tasks={columnTasks}
                  onEdit={setEditing}
                />
              </SortableContext>
            )
          })}
        </div>
      </div>

      <DragOverlay>
        {activeTask ? (
          <div className="bg-white border-2 border-blue-400 rounded-lg p-3 shadow-lg rotate-2 w-64">
            <KanbanCard task={activeTask} onEdit={() => {}} />
          </div>
        ) : null}
      </DragOverlay>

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
    </DndContext>
  )
}
